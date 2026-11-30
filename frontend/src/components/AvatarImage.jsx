import { useState } from "react";
import { getAvatarUrl, getProfileAvatarUrl } from "../lib/avatars.js";

const AvatarImage = ({ src, name, seed, className = "size-12" }) => {
  const fallbackSrc = getAvatarUrl(seed || name || "BaatCheet");
  const preferredSrc = getProfileAvatarUrl(src, seed || name);
  const [failedSrc, setFailedSrc] = useState("");
  let imageSrc = preferredSrc;
  if (failedSrc === preferredSrc) {
    imageSrc = preferredSrc === fallbackSrc ? "" : fallbackSrc;
  }

  const handleError = () => setFailedSrc(imageSrc);

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-base-300 ${className}`}
      aria-label={name ? `${name} avatar` : "Avatar"}
    >
      {imageSrc ? (
        <img src={imageSrc} alt={name ? `${name} avatar` : "Avatar"} className="h-full w-full object-cover" onError={handleError} />
      ) : (
        <span className="flex h-full w-full items-center justify-center font-semibold uppercase text-base-content/70">
          {name?.trim()?.[0] || "?"}
        </span>
      )}
    </div>
  );
};

export default AvatarImage;
