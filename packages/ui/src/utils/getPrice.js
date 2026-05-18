const currencyMap = {
  USD: "$",
};

/**
 * @param {string} currency
 * @param {string} price
 * @returns {string}
 */
export function getPrice(currency = "USD", price) {
  return `${currencyMap?.[currency]} ${price}`;
}
