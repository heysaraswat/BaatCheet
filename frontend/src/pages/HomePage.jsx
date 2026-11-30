import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircleIcon, MapPinIcon, RefreshCwIcon, UserPlusIcon } from "lucide-react";
import toast from "react-hot-toast";
import AvatarImage from "../components/AvatarImage.jsx";
import {
  getOutgoingFriendReqs,
  getRecommendedUsers,
  sendFriendRequest,
} from "../lib/api.js";

const HomePage = () => {
  const queryClient = useQueryClient();
  const usersQuery = useQuery({ queryKey: ["users"], queryFn: getRecommendedUsers });
  const outgoingQuery = useQuery({ queryKey: ["outgoingFriendReqs"], queryFn: getOutgoingFriendReqs });
  const { mutate: sendRequest, isPending } = useMutation({
    mutationFn: sendFriendRequest,
    onSuccess: () => {
      toast.success("Friend request sent.");
      queryClient.invalidateQueries({ queryKey: ["outgoingFriendReqs"] });
    },
    onError: (error) => toast.error(error.response?.data?.message || "Could not send friend request."),
  });
  const outgoingIds = new Set((outgoingQuery.data || []).map((request) => request.recipient?._id));

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto space-y-10">
        <section>
          <div className="mb-5">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Meet people</h1>
            <p className="mt-1 opacity-70">Connect with people and start chatting.</p>
          </div>
          {usersQuery.isLoading || outgoingQuery.isLoading ? (
            <div className="flex justify-center py-12"><span className="loading loading-spinner loading-lg" /></div>
          ) : usersQuery.isError || outgoingQuery.isError ? (
            <div role="alert" className="alert alert-error">Could not load people right now. Please try again.</div>
          ) : usersQuery.data.length === 0 ? (
            <div className="card rounded-2xl bg-base-200 p-6 text-center">
              <h3 className="mb-2 text-lg font-semibold">No new people to show yet</h3>
              <p className="opacity-70">New people will appear here after they finish setting up their profile.</p>
              <button
                type="button"
                className="btn btn-outline btn-sm mx-auto mt-4 gap-2"
                onClick={() => usersQuery.refetch()}
                disabled={usersQuery.isFetching}
              >
                <RefreshCwIcon className={`size-4 ${usersQuery.isFetching ? "animate-spin" : ""}`} />
                {usersQuery.isFetching ? "Checking..." : "Check again"}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {usersQuery.data.map((user) => {
                const requested = outgoingIds.has(user._id);
                return (
                  <article key={user._id} className="card rounded-2xl bg-base-200 transition-shadow hover:shadow-lg">
                    <div className="card-body space-y-4 p-5">
                      <div className="flex items-center gap-3">
                        <AvatarImage src={user.profilePic} name={user.fullName} seed={user._id} className="size-14" />
                        <div className="min-w-0">
                          <h3 className="truncate text-lg font-semibold">{user.fullName}</h3>
                          {user.location && (
                            <p className="mt-1 flex items-center gap-1 text-xs opacity-70">
                              <MapPinIcon className="size-3" />{user.location}
                            </p>
                          )}
                        </div>
                      </div>
                      {user.bio && <p className="text-sm opacity-70">{user.bio}</p>}
                      <button
                        type="button"
                        className={`btn mt-1 w-full disabled:!opacity-100 ${
                          requested ? "btn-success !bg-emerald-700 !text-white" : "btn-primary !text-white"
                        }`}
                        onClick={() => sendRequest(user._id)}
                        disabled={requested || isPending}
                      >
                        {requested ? <><CheckCircleIcon className="size-4" />Request sent</> : <><UserPlusIcon className="size-4" />Add friend</>}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default HomePage;