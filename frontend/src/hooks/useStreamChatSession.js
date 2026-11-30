import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { StreamChat } from "stream-chat";
import toast from "react-hot-toast";
import { getStreamToken } from "../lib/api.js";
import { getProfileAvatarUrl } from "../lib/avatars.js";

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
        let channels = await client.queryChannels(
          { type: "messaging", members: { $in: [userId] } },
          { last_message_at: -1 },
          { state: true, watch: true, presence: true },
        );
        if (!active) return;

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
        const handleNewMessage = (event) => {
          if (typeof event.channel?.countUnread === "function" && !channels.includes(event.channel)) {
            channels = [...channels, event.channel];
          }
          refreshUnreadCounts();
          if (!event.user || event.user.id === userId) return;
          const channelId = event.channel_id || event.cid?.split(":").pop();
          const isActiveConversation = channelId && pathnameRef.current === `/chat/${channelId}`;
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
          if (!isActiveConversation) {
            toast(`New message from ${event.user.name || "a friend"}`, { icon: "💬" });
          }
        };

        refreshUnreadCounts();
        subscriptions = [
          client.on("message.new", handleNewMessage),
          client.on("message.read", refreshUnreadCounts),
        ];
      } catch (error) {
        console.error("Could not start the app chat session:", error);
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
