import { PAYOUT_STATUSES } from "@worldwidegreeter/config";
import { createPayoutMethodSchema, objectIdSchema, requestPayoutSchema } from "../../common/validators/index.js";
import { PayoutMethodModel, PayoutModel, WalletModel } from "../../models/index.js";
import { AppError, catchAsync, sendResponse } from "../../response/index.js";
import { processBalanceOperation } from "../wallet/wallet.services.js";
import { silent } from "../../utils/silent.js";
import { notifyAdmins, notifyUser } from "../notification/notification.services.js";

export const requestPayout = catchAsync(async (req, res) => {
  const { amount, payoutMethod, payoutMethodId } = requestPayoutSchema.parse(req.body);
  const userId = req.user._id;

  let resolvedPayoutMethod = payoutMethod ? String(payoutMethod).trim().toUpperCase() : "";
  let resolvedMethodDoc = null;
  if (payoutMethodId) {
    const method = await PayoutMethodModel.findOne({ _id: payoutMethodId, user: userId }).lean();
    if (!method) throw new AppError("Selected payout method not found", 404);
    resolvedMethodDoc = method;
    resolvedPayoutMethod = String(method.type || "").trim().toUpperCase();
  } else if (resolvedPayoutMethod) {
    // Backward compatibility for older clients that only pass payout method type.
    resolvedMethodDoc = await PayoutMethodModel.findOne({ user: userId, type: resolvedPayoutMethod })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();
  }
  if (!resolvedPayoutMethod) throw new AppError("Payout method is required", 400);

  const wallet = await WalletModel.findOne({ _id: userId, balance: { $gte: amount } }).lean();
  if (!wallet) throw new AppError("Insufficient balance", 400);

  const payout = await PayoutModel.create({
    user: userId,
    amount,
    payoutMethod: resolvedPayoutMethod,
    payoutMethodId: resolvedMethodDoc?._id || undefined,
    payoutMethodSnapshot: resolvedMethodDoc
      ? {
          type: resolvedMethodDoc.type,
          label: resolvedMethodDoc.label,
          detail: resolvedMethodDoc.detail,
          sub: resolvedMethodDoc.sub,
          metadata: resolvedMethodDoc.metadata,
        }
      : undefined,
  });

  silent(notifyAdmins({ key: "PAYOUT_REQUESTED", data: { link: "/payments", payoutId: payout.payoutCode || payout._id } }));
  sendResponse(res, 200, "Payout request created successfully", payout);
});

export const getPayoutById = catchAsync(async (req, res) => {
  const payoutId = objectIdSchema.parse(req.params.id);

  const payout = await PayoutModel.findById(payoutId)
    .populate({ path: "user", select: "firstName lastName img_url email phoneNo" })
    .populate({ path: "payoutMethodId", select: "type label detail sub metadata isDefault" })
    .populate({ path: "approvedBy", select: "firstName lastName img_url email" })
    .populate({ path: "processedBy", select: "firstName lastName img_url email" })
    .lean();

  if (!payout) throw new AppError("No document found with that ID", 404);

  let payoutMethodDetails =
    payout?.payoutMethodSnapshot ||
    (payout?.payoutMethodId
      ? {
          type: payout.payoutMethodId.type,
          label: payout.payoutMethodId.label,
          detail: payout.payoutMethodId.detail,
          sub: payout.payoutMethodId.sub,
          metadata: payout.payoutMethodId.metadata,
          isDefault: payout.payoutMethodId.isDefault,
        }
      : null);

  if (!payoutMethodDetails && payout?.user?._id && payout?.payoutMethod) {
    const fallbackMethod = await PayoutMethodModel.findOne({
      user: payout.user._id,
      type: String(payout.payoutMethod).trim().toUpperCase(),
    })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();

    if (fallbackMethod) {
      payoutMethodDetails = {
        type: fallbackMethod.type,
        label: fallbackMethod.label,
        detail: fallbackMethod.detail,
        sub: fallbackMethod.sub,
        metadata: fallbackMethod.metadata,
        isDefault: fallbackMethod.isDefault,
      };
    }
  }

  sendResponse(res, 200, "Document retrieved successfully", {
    ...payout,
    payoutMethodDetails,
  });
});

