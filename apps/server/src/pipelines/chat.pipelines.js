export const getConversationParticipants = [
  {
    $lookup: {
      from: "users",
      localField: "participants",
      foreignField: "_id",
      as: "_customerParticipants",
      pipeline: [{ $project: { firstName: 1, lastName: 1, role: 1, img_url: 1 } }],
    },
  },
  {
    $lookup: {
      from: "concierges",
      localField: "participants",
      foreignField: "_id",
      as: "_conciergeParticipants",
      pipeline: [{ $project: { firstName: 1, lastName: 1, role: 1, img_url: 1 } }],
    },
  },
  {
    $lookup: {
      from: "admins",
      localField: "participants",
      foreignField: "_id",
      as: "_adminParticipants",
      pipeline: [{ $project: { firstName: 1, lastName: 1, role: 1, img_url: 1 } }],
    },
  },
  {
    $addFields: {
      participants: {
        $concatArrays: ["$_customerParticipants", "$_conciergeParticipants", "$_adminParticipants"],
      },
    },
  },
  {
    $project: {
      _customerParticipants: 0,
      _conciergeParticipants: 0,
      _adminParticipants: 0,
    },
  },
];
