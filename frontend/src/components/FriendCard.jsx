import { Link } from "react-router";
import AvatarImage from "./AvatarImage.jsx";

const FriendCard = ({ friend, unreadCount = 0 }) => (
  <article className="card rounded-2xl bg-base-200 transition-shadow hover:shadow-md">
    <div className="card-body p-4">
      <div className="mb-3 flex items-center gap-3">
        <AvatarImage src={friend.profilePic} name={friend.fullName} seed={friend._id} className="size-12" />
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
          <h3 className="truncate font-semibold">{friend.fullName}</h3>
          {unreadCount > 0 && (
            <span className="badge badge-primary badge-sm min-w-6 shrink-0 rounded-full px-2" aria-label={`${unreadCount} unread messages`}>
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </div>
      </div>
      {friend.location && <p className="mb-3 text-sm opacity-70">{friend.location}</p>}
      <Link to={`/chat/${friend._id}`} className="btn btn-outline w-full">
        Message
      </Link>
    </div>
  </article>
);

export default FriendCard;
