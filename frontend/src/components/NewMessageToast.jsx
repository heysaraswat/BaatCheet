import { X } from "lucide-react";
import toast from "react-hot-toast";
import { Link } from "react-router";
import AvatarImage from "./AvatarImage.jsx";

const NewMessageToast = ({ toastInfo, user, message }) => (
  <div className="pointer-events-auto flex w-[min(24rem,calc(100vw-2rem))] items-center gap-1 rounded-2xl border border-base-300 bg-base-100 p-2 text-base-content shadow-xl">
    <Link
      to={`/chat/${encodeURIComponent(user.id)}`}
      onClick={() => toast.dismiss(toastInfo.id)}
      className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-1 text-inherit no-underline transition-colors hover:bg-base-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      aria-label={`Open chat with ${user.name || "a friend"}`}
    >
      <AvatarImage src={user.image} name={user.name || "A friend"} seed={user.id} className="size-11" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">New message from {user.name || "a friend"}</p>
        <p className="truncate text-sm opacity-70">{message?.text || "Sent a message"}</p>
      </div>
    </Link>
    <button
      type="button"
      className="btn btn-ghost btn-circle btn-xs shrink-0"
      onClick={() => toast.dismiss(toastInfo.id)}
      aria-label="Dismiss message notification"
    >
      <X className="size-4" />
    </button>
  </div>
);

export default NewMessageToast;
