import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { completeOnboarding } from "../lib/api.js"
import { toast } from "react-hot-toast"
import useAuthUser from "../hooks/useAuthUser.js"
import { LoaderIcon, MapPinIcon, ShuffleIcon } from "lucide-react";
import AvatarGallery from "../components/AvatarGallery.jsx";
import AvatarImage from "../components/AvatarImage.jsx";
import BrandLogo from "../components/BrandLogo.jsx";
import { AVATAR_OPTIONS, getAvatarUrl, getProfileAvatarUrl } from "../lib/avatars.js";

const OnboardingPage = () => {
  const { authUser } = useAuthUser();
  const queryClient = useQueryClient();
  const [formState, setFormState] = useState({
    fullName: authUser?.fullName || "",
    bio: authUser?.bio || "",
    profilePic: getProfileAvatarUrl(authUser?.profilePic, authUser?._id || authUser?.fullName),
    location: authUser?.location || "",
  });

  const { mutate: onboardingMutation, isPending } = useMutation({
    mutationFn: completeOnboarding,
    onSuccess: () => {
      toast.success("Profile onboarded successfully!");
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },

    onError: (error) => {
      toast.error(error.response?.data?.message || error.message || "Could not update your profile.");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onboardingMutation(formState);
  };

  const handleRandomAvatar = () => {
    const option = AVATAR_OPTIONS[Math.floor(Math.random() * AVATAR_OPTIONS.length)];
    const randomAvatar = getAvatarUrl(option.seed);

    setFormState((current) => ({ ...current, profilePic: randomAvatar }));
    toast.success("Random profile picture generated!");
  };

  return (
    <div className="min-h-screen bg-base-100 flex items-center justify-center p-4">
      <div className="card w-full max-w-3xl rounded-3xl bg-base-200 shadow-xl">
        <div className="card-body p-6 sm:p-8">
          <div className="mb-2"><BrandLogo /></div>
          <h1 className="text-2xl sm:text-3xl font-bold text-center mb-6">Complete Your Profile</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Profile Pic container */}
            <div className="flex flex-col items-center justify-center space-y-4">
              {/* Image Preview */}
              <AvatarImage
                src={formState.profilePic}
                name={formState.fullName}
                seed={authUser?._id || authUser?.fullName}
                className="size-32"
              />

              <button type="button" onClick={handleRandomAvatar} className="btn btn-accent">
                <ShuffleIcon className="size-4" />
                Random avatar
              </button>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-semibold">Or pick your avatar</h2>
              <AvatarGallery value={formState.profilePic} onSelect={(profilePic) => setFormState((current) => ({ ...current, profilePic }))} />
            </div>

            {/* FULL NAME */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Full Name</span>
              </label>
              <input
                type="text"
                name="fullName"
                value={formState.fullName}
                onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                className="input input-bordered w-full rounded-2xl"
                placeholder="Your full name"
                required
              />
            </div>
            {/* BIO */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Bio</span>
              </label>
              <textarea
                name="bio"
                value={formState.bio}
                onChange={(e) => setFormState({ ...formState, bio: e.target.value })}
                className="textarea textarea-bordered h-24 rounded-2xl"
                placeholder="A little about you"
                required
              />
            </div>

            {/* LOCATION */}
            <div className="form-control">
              <label className="label">
                <span className="label-text">Location</span>
              </label>
              <div className="relative">
                <MapPinIcon className="absolute top-1/2 transform -translate-y-1/2 left-3 size-5 text-base-content opacity-70" />
                <input
                  type="text"
                  name="location"
                  value={formState.location}
                  onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                  className="input input-bordered w-full rounded-2xl pl-10"
                  placeholder="City, Country"
                  required
                />
              </div>
            </div>

            {/* SUBMIT BUTTON */}

            <button className="btn btn-primary w-full !text-white" disabled={isPending} type="submit">
              {!isPending ? (
                <>
                  <ShuffleIcon className="size-5 mr-2" />
                  Complete Onboarding
                </>
              ) : (
                <>
                  <LoaderIcon className="animate-spin size-5 mr-2" />
                  Onboarding...
                </>
              )}
            </button>
          </form>
        </div>

      </div>

    </div>
  )
}

export default OnboardingPage