/**
 * extracts 'me' and 'otherUser' from a conversation participants array.
 * @param participants Array of user objects from the DB
 * @param myUserId The current logged-in user's ID
 */
export const getChatParticipants = (participants, myUserId) => {
  if (!participants || !Array.isArray(participants) || participants.length === 0) {
    return {
      me: null,
      otherUser: null,
    };
  }

  const safeMyId = String(myUserId);
  const { me, otherUser } = participants.reduce(
    (acc, p) => {
      const currentId = p._id;

      if (currentId === safeMyId) {
        acc.me = p;
      } else if (!acc.otherUser) {
        acc.otherUser = p;
      }
      return acc;
    },
    { me: null, otherUser: null }
  );

  return { me, otherUser };
};
