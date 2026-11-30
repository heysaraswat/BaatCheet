import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BellIcon, ClockIcon, MessageSquareIcon, UserCheckIcon } from "lucide-react";
import toast from "react-hot-toast";
import NoNotificationsFound from "../components/NoNotificationsFound.jsx";
import AvatarImage from "../components/AvatarImage.jsx";
import { acceptFriendRequest, getFriendRequests } from "../lib/api.js";

const NotificationsPage = () => {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["friendRequests"],
    queryFn: getFriendRequests,
  });
  const { mutate: acceptRequest, isPending } = useMutation({
    mutationFn: acceptFriendRequest,
    onSuccess: () => {
      toast.success("Friend request accepted.");
      queryClient.invalidateQueries({ queryKey: ["friendRequests"] });
      queryClient.invalidateQueries({ queryKey: ["friends"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => toast.error(error.response?.data?.message || "Could not accept request."),
  });
  const incomingRequests = data?.incomingRequests || [];
  const acceptedRequests = data?.acceptedRequests || [];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto max-w-4xl space-y-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Notifications</h1>
        {isLoading ? (
          <div className="flex justify-center py-12"><span className="loading loading-spinner loading-lg" /></div>
        ) : isError ? (
          <div role="alert" className="alert alert-error">Could not load notifications. Please try again.</div>
        ) : incomingRequests.length === 0 && acceptedRequests.length === 0 ? (
          <NoNotificationsFound />
        ) : (
          <>
            {incomingRequests.length > 0 && (
              <section className="space-y-4">
                <h2 className="flex items-center gap-2 text-xl font-semibold">
                  <UserCheckIcon className="size-5 text-primary" /> Friend requests
                  <span className="badge badge-primary">{incomingRequests.length}</span>
                </h2>
                {incomingRequests.map((request) => (
                  <article key={request._id} className="card bg-base-200 shadow-sm">
                    <div className="card-body flex-row items-center justify-between gap-3 p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <AvatarImage src={request.sender?.profilePic} name={request.sender?.fullName} seed={request.sender?._id} className="size-12" />
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold">{request.sender?.fullName || "Someone"}</h3>
                          <p className="text-sm opacity-70">Would like to connect with you.</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm !text-white"
                        onClick={() => acceptRequest(request._id)}
                        disabled={isPending}
                      >
                        Accept
                      </button>
                    </div>
                  </article>
                ))}
              </section>
            )}
            {acceptedRequests.length > 0 && (
              <section className="space-y-4">
                <h2 className="flex items-center gap-2 text-xl font-semibold">
                  <BellIcon className="size-5 text-success" /> New connections
                </h2>
                {acceptedRequests.map((request) => (
                  <article key={request._id} className="card bg-base-200 shadow-sm">
                    <div className="card-body flex-row items-start gap-3 p-4">
                      <AvatarImage src={request.sender?.profilePic} name={request.sender?.fullName} seed={request.sender?._id} className="size-10" />
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold">{request.sender?.fullName || "A friend"}</h3>
                        <p className="my-1 text-sm">You&apos;re now connected. Start a conversation!</p>
                        <p className="flex items-center text-xs opacity-70"><ClockIcon className="mr-1 size-3" />Recently</p>
                      </div>
                      <span className="badge badge-success rounded-full !bg-emerald-700 !text-white"><MessageSquareIcon className="mr-1 size-3" />Friend</span>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;