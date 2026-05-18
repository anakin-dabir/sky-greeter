import { SessionModel } from "../../models/index.js";
import { catchAsync, sendResponse } from "../../response/index.js";

export const endAllSessions = catchAsync(async (req, res) => {
  const sessionId = req.sessionId;
  const userId = req.user._id;

  const now = Math.floor(Date.now() / 1000);

  await SessionModel.updateMany(
    {
      user: userId,
      _id: { $ne: sessionId },
      exp: { $gt: now },
    },
    { $set: { exp: 1 } }
  );

  sendResponse(res, 200, "Sessions has been ended successfully");
});
