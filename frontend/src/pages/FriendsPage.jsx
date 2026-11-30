import { useQuery } from "@tanstack/react-query";
import FriendCard from "../components/FriendCard.jsx";
import NoFriendsFound from "../components/NoFriendsFound.jsx";
import { getUserFriends } from "../lib/api.js";

const FriendsPage = ({ unreadByUser = {} }) => {
  const friendsQuery = useQuery({ queryKey: ["friends"], queryFn: getUserFriends });
  const friends = friendsQuery.data || [];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Your friends</h1>
          <p className="mt-1 opacity-70">Pick up a conversation with someone you know.</p>
        </header>
        {friendsQuery.isLoading ? (
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg" aria-label="Loading friends" />
          </div>
        ) : friendsQuery.isError ? (
          <div role="alert" className="alert alert-error">
            <span>Could not load your friends. Please try again.</span>
            <button type="button" className="btn btn-sm" onClick={() => friendsQuery.refetch()}>
              Retry
            </button>
          </div>
        ) : friends.length === 0 ? (
          <NoFriendsFound />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {friends.map((friend) => (
              <FriendCard
                key={friend._id}
                friend={friend}
                unreadCount={unreadByUser[friend._id] || 0}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FriendsPage;
