import { routeRequestSchema } from "../../common/validators/map.validators.js";
import { catchAsync, sendResponse } from "../../response/index.js";
import { getTripRoute } from "./map.services.js";

export const routeRequest = catchAsync(async (req, res) => {
  const { origin, destination, vehicleType } = routeRequestSchema.parse(req.body);

  const travelMode = vehicleType === "bike" ? "TWO_WHEELER" : "DRIVE";
  const routeData = await getTripRoute(origin, destination, travelMode);

  sendResponse(res, 200, null, routeData);
});
