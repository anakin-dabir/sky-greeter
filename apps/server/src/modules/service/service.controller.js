import { servicePriceSchema } from "../../common/validators/index.js";
import { catchAsync, sendResponse } from "../../response/index.js";
import { getServicePrice } from "./service.services.js";

export const servicePrice = catchAsync(async (req, res) => {
  const { serviceType, noOfAdults } = servicePriceSchema.parse(req.params);
  const price = await getServicePrice(serviceType, noOfAdults);

  sendResponse(res, 200, "Price fetched successfully", price);
});
