import { Link } from "react-router";

const NoFriendsFound = () => (
  <div className="card rounded-2xl bg-base-200 p-6 text-center">
    <h3 className="mb-2 text-lg font-semibold">No friends yet</h3>
    <p className="mb-4 opacity-70">Find people on Home and send a friend request to start a conversation.</p>
    <Link to="/" className="btn btn-primary btn-sm mx-auto !text-white">Find people</Link>
  </div>
);

export default NoFriendsFound;
