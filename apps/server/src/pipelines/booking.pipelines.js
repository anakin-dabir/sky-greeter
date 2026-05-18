export const getAssignedConcierge = [
  {
    $lookup: {
      from: "concierges",
      localField: "participants",
      foreignField: "_id",
      pipeline: [{ $project: { firstName: 1, lastName: 1, role: 1 } }, { $limit: 1 }],
      as: "concierge",
    },
  },
  {
    $unwind: {
      path: "$concierge",
      preserveNullAndEmptyArrays: true,
    },
  },
];
