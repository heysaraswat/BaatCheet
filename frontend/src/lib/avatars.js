const AVATAR_BACKGROUNDS = "b6e3f4,c0aede,d1d4f9,ffd5dc";

export const AVATAR_OPTIONS = [
  { seed: "Milo", label: "Milo" },
  { seed: "Luna", label: "Luna" },
  { seed: "Zara", label: "Zara" },
  { seed: "Kai", label: "Kai" },
  { seed: "Nova", label: "Nova" },
  { seed: "Amara", label: "Amara" },
  { seed: "Theo", label: "Theo" },
  { seed: "Iris", label: "Iris" },
  { seed: "Jules", label: "Jules" },
  { seed: "Rowan", label: "Rowan" },
  { seed: "Ari", label: "Ari" },
  { seed: "Sky", label: "Sky" },
  { seed: "Adrian", label: "Adrian", style: "avataaars" },
  { seed: "Caleb", label: "Caleb", style: "avataaars" },
  { seed: "Rohan", label: "Rohan", style: "micah" },
  { seed: "Kian", label: "Kian", style: "micah" },
  { seed: "Aiden", label: "Aiden", style: "adventurer-neutral" },
  { seed: "Owen", label: "Owen", style: "adventurer-neutral" },
  { seed: "Ethan", label: "Ethan", style: "notionists" },
  { seed: "Noah", label: "Noah", style: "notionists-neutral" },
  { seed: "Leo", label: "Leo", style: "big-smile" },
  { seed: "Omar", label: "Omar", style: "open-peeps" },
  { seed: "Arlo", label: "Arlo", style: "personas" },
  { seed: "Finn", label: "Finn", style: "lorelei-neutral" },
];

export const getAvatarUrl = (seed, style = "adventurer") => {
  const params = new URLSearchParams({
    seed: seed || "BaatCheet",
    backgroundColor: AVATAR_BACKGROUNDS,
  });
  return `https://api.dicebear.com/9.x/${style}/svg?${params.toString()}`;
};

export const getProfileAvatarUrl = (profilePic, seed) => {
  if (!profilePic || profilePic.includes("avatar.iran.liara.run")) {
    return getAvatarUrl(seed);
  }
  return profilePic;
};
