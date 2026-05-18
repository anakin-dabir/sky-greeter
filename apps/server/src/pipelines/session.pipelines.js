import { Types } from "mongoose";

export const addActiveSessionField = sessionId => [
  {
    $addFields: {
      current: {
        $eq: ["$_id", new Types.ObjectId(sessionId)],
      },
    },
  },
  {
    $sort: {
      current: -1,
      createdAt: -1,
    },
  },
];
