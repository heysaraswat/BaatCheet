import { LoaderIcon } from "lucide-react";

const ChatLoader = ({ message = "Connecting to chat…" }) => (
  <div className="flex min-h-[70vh] flex-col items-center justify-center p-4">
    <LoaderIcon className="size-10 animate-spin text-primary" />
    <p className="mt-4 text-center">{message}</p>
  </div>
);

export default ChatLoader;
