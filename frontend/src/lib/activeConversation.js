const activeConversations = new WeakMap();

export const setActiveConversation = (client, channel) => {
  activeConversations.set(client, { cid: channel.cid, id: channel.id });
};

export const clearActiveConversation = (client, channel) => {
  if (activeConversations.get(client)?.cid === channel.cid) {
    activeConversations.delete(client);
  }
};

export const isActiveConversation = (client, channel) => {
  if (!client || !channel) return false;
  const activeChannel = activeConversations.get(client);
  return Boolean(activeChannel && (activeChannel.cid === channel.cid || activeChannel.id === channel.id));
};
