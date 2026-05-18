import { catchAsync, sendResponse } from "../../response/index.js";
import { getOverviewData } from "./overview.services.js";

export const getDashboardOverview = catchAsync(async (req, res) => {
  const data = await getOverviewData();
  sendResponse(res, 200, "", data);
});