export const getPayoutMethods = catchAsync(async (req, res) => {
  const methods = await PayoutMethodModel.find({ user: req.user._id }).sort({ isDefault: -1, createdAt: -1 }).lean();
  sendResponse(res, 200, "Payout methods fetched successfully", methods);
});

export const createPayoutMethod = catchAsync(async (req, res) => {
  const payload = createPayoutMethodSchema.parse(req.body);
  const userId = String(req.user._id);
  const shouldSetDefault =
    payload.isDefault ??
    !(await PayoutMethodModel.exists({
      user: userId,
    }));

  if (shouldSetDefault) {
    await PayoutMethodModel.updateMany({ user: userId, isDefault: true }, { $set: { isDefault: false } });
  }

  const payoutMethod = await PayoutMethodModel.create({
    user: userId,
    ...payload,
    type: String(payload.type).trim().toUpperCase(),
    isDefault: shouldSetDefault,
  });

  sendResponse(res, 200, "Payout method created successfully", payoutMethod);
});

export const setDefaultPayoutMethod = catchAsync(async (req, res) => {
  const id = objectIdSchema.parse(req.params.id);
  const userId = String(req.user._id);

  const payoutMethod = await PayoutMethodModel.findOne({ _id: id, user: userId });
  if (!payoutMethod) throw new AppError("Payout method not found", 404);

  await PayoutMethodModel.updateMany({ user: userId, isDefault: true }, { $set: { isDefault: false } });
  payoutMethod.isDefault = true;
  await payoutMethod.save();

  sendResponse(res, 200, "Default payout method updated successfully", payoutMethod);
});

export const deletePayoutMethod = catchAsync(async (req, res) => {
  const id = objectIdSchema.parse(req.params.id);
  const userId = String(req.user._id);

  const deletedMethod = await PayoutMethodModel.findOneAndDelete({ _id: id, user: userId }).lean();
  if (!deletedMethod) throw new AppError("Payout method not found", 404);

  if (deletedMethod.isDefault) {
    const nextMethod = await PayoutMethodModel.findOne({ user: userId }).sort({ createdAt: -1 });
    if (nextMethod) {
      nextMethod.isDefault = true;
      await nextMethod.save();
    }
  }

  sendResponse(res, 200, "Payout method deleted successfully", deletedMethod);
});

export const rejectPayoutRequest = catchAsync(async (req, res) => {
  const payoutId = objectIdSchema.parse(req.params.id);

  const payout = await PayoutModel.findOneAndUpdate(
    { _id: payoutId, status: PAYOUT_STATUSES.PENDING },
    {
      $set: {
        status: PAYOUT_STATUSES.REJECTED,
        notes: "Rejected By Admin",
        approvedBy: req.user._id,
        approvedAt: new Date(),
        processedBy: req.user._id,
        processedAt: new Date(),
      },
    },
    {
      new: true,
    }
  ).lean();
  if (!payout) throw new AppError("Payment request not found or already processed", 404);

  silent(notifyUser(payout.user, { key: "PAYOUT_REJECTED", data: { link: "/payments", payoutId: payout.payoutCode || payout._id } }));

  sendResponse(res, 200, "Payout request reject successfully", payout);
});

export const acceptPayoutRequest = catchAsync(async (req, res) => {
  const payoutId = objectIdSchema.parse(req.params.id);

  const payout = await PayoutModel.findOne({
    _id: payoutId,
    status: PAYOUT_STATUSES.PENDING,
  });

  if (!payout) throw new AppError("Payout request not found or already processed.", 404);

  const { wallet, transaction } = await processBalanceOperation({
    userId: payout.user,
    amount: payout.amount,
    type: "DEBIT",
    source: "PAYOUT",
    payoutId: payout._id,
    description: `Payout accepted for request #${payout.payoutCode || payout._id}`,
    paymentMethod: payout.payoutMethod,
  });

  payout.status = PAYOUT_STATUSES.COMPLETED;
  payout.approvedBy = req.user._id;
  payout.approvedAt = new Date();
  payout.processedBy = req.user._id;
  payout.processedAt = new Date();
  await payout.save();

  silent(notifyUser(payout.user, { key: "PAYOUT_ACCEPTED", data: { link: "/payments", payoutId: payout.payoutCode || payout._id } }));

  sendResponse(res, 200, "Payout request accepted and processed successfully", payout);
});
