import AppError from "../response/AppError.js";

export const ownershipCheck = (privilegedRoles = []) => {
  return (req, res, next) => {
    const user = req.user;
    if (!user) throw new AppError("Unauthorized: Invalid Session", 403);

    const { role, _id: userId } = user;
    const targetId = req.params.id;

    if (privilegedRoles.includes(role)) return next();

    if (userId.toString() !== targetId?.toString()) throw new AppError("Access Denied: Insufficient Permissions", 460);

    next();
  };
};
