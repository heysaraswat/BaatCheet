import AvatarImage from "./AvatarImage.jsx";
import { AVATAR_OPTIONS, getAvatarUrl } from "../lib/avatars.js";

const AvatarGallery = ({ value, onSelect }) => (
  <div className="grid grid-cols-4 gap-3 sm:grid-cols-6" role="group" aria-label="Choose an avatar">
    {AVATAR_OPTIONS.map(({ seed, label, style }) => {
      const avatarUrl = getAvatarUrl(seed, style);
      const isSelected = value === avatarUrl;
      return (
        <button
          key={seed}
          type="button"
          onClick={() => onSelect(avatarUrl)}
          className={`flex flex-col items-center gap-1 rounded-xl p-2 transition hover:bg-base-300 ${
            isSelected ? "bg-primary/15 ring-2 ring-primary" : ""
          }`}
          aria-label={`Choose ${label} avatar`}
          aria-pressed={isSelected}
        >
          <AvatarImage src={avatarUrl} name={label} seed={seed} className="size-12 sm:size-14" />
          <span className="text-xs opacity-70">{label}</span>
        </button>
      );
    })}
  </div>
);

export default AvatarGallery;
