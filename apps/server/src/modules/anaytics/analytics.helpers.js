export const getAdminCards = ({ sumCard, avgCard }) => ({
  volume: sumCard("count", "Total Bookings", true),
  financial: sumCard("revenue", "Net Revenue", true),
  scale: sumCard("gmv", "Total Sales Volume", true),
  efficiency: avgCard("revenue", "count", "Avg. Commission", true, 0),
});

export const getUserCards = ({ sumCard, avgCard }, isUser) => {
  const moneyKey = isUser ? "spent" : "earnings";
  const moneyLabel = isUser ? "Total Spent" : "Total Earnings";
  const effLabel = isUser ? "Avg. Trip Cost" : "Avg. Earn / Job";

  const cards = {
    volume: sumCard("count", isUser ? "Total Trips" : "Completed Jobs", !isUser),
    financial: sumCard(moneyKey, moneyLabel, !isUser, 1),
    quality: avgCard("ratingSum", "ratingCount", "Average Rating", !isUser, 1, "Reviews"),
    efficiency: avgCard(moneyKey, "count", effLabel, !isUser, 0),
  };

  if (isUser) {
    cards.timeSaved = sumCard("timeSavedMinutes", "Time Saved", false);
  }

  return cards;
};
