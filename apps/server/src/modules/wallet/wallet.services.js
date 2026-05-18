import { WalletModel, TransactionModel } from "../../models/index.js";
import AppError from "../../response/AppError.js";

/**
 * Updates wallet balance safely WITHOUT using MongoDB Transactions (Replica Set).
 * Uses the "Pending -> Atomic Update -> Success" pattern.
 * * @param {Object} params
 * @param {string} params.userId - The User ID
 * @param {number} params.amount - The absolute amount
 * @param {'CREDIT'|'DEBIT'} params.type - CREDIT (add) or DEBIT (subtract)
 * @param {'BOOKING'|'PAYOUT'} params.source - The reason
 * @param {string} [params.bookingId] - Optional Booking ID
 * @param {string} [params.payoutId] - Optional Payout ID
 * @param {string} [params.description] - Description
 * @param {'BANK_TRANSFER'|'PAYPAL'} [params.paymentMethod]
 */
export async function processBalanceOperation({ userId, amount, type, source, bookingId = null, payoutId = null, description = "", paymentMethod }) {
  const isCredit = type === "CREDIT";
  const balanceChange = isCredit ? amount : -amount;

  const transaction = await TransactionModel.create({
    user: userId,
    amount,
    type,
    source,
    status: "PENDING",
    description: description || "Processing...",
    booking: bookingId,
    payout: payoutId,
    paymentMethod,
    createdAt: new Date(),
  });

  try {
    const walletQuery = { _id: userId };

    if (!isCredit) {
      walletQuery.balance = { $gte: amount };
    }

    const walletUpdate = {
      $inc: {
        balance: balanceChange,
        totalEarnings: isCredit && source === "BOOKING" ? amount : 0,
        totalWithdrawal: !isCredit && source === "PAYOUT" ? amount : 0,
      },
    };

    const updatedWallet = await WalletModel.findOneAndUpdate(walletQuery, walletUpdate, {
      new: true,
      upsert: isCredit,
    }).lean();

    if (!updatedWallet) {
      transaction.status = "FAILED";
      transaction.description = `FAILED - Insufficient Funds or Wallet Missing`;
      await transaction.save();

      throw new Error("Failed: Insufficient funds");
    }

    transaction.status = "SUCCESS";
    await transaction.save();

    return { wallet: updatedWallet, transaction };
  } catch (error) {
    if (transaction && transaction.status === "PENDING") {
      transaction.status = "FAILED";
      const failureReason = `System Error: ${error.message}`;
      transaction.description = `FAILED - ${failureReason}`;
      await transaction.save().catch(() => {});
    }
    throw new AppError(error.message, 500);
  }
}
