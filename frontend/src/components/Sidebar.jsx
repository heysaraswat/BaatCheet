import { BellIcon, HomeIcon, UsersRound } from "lucide-react";
import { Link, useLocation } from "react-router";
import useAuthUser from "../hooks/useAuthUser.js";
import AvatarImage from "./AvatarImage.jsx";

const Sidebar = () => {
  const { pathname } = useLocation();
  const { authUser } = useAuthUser();
  const links = [
    { to: "/", label: "Home", icon: HomeIcon },
    { to: "/friends", label: "Friends", icon: UsersRound },
    { to: "/notifications", label: "Notifications", icon: BellIcon },
  ];

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-base-300 bg-base-200 lg:flex">
      <nav className="flex-1 space-y-1 p-4" aria-label="Main navigation">
        {links.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className={`btn btn-ghost w-full justify-start gap-3 normal-case ${pathname === to ? "btn-active" : ""}`}
          >
            <Icon className="size-5 opacity-70" />
            {label}
          </Link>
        ))}
      </nav>
      {authUser && (
        <div className="mt-auto border-t border-base-300 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <AvatarImage src={authUser.profilePic} name={authUser.fullName} seed={authUser._id} className="size-10" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{authUser.fullName}</p>
              <p className="flex items-center gap-1.5 text-xs text-success">
                <span className="size-2 rounded-full bg-success" aria-hidden="true" />
                Online
              </p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
