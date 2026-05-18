import { ServiceModel } from "../../models/index.js";

/**
 * Returns the price object for a given service and number of adults.
 *
 * @param {string} serviceType - The ID of the service (MongoDB ObjectId as string).
 * @param {number} [noOfAdults=1] - Number of adults to calculate price for.
 * @returns {Promise<{ basePrice: number; currency: string }>} - The price object.
 */
export async function getServicePrice(serviceType, noOfAdults = 1) {
  const service = await ServiceModel.findById(serviceType);
  const price = await service.getPrice(noOfAdults);

  return price;
}
