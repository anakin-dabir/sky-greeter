export const stripeConfig = {
  secretKey: process.env.STRIPE_SECRET_KEY,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  apiBase: "https://api.stripe.com/v1",
};

export const getStripeHeaders = () => ({
  Authorization: `Bearer ${stripeConfig.secretKey}`,
  "Content-Type": "application/x-www-form-urlencoded",
});
