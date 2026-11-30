import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  Channel,
  Chat,
  MessageInput,
  Thread,
  VirtualizedMessageList,
  Window,
} from "stream-chat-react";
import { MessageSquareText, Send, Trash2, UsersRound, Video, X } from "lucide-react";
import toast from "react-hot-toast";
import AvatarImage from "../components/AvatarImage.jsx";
import ChatLoader from "../components/ChatLoader.jsx";
import ChatEmojiPicker from "../components/ChatEmojiPicker.jsx";
import useAuthUser from "../hooks/useAuthUser.js";
import { clearActiveConversation, setActiveConversation } from "../lib/activeConversation.js";
import { getProfileAvatarUrl } from "../lib/avatars.js";

const CHANNEL_TIMEOUT_MS = 15000;
const MESSAGE_ACTIONS = ["delete", "edit", "markUnread", "mute", "quote", "react", "reply"];
const HidePinIndicator = () => null;
const KeepInputFocusedSendButton = ({ sendMessage, ...buttonProps }) => (
  <button
    {...buttonProps}
    type="button"
    aria-label="Send"
    className="str-chat__send-button"
    data-testid="send-button"
    onPointerDown={(event) => event.preventDefault()}
    onClick={sendMessage}
  >
    <Send aria-hidden="true" />
  </button>
);

const withTimeout = (promise) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Loading the conversation timed out. Check your connection, then retry.")), CHANNEL_TIMEOUT_MS);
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

const ChatPage = ({ chatClient, streamError, isStreamLoading, onRetryStream, theme }) => {
  const { id: targetUserId } = useParams();
  const navigate = useNavigate();
  const { authUser } = useAuthUser();
  const [channelState, setChannelState] = useState(null);
  const [isClearingChat, setIsClearingChat] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(0);
  const channelStateKey = `${authUser?._id || ""}:${targetUserId || ""}:${retryAttempt}`;

  useEffect(() => {
    let active = true;
    if (streamError || !chatClient || !authUser?._id || !targetUserId) {
      return () => {
        active = false;
      };
    }

    const openChannel = async () => {
      try {
        const channelId = [authUser._id, targetUserId].sort().join("-");
        const directChannel = chatClient.channel("messaging", channelId, {
          members: [authUser._id, targetUserId],
        });
        await withTimeout(directChannel.watch({ presence: true }));
        if (active) setChannelState({ key: channelStateKey, channel: directChannel });
      } catch (error) {
        console.error("Could not open conversation:", error);
        if (active) {
          setChannelState({
            key: channelStateKey,
            error: error.message || "Could not open the conversation. Please retry.",
          });
          toast.error("Could not open the conversation.");
        }
      }
    };

    void openChannel();
    return () => {
      active = false;
    };
  }, [authUser?._id, channelStateKey, chatClient, streamError, targetUserId]);

  const channel = channelState?.key === channelStateKey ? channelState.channel : null;
  useEffect(() => {
    if (!chatClient || !channel) return undefined;
    setActiveConversation(chatClient, channel);
    return () => clearActiveConversation(chatClient, channel);
  }, [chatClient, channel]);

  const connectionError = streamError
    || (channelState?.key === channelStateKey ? channelState.error : "")
    || (!authUser?._id || !targetUserId ? "Could not identify this conversation. Return home and try again." : "");

  const handleVideoCall = async () => {
    if (!channel) return;
    const callUrl = `${window.location.origin}/call/${channel.id}`;
    try {
      await channel.sendMessage({ text: `I started a video call. Join me here: ${callUrl}` });
      navigate(`/call/${channel.id}`);
    } catch (error) {
      console.error("Could not send video call invite:", error);
      toast.error("Could not send the call invite. Please try again.");
    }
  };

  const handleClearChat = async () => {
    if (!channel || isClearingChat) return;
    const confirmed = window.confirm(
      "Clear this chat for you? Existing messages will be removed only from your view. The other person will keep their messages. New messages will still appear.",
    );
    if (!confirmed) return;

    setIsClearingChat(true);
    try {
      await channel.hide(null, true);
      toast.success("Chat cleared for you.");
      navigate("/");
    } catch (error) {
      console.error("Could not clear chat:", error);
      toast.error("Could not clear this chat. Please try again.");
    } finally {
      setIsClearingChat(false);
    }
  };

  const handleRetry = () => {
    setRetryAttempt((attempt) => attempt + 1);
    if (streamError) {
      onRetryStream?.();
    }
  };

  if (connectionError) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 p-6 text-center">
        <p role="alert" className="max-w-lg text-error">{connectionError}</p>
        <div className="flex gap-2">
          <button type="button" className="btn btn-primary !text-white" onClick={handleRetry}>Retry connection</button>
          <button type="button" className="btn btn-outline" onClick={() => navigate("/")}>Back to home</button>
        </div>
      </div>
    );
  }
  if (isStreamLoading || !chatClient || !channel) {
    return <ChatLoader message={isStreamLoading ? "Connecting to your chat session…" : "Opening conversation…"} />;
  }

  const streamTheme = theme === "business" ? "str-chat__theme-dark" : "str-chat__theme-light";

  return (
    <div className="chat-page h-full min-h-0">
      <Chat client={chatClient} theme={streamTheme}>
        <Channel
          channel={channel}
          PinIndicator={HidePinIndicator}
          EmojiPicker={ChatEmojiPicker}
          SendButton={KeepInputFocusedSendButton}
        >
          <ChatContents
            authUser={authUser}
            channel={channel}
            client={chatClient}
            onStartCall={handleVideoCall}
            onClearChat={handleClearChat}
            isClearingChat={isClearingChat}
          />
        </Channel>
      </Chat>
    </div>
  );
};

