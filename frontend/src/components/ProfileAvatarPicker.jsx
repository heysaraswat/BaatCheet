import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { completeOnboarding } from "../lib/api.js";
import AvatarGallery from "./AvatarGallery.jsx";

const ProfileAvatarPicker = ({ authUser, onClose }) => {
  const [selectedAvatar, setSelectedAvatar] = useState("");
  const queryClient = useQueryClient();
  const { mutate: saveAvatar, isPending } = useMutation({
    mutationFn: (profilePic) =>
      completeOnboarding({
        fullName: authUser.fullName,
        bio: authUser.bio,
        location: authUser.location,
        profilePic,
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(["authUser"], data);
      toast.success("Profile avatar updated.");
      onClose();
    },
    onError: (error) => toast.error(error.response?.data?.message || "Could not update your avatar."),
  });

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true" aria-labelledby="avatar-picker-title">
      <button type="button" className="modal-backdrop" onClick={onClose} aria-label="Close avatar picker" />
      <div className="modal-box z-[1] max-w-lg rounded-3xl">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="avatar-picker-title" className="text-xl font-bold">Choose your avatar</h2>
            <p className="mt-1 text-sm opacity-70">Pick an illustrated human profile picture.</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>Close</button>
        </div>
        <AvatarGallery value={selectedAvatar} onSelect={setSelectedAvatar} />
        <div className="modal-action">
          <button type="button" className="btn btn-primary !text-white" disabled={!selectedAvatar || isPending} onClick={() => saveAvatar(selectedAvatar)}>
            {isPending ? <span className="loading loading-spinner loading-sm" /> : "Save avatar"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileAvatarPicker;
