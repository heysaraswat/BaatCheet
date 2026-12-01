const toPlainUser = (user) => (
  typeof user?.toObject === "function" ? user.toObject() : user
);

export const serializeAuthenticatedUser = (user) => {
  const plainUser = toPlainUser(user);

  return {
    _id: plainUser._id,
    fullName: plainUser.fullName,
    email: plainUser.email,
    bio: plainUser.bio,
    profilePic: plainUser.profilePic,
    location: plainUser.location,
    isOnboarded: plainUser.isOnboarded,
    friends: plainUser.friends,
    createdAt: plainUser.createdAt,
    updatedAt: plainUser.updatedAt,
  };
};

export const serializePublicProfile = (user) => {
  const plainUser = toPlainUser(user);

  return {
    _id: plainUser._id,
    fullName: plainUser.fullName,
    bio: plainUser.bio,
    profilePic: plainUser.profilePic,
    location: plainUser.location,
  };
};
