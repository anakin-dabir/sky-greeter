import { UserModel } from "../models/index.js";
import { sendTemplateEmail } from "../mailer/index.js";
import { logger } from "../utils/index.js";
import { signJwtToken } from "../utils/index.js";
import { getAppBaseUrl } from "../config/index.js";

/**
 * Send account confirmation email to new users
 * @param {Object} params
 * @param {string} params.userId - User ID
 * @param {string} params.email - User email
 * @param {string} params.firstName - User first name
 * @param {string} params.lastName - User last name
 */
export async function sendAccountConfirmationEmail({ userId, email, firstName, lastName }) {
  try {
    // Generate confirmation token (valid for 24 hours)
    const confirmationToken = signJwtToken(
      { userId, email, type: "email-confirmation" },
      { expiresIn: "24h" }
    );

    const confirmationLink = `${getAppBaseUrl()}/auth/confirm-email?token=${confirmationToken}`;

    await sendTemplateEmail({
      to: email,
      subject: "Confirm your Worldwide Greeter account",
      templateName: "confirm-account",
      templateData: {
        firstName: firstName || "there",
        link: confirmationLink,
      },
    });

    logger.log(`[ACCOUNT_CONFIRMATION] ✅ Sent confirmation email to ${email}`);
    return { success: true };
  } catch (error) {
    logger.error(`[ACCOUNT_CONFIRMATION] ❌ Error sending confirmation to ${email}:`, error);
    throw error;
  }
}

/**
 * Verify email confirmation token and mark account as confirmed
 * @param {string} token - Confirmation token
 */
export async function confirmAccountEmail(token) {
  try {
    const { verifyJwtToken } = await import("../utils/index.js");
    const decoded = verifyJwtToken(token);

    if (!decoded || decoded.type !== "email-confirmation") {
      throw new Error("Invalid confirmation token");
    }

    const user = await UserModel.findById(decoded.userId);
    if (!user) {
      throw new Error("User not found");
    }

    if (user.emailVerified) {
      return { success: true, message: "Email already confirmed" };
    }

    // Mark email as verified
    user.emailVerified = true;
    user.emailVerifiedAt = new Date();
    await user.save();

    logger.log(`[ACCOUNT_CONFIRMATION] ✅ Email confirmed for user ${user.email}`);
    return { success: true, message: "Email confirmed successfully", user };
  } catch (error) {
    logger.error("[ACCOUNT_CONFIRMATION] ❌ Error confirming email:", error);
    throw error;
  }
}

/**
 * Resend account confirmation email
 * @param {string} email - User email
 */
export async function resendAccountConfirmation(email) {
  try {
    const user = await UserModel.findOne({ email }).select("_id email firstName lastName emailVerified");
    
    if (!user) {
      throw new Error("User not found");
    }

    if (user.emailVerified) {
      throw new Error("Email already verified");
    }

    await sendAccountConfirmationEmail({
      userId: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
    });

    return { success: true };
  } catch (error) {
    logger.error(`[ACCOUNT_CONFIRMATION] ❌ Error resending confirmation to ${email}:`, error);
    throw error;
  }
}