const ChatContents = ({ authUser, channel, client, onStartCall, onClearChat, isClearingChat }) => {
  const [members, setMembers] = useState([]);
  const [showMemberDrawer, setShowMemberDrawer] = useState(false);
  const friend = members.find((member) => member.id !== authUser?._id);

  useEffect(() => {
    const refreshMembers = () => {
      const channelMembers = Object.values(channel.state.members || {})
        .map((member) => member.user)
        .filter(Boolean);
      setMembers(channelMembers);
    };
    refreshMembers();
    const subscription = client.on("user.presence.changed", refreshMembers);
    return () => subscription.unsubscribe();
  }, [channel, client]);

  return (
    <div className="relative flex h-full w-full min-w-0 overflow-hidden rounded-xl border border-base-300 bg-base-100 shadow-sm">
      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex min-h-[4.5rem] items-center justify-between gap-3 border-b border-base-300 bg-base-100 px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <AvatarImage
              src={friend?.image}
              name={friend?.name || "Friend"}
              seed={friend?.id}
              className="size-10 shrink-0"
            />
            <div className="min-w-0">
              <p className="break-words font-semibold leading-tight text-base-content">{friend?.name || "Conversation"}</p>
              <p className="text-xs text-base-content/60">
                {members.length} {members.length === 1 ? "member" : "members"}, {members.filter((member) => member.online).length} online
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button type="button" onClick={onStartCall} className="btn btn-primary btn-sm gap-2 text-white">
              <Video className="size-4" />
              <span className="max-[380px]:hidden">Video call</span>
            </button>
            <button
              type="button"
              onClick={() => setShowMemberDrawer(true)}
              className={`btn btn-circle btn-sm ${showMemberDrawer ? "btn-primary" : "btn-ghost"}`}
              aria-label="Show people in this chat"
              aria-expanded={showMemberDrawer}
              title="People in this chat"
            >
              <UsersRound className="size-4" />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1">
          <Window>
            <VirtualizedMessageList disableDateSeparator={false} messageActions={MESSAGE_ACTIONS} />
            <MessageInput />
          </Window>
        </div>
      </section>

      {showMemberDrawer && (
        <div className="absolute inset-0 z-20" role="dialog" aria-modal="true" aria-label="People in this chat">
          <button
            type="button"
            className="absolute inset-0 h-full w-full cursor-default bg-base-content/20"
            onClick={() => setShowMemberDrawer(false)}
            aria-label="Close people panel"
          />
          <aside className="absolute inset-y-0 right-0 w-80 max-w-[88vw] rounded-2xl border border-base-300 bg-base-100 p-5 shadow-2xl sm:w-96">
            <MemberDirectory
              members={members}
              authUser={authUser}
              onClose={() => setShowMemberDrawer(false)}
              onClearChat={onClearChat}
              isClearingChat={isClearingChat}
            />
          </aside>
        </div>
      )}
      <Thread
        autoFocus={false}
        messageActions={MESSAGE_ACTIONS}
        virtualized
        additionalParentMessageProps={{ messageActions: MESSAGE_ACTIONS }}
      />
    </div>
  );
};

const MemberDirectory = ({ members, authUser, onClose, onClearChat, isClearingChat }) => (
  <div className="flex h-full flex-col">
    <div className="mb-6 flex items-center justify-between">
      <h2 className="flex items-center gap-2 font-semibold">
        <UsersRound className="size-5 text-primary" />
        People in this chat
      </h2>
      <button type="button" className="btn btn-ghost btn-sm btn-circle" onClick={onClose} aria-label="Close people panel">
        <X className="size-4" />
      </button>
    </div>
    <div className="space-y-4">
      {members.map((member) => {
        const isCurrentUser = member.id === authUser?._id;
        const name = isCurrentUser ? `${member.name || authUser.fullName} (You)` : member.name || "Friend";
        return (
          <div key={member.id} className="flex items-center gap-3 rounded-2xl px-3 py-2 transition-colors hover:bg-base-200">
            <div className="relative">
              <AvatarImage src={getProfileAvatarUrl(member.image, member.id)} name={name} seed={member.id} className="size-11" />
              <span
                className={`absolute bottom-0 right-0 size-3 rounded-full border-2 border-base-100 ${
                  member.online ? "bg-success" : "bg-base-content/30"
                }`}
                aria-label={member.online ? "Online" : "Offline"}
              />
            </div>
            <div className="min-w-0">
              <p className="break-words text-sm font-medium">{name}</p>
              <p className={`text-xs ${member.online ? "text-success" : "opacity-60"}`}>
                {member.online ? "Online" : "Offline"}
              </p>
            </div>
          </div>
        );
      })}
      {members.length === 0 && <p className="text-sm opacity-60">Chat members will appear here.</p>}
    </div>
    <div className="mt-8 rounded-xl bg-base-200 p-4">
      <MessageSquareText className="mb-2 size-5 text-primary" />
      <p className="text-sm font-medium">Keep the conversation going</p>
      <p className="mt-1 text-xs opacity-70">Send a message or start a video call together.</p>
    </div>
    <button
      type="button"
      className="btn btn-outline btn-error mt-4 w-full justify-start rounded-2xl"
      onClick={onClearChat}
      disabled={isClearingChat}
    >
      {isClearingChat ? <span className="loading loading-spinner loading-sm" /> : <Trash2 className="size-4" />}
      Clear chat for me
    </button>
  </div>
);

export default ChatPage;
