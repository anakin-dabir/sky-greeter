import { WalletModel, PayoutModel } from "../../models/index.js";
import { PAYOUT_STATUSES } from "@worldwidegreeter/config";
import { AppError, catchAsync, sendResponse } from "../../response/index.js";

export const getWallet = catchAsync(async (req, res) => {
  const userId = req.user._id;

  let [wallet, payoutAgg] = await Promise.all([
    WalletModel.findById(userId).lean(),
    PayoutModel.aggregate([
      { $match: { user: userId, status: PAYOUT_STATUSES.COMPLETED } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  if (!wallet) wallet = await WalletModel.create({ _id: userId });

  const totalWithdrawal = payoutAgg[0]?.total ?? 0;

  sendResponse(res, 200, "Wallet fetched successfully", {
    balance: wallet.balance,
    totalEarnings: wallet.totalEarnings,
    totalWithdrawal,
  });
});
