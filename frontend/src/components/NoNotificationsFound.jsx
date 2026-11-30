import { BellIcon } from "lucide-react";

const NoNotificationsFound = () => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-base-300">
      <BellIcon className="size-8 opacity-40" />
    </div>
    <h2 className="mb-2 text-lg font-semibold">You&apos;re all caught up</h2>
    <p className="max-w-md opacity-70">New friend requests and connections will appear here.</p>
  </div>
);

export default NoNotificationsFound;
