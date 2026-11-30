import { BellIcon, LogOutIcon, MessageSquareText, UsersRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import useAuthUser from "../hooks/useAuthUser.js";
import { getFriendRequests, getUserFriends, logout } from "../lib/api.js";
import AvatarImage from "./AvatarImage.jsx";
import BrandLogo from "./BrandLogo.jsx";
import ProfileAvatarPicker from "./ProfileAvatarPicker.jsx";
import ThemeSelector from "./ThemeSelector.jsx";

const Navbar = ({ theme, onThemeChange, unreadByUser = {}, unreadCount = 0 }) => {
  const { authUser } = useAuthUser();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false);
  const [isMessagesOpen, setIsMessagesOpen] = useState(false);
  const messagesMenuRef = useRef(null);
  const friendsQuery = useQuery({
    queryKey: ["friends"],
    queryFn: getUserFriends,
    enabled: isMessagesOpen,
  });
  const friendRequestsQuery = useQuery({
    queryKey: ["friendRequests"],
    queryFn: getFriendRequests,
    enabled: Boolean(authUser),
    refetchInterval: 30_000,
  });
  const friends = friendsQuery.data || [];
  const incomingRequestCount = friendRequestsQuery.data?.incomingRequests?.length || 0;
  useEffect(() => {
    if (!isMessagesOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!messagesMenuRef.current?.contains(event.target)) setIsMessagesOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [isMessagesOpen]);
  const { mutate: logoutMutation, isPending } = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(["authUser"], null);
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "authUser" });
    },
    onError: (error) => toast.error(error.response?.data?.message || "Could not log out."),
  });

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center border-b border-base-300 bg-base-200">
      <div className="container mx-auto flex min-w-0 items-center justify-between gap-2 px-2 sm:gap-4 sm:px-6">
        <BrandLogo iconClassName="size-5" textClassName="text-base sm:text-2xl" />
        <div className="flex shrink-0 items-center gap-0 sm:gap-2">
          <div
            ref={messagesMenuRef}
            className={`dropdown dropdown-end ${isMessagesOpen ? "dropdown-open" : ""}`}
          >
            <button
              type="button"
              className="btn btn-ghost btn-circle btn-sm relative"
              onClick={() => setIsMessagesOpen((open) => !open)}
              aria-label={`Messages${unreadCount ? `, ${unreadCount} unread` : ""}`}
              aria-expanded={isMessagesOpen}
            >
              <MessageSquareText className="size-5" />
              {unreadCount > 0 && (
                <span className="badge badge-error badge-xs absolute -right-1 -top-1 h-5 min-w-5 rounded-full px-1 text-[10px] text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            {isMessagesOpen && (
              <ul className="messages-dropdown-menu menu dropdown-content z-[60] mt-3 max-h-96 w-72 max-w-[calc(100vw-1rem)] flex-nowrap overflow-y-auto rounded-2xl border border-base-300 bg-base-100 p-2 shadow-xl sm:w-80">
                <li className="menu-title"><span>Messages</span></li>
                {friendsQuery.isLoading ? (
                  <li className="disabled"><span>Loading conversations…</span></li>
                ) : friendsQuery.isError ? (
                  <li>
                    <button type="button" onClick={() => friendsQuery.refetch()}>
                      Could not load conversations. Retry
                    </button>
                  </li>
                ) : friends.length === 0 ? (
                  <li className="disabled"><span>No conversations yet.</span></li>
                ) : friends.map((friend) => {
                  const unread = unreadByUser[friend._id] || 0;
                  return (
                    <li key={friend._id}>
                      <Link to={`/chat/${friend._id}`} onClick={() => setIsMessagesOpen(false)} className="min-w-0 whitespace-normal rounded-xl">
                        <AvatarImage src={friend.profilePic} name={friend.fullName} seed={friend._id} className="size-9" />
                        <span className="min-w-0 flex-1 whitespace-normal break-words">{friend.fullName}</span>
                        {unread > 0 && <span className="badge badge-primary badge-sm min-w-6 rounded-full px-2">{unread > 9 ? "9+" : unread}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <Link
            to="/friends"
            className={`btn btn-ghost btn-circle btn-sm lg:hidden ${location.pathname === "/friends" ? "text-primary" : ""}`}
            aria-label="Friends"
          >
            <UsersRound className="size-5" />
          </Link>
          <Link
            to="/notifications"
            className={`btn btn-ghost btn-circle btn-sm relative ${location.pathname === "/notifications" ? "text-primary" : ""}`}
            aria-label={`Notifications${incomingRequestCount ? `, ${incomingRequestCount} friend requests` : ""}`}
          >
            <BellIcon className="size-5" />
            {incomingRequestCount > 0 && (
              <span className="badge badge-error badge-xs absolute -right-1 -top-1 h-5 min-w-5 rounded-full px-1 text-[10px] text-white">
                {incomingRequestCount > 9 ? "9+" : incomingRequestCount}
              </span>
            )}
          </Link>
          <ThemeSelector theme={theme} onThemeChange={onThemeChange} />
          {authUser && (
            <button type="button" className="shrink-0 rounded-full" onClick={() => setIsAvatarPickerOpen(true)} aria-label="Change profile avatar">
              <AvatarImage src={authUser.profilePic} name={authUser.fullName} seed={authUser._id} className="size-8 sm:size-9" />
            </button>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-circle btn-sm"
            onClick={() => logoutMutation()}
            disabled={isPending}
            aria-label="Log out"
          >
            {isPending ? <span className="loading loading-spinner loading-sm" /> : <LogOutIcon className="size-5" />}
          </button>
        </div>
      </div>
      {isAvatarPickerOpen && authUser && (
        <ProfileAvatarPicker authUser={authUser} onClose={() => setIsAvatarPickerOpen(false)} />
      )}
    </header>
  );
};

export default Navbar;
