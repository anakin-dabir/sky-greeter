export const getAllowedOrigins = () => {
  switch (process.env.NODE_ENVIRONMENT) {
    case "staging":
      return ["https://staging.worldwidegreeter.com", "https://admin-staging.worldwidegreeter.com", "https://concierge-staging.worldwidegreeter.com"];

    case "production":
      return ["https://www.worldwidegreeter.com", "https://worldwidegreeter.com", "https://admin.worldwidegreeter.com", "https://concierge.worldwidegreeter.com"];

    default:
      return "*";
  }
};

export const getAllowedOAuthOrigins = () => {
  switch (process.env.NODE_ENVIRONMENT) {
    case "staging":
      return ["https://staging.worldwidegreeter.com", "https://admin-staging.worldwidegreeter.com", "https://concierge-staging.worldwidegreeter.com"];

    case "production":
      return ["https://worldwidegreeter.com", "https://www.worldwidegreeter.com", "https://admin.worldwidegreeter.com", "https://concierge.worldwidegreeter.com"];

    default:
      return ["http://localhost:5173", "http://localhost:5174", "http://localhost:5175"];
  }
};
