import { Types } from "mongoose";
import { AppError, catchAsync, sendResponse } from "../../response/index.js";
import { BookingModel } from "../../models/index.js";
import { BOOKING_STATUSES } from "@worldwidegreeter/config";
import { buildDialTwiML, generateCallToken, validateTwilioSignature } from "./call.services.js";

export const getCallToken = catchAsync(async (req, res) => {
  const { bookingId } = req.body;
  const userId = new Types.ObjectId(String(req.user._id));

  if (!bookingId || !Types.ObjectId.isValid(bookingId)) throw new AppError("Invalid booking id", 400);

  const booking = await BookingModel.findOne({
    _id: new Types.ObjectId(bookingId),
    user: userId,
    status: { $in: [BOOKING_STATUSES.PENDING, BOOKING_STATUSES.ACTIVE, BOOKING_STATUSES.ADMIN_REVIEW] },
  })
    .select("concierge")
    .populate("concierge", "phoneNo")
    .lean();

  if (!booking) throw new AppError("Active booking not found", 404);
  if (!booking.concierge?.phoneNo) throw new AppError("Concierge has no phone number", 400);

  const token = await generateCallToken(String(req.user._id));

  sendResponse(res, 200, "Call token generated", {
    token,
    bookingId,
    conciergePhone: booking.concierge.phoneNo,
  });
});

export const voiceWebhook = async (req, res) => {
  try {
    if (!(await validateTwilioSignature(req))) {
      return res.status(403).send("Forbidden");
    }

    const { bookingId } = req.body;

    if (!bookingId || !Types.ObjectId.isValid(bookingId)) {
      return res.status(400).send("Invalid booking id");
    }

    const booking = await BookingModel.findOne({
      _id: new Types.ObjectId(bookingId),
      status: { $in: [BOOKING_STATUSES.PENDING, BOOKING_STATUSES.ACTIVE, BOOKING_STATUSES.ADMIN_REVIEW] },
    })
      .select("concierge")
      .populate("concierge", "phoneNo")
      .lean();

    if (!booking?.concierge?.phoneNo) {
      return res.status(404).send("Concierge not found");
    }

    res.type("text/xml").send(await buildDialTwiML(booking.concierge.phoneNo));
  } catch {
    res.status(500).send("Internal error");
  }
};
