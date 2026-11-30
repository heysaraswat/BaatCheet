import { createElement, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { StreamChat } from "stream-chat";
import toast from "react-hot-toast";
import { getStreamToken } from "../lib/api.js";
import { isActiveConversation as isTrackedActiveConversation } from "../lib/activeConversation.js";
import { getProfileAvatarUrl } from "../lib/avatars.js";
import NewMessageToast from "../components/NewMessageToast.jsx";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;
const CONNECTION_TIMEOUT_MS = 15000;

const withTimeout = (promise, message) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), CONNECTION_TIMEOUT_MS);
    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });

const useStreamChatSession = (authUser) => {
  const { pathname } = useLocation();
  const userId = authUser?._id;
  const userName = authUser?.fullName;
  const profilePic = authUser?.profilePic;
  const pathnameRef = useRef(pathname);
  const audioContextRef = useRef(null);
  const [session, setSession] = useState({ userId: null, client: null, unreadByUser: {}, error: "" });
  const [retryAttempt, setRetryAttempt] = useState(0);
  const tokenQuery = useQuery({
    queryKey: ["streamToken"],
    queryFn: () => withTimeout(getStreamToken(), "Getting chat access timed out."),
    enabled: Boolean(authUser && STREAM_API_KEY),
    retry: false,
  });

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const unlockNotificationAudio = () => {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      try {
        if (!audioContextRef.current || audioContextRef.current.state === "closed") {
          audioContextRef.current = new AudioContext();
        }
        if (audioContextRef.current.state === "suspended") {
          void audioContextRef.current.resume().catch((error) => {
            console.warn("Could not enable notification audio:", error);
          });
        }
      } catch (error) {
        console.warn("Could not initialize notification audio:", error);
      }
    };
    window.addEventListener("pointerdown", unlockNotificationAudio);
    window.addEventListener("keydown", unlockNotificationAudio);
    return () => {
      window.removeEventListener("pointerdown", unlockNotificationAudio);
      window.removeEventListener("keydown", unlockNotificationAudio);
      if (audioContextRef.current && audioContextRef.current.state !== "closed") {
        void audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    let active = true;
    let client;
    let subscriptions = [];

    if (!userId || !STREAM_API_KEY || tokenQuery.isLoading || tokenQuery.isError || !tokenQuery.data?.token) {
      return () => {
        active = false;
      };
    }

    const connect = async () => {
      try {
        client = new StreamChat(STREAM_API_KEY);
        await withTimeout(
          client.connectUser(
            {
              id: userId,
              name: userName,
              image: getProfileAvatarUrl(profilePic, userId),
            },
            tokenQuery.data.token,
          ),
          "Connecting to Stream timed out.",
        );
        if (!active) {
          await client.disconnectUser();
          return;
        }

        setSession({ userId, client, unreadByUser: {}, error: "" });
        let channels = [];
        const pendingChannelWatches = new Set();
        const handledMessageIds = new Set();
        const getEventChannel = (event) => {
          const [cidType, ...cidParts] = (event.cid || event.channel?.cid || "").split(":");
          const channelId = event.channel_id || event.channel?.id || cidParts.join(":");
          if (!channelId) return null;
          const channelType = event.channel_type || event.channel?.type || cidType || "messaging";
          return client.channel(channelType, channelId);
        };
        const addChannel = (channel) => {
          if (!channels.some((current) => current.cid === channel.cid)) {
            channels = [...channels, channel];
          }
        };

        const readUnreadCounts = () => {
          const counts = {};
          channels.forEach((channel) => {
            const unreadCount = channel.countUnread();
            if (!unreadCount) return;
            const friend = Object.values(channel.state.members || {})
              .map((member) => member.user)
              .find((user) => user && user.id !== userId);
            if (friend) counts[friend.id] = (counts[friend.id] || 0) + unreadCount;
          });
          return counts;
        };
        const refreshUnreadCounts = () => {
          const unreadByUser = readUnreadCounts();
          setSession((current) =>
            current.userId === userId ? { ...current, unreadByUser } : current,
          );
        };
        const refreshChannelUnreadCount = (event) => {
          let channel = typeof event.channel?.countUnread === "function"
            ? event.channel
            : channels.find((item) => item.cid === event.cid || item.id === event.channel_id);
          if (typeof channel?.countUnread !== "function") {
            channel = getEventChannel(event);
          }
          if (typeof channel?.countUnread !== "function") {
            refreshUnreadCounts();
            return;
          }
          if (event.type === "message.new") addChannel(channel);
          const friend = Object.values(channel.state.members || {})
            .map((member) => member.user)
            .find((user) => user && user.id !== userId);
          if (!friend) return;
          const unreadCount = channel.countUnread();
          setSession((current) => {
            if (current.userId !== userId) return current;
            const previousCount = current.unreadByUser[friend.id] || 0;
            if (previousCount === unreadCount) return current;
            const unreadByUser = { ...current.unreadByUser };
            if (unreadCount > 0) unreadByUser[friend.id] = unreadCount;
            else delete unreadByUser[friend.id];
            return { ...current, unreadByUser };
          });
        };
        const watchConversationFromEvent = (event) => {
          const channel = getEventChannel(event);
          if (!channel || channels.some((current) => current.cid === channel.cid) || pendingChannelWatches.has(channel.cid)) {
            return;
          }

          pendingChannelWatches.add(channel.cid);
          void withTimeout(channel.watch(), "Watching a new conversation timed out.")
            .then(() => {
              pendingChannelWatches.delete(channel.cid);
              if (!active) return;
              addChannel(channel);
              refreshChannelUnreadCount({ ...event, channel, type: "message.new" });
            })
            .catch((error) => {
              pendingChannelWatches.delete(channel.cid);
              console.error("Could not watch a newly added conversation:", error);
            });
        };
        const handleNewMessage = (event) => {
          refreshChannelUnreadCount(event);
          if (event.type === "notification.message_new") watchConversationFromEvent(event);

          const sender = event.user || event.message?.user;
          if (!sender || sender.id === userId) return;
          const messageId = event.message?.id || event.message_id;
          if (messageId && handledMessageIds.has(messageId)) return;
          if (messageId) {
            handledMessageIds.add(messageId);
            if (handledMessageIds.size > 200) {
              handledMessageIds.delete(handledMessageIds.values().next().value);
            }
          }

          const channel = getEventChannel(event);
          const activeChatUserId = pathnameRef.current.match(/^\/chat\/([^/]+)\/?$/)?.[1];
          const channelMemberIds = Object.values(channel?.state.members || {})
            .map((member) => member.user?.id || member.user_id);
          const isActiveConversation = isTrackedActiveConversation(client, channel)
            || (activeChatUserId && (
            channelMemberIds.includes(activeChatUserId)
            || channel?.id === [userId, activeChatUserId].sort().join("-")
          ));
          const isMuted = client.userMuteStatus(sender.id)
            || (typeof channel?.muteStatus === "function" && channel.muteStatus().muted);
          if (isActiveConversation || isMuted) return;

          const audioContext = audioContextRef.current;
          if (audioContext?.state === "running") {
            try {
              const now = audioContext.currentTime;
              const oscillator = audioContext.createOscillator();
              const volume = audioContext.createGain();
              oscillator.type = "sine";
              oscillator.frequency.setValueAtTime(880, now);
              oscillator.frequency.exponentialRampToValueAtTime(1174, now + 0.12);
              volume.gain.setValueAtTime(0.0001, now);
              volume.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
              volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
              oscillator.connect(volume);
              volume.connect(audioContext.destination);
              oscillator.start(now);
              oscillator.stop(now + 0.25);
            } catch (error) {
              console.warn("Could not play notification audio:", error);
            }
          }
          toast.custom(
            (toastInfo) => createElement(NewMessageToast, { toastInfo, user: sender, message: event.message }),
            { id: messageId ? `new-message-${messageId}` : undefined, duration: 5000, position: "top-right" },
          );
        };

        subscriptions = [
          client.on("message.new", handleNewMessage),
          client.on("notification.message_new", handleNewMessage),
          client.on("notification.added_to_channel", watchConversationFromEvent),
          client.on("message.read", refreshChannelUnreadCount),
        ];
        const queriedChannels = await client.queryChannels(
          { type: "messaging", members: { $in: [userId] } },
          { last_message_at: -1 },
          { state: true, watch: true, message_limit: 0 },
        );
        if (!active) return;
        const channelsByCid = new Map(channels.map((channel) => [channel.cid, channel]));
        queriedChannels.forEach((channel) => channelsByCid.set(channel.cid, channel));
        channels = [...channelsByCid.values()];
        refreshUnreadCounts();
      } catch (error) {
        console.error("Could not start the app chat session:", error);
        subscriptions.forEach((subscription) => subscription.unsubscribe());
        subscriptions = [];
        if (active) {
          setSession({
            userId,
            client: null,
            unreadByUser: {},
            error: error.message || "Could not connect to chat.",
          });
        }
        if (client?.userID) {
          try {
            await client.disconnectUser();
          } catch (cleanupError) {
            console.error("Could not disconnect the failed chat session:", cleanupError);
          }
        }
      }
    };

    void connect();
    return () => {
      active = false;
      subscriptions.forEach((subscription) => subscription.unsubscribe());
      if (client?.userID) {
        void client.disconnectUser().catch((error) => {
          console.error("Could not disconnect the app chat session:", error);
        });
      }
    };
  }, [userId, userName, profilePic, tokenQuery.data?.token, tokenQuery.isError, tokenQuery.isLoading, retryAttempt]);

  const isCurrentSession = session.userId === userId;
  const error = !authUser
    ? ""
    : !STREAM_API_KEY
      ? "Chat is not configured. Set VITE_STREAM_API_KEY in the frontend environment."
      : tokenQuery.isError
        ? "Could not retrieve chat access. Check that the backend is running."
        : isCurrentSession
          ? session.error
          : "";

  const retry = () => {
    setSession({ userId: userId || null, client: null, unreadByUser: {}, error: "" });
    setRetryAttempt((attempt) => attempt + 1);
    if (tokenQuery.isError) void tokenQuery.refetch();
  };

  return {
    client: isCurrentSession ? session.client : null,
    unreadByUser: isCurrentSession ? session.unreadByUser : {},
    error,
    isLoading: Boolean(authUser && STREAM_API_KEY && !error && !session.client),
    retry,
  };
};

export default useStreamChatSession;
