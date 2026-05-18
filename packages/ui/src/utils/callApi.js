import toast from "react-hot-toast";

const resolveServerErrorMessage = err => {
  const fallback = err?.data?.message || "Request failed";
  const validationErrors = err?.data?.errors;

  if (!Array.isArray(validationErrors) || !validationErrors.length) return fallback;

  const first = validationErrors[0];
  if (!first) return fallback;

  if (first?.field && first?.message) return `${first.field}: ${first.message}`;
  return first?.message || fallback;
};

/**
 * Wrapper for RTK mutation calls with success/error toast messages.
 *
 * @param {Function} fn - RTK's mutation trigger function to call the API.
 * @param {any} payload - Payload object to send in the API call.
 * @param {Object} [options] - Optional settings for toast messages.
 * @param {string} [options.serverError] - Toast message with error from server.
 * @param {string} [options.serverSuccess] - Toast message success message from server.
 * @param {string} [options.success] - Toast message shown when the request succeeds.
 * @param {string} [options.error] - Toast message shown when the request fails.
 * @param {(data: any) => void} [customCallback] - Optional callback executed after success.
 * @param {(data: any) => void} [finallyBlockCallback] - Optional callback executed in try/catch's finally block.
 * @returns {Promise<any>} The API response data (or null on failure).
 */
export async function callApi(fn, payload, options, customCallback, finallyBlockCallback) {
  let data = null;
  let message = "",
    status = "success";
  try {
    const result = await fn(payload).unwrap();
    data = result?.data;
    customCallback?.(data);

    if (options?.serverSuccess) message = result?.message;
    else if (options?.success) message = options.success;
  } catch (err) {
    status = "error";
    if (options?.serverError) message = resolveServerErrorMessage(err);
    else if (options?.error) message = options.error;
  } finally {
    finallyBlockCallback?.();
  }

  if (message) toast?.[status](message);
  return data;
}

/**
 * Wrapper for RTK mutation calls with unified callback flow.
 *
 * @template T
 * @param {(payload: any) => Promise<any>} fn - RTK mutation trigger (e.g., requestCancellation)
 * @param {any} payload - Payload for the API call
 * @param {{ success?: string, error?: string }} [options] - Toast messages
 * @param {(data: T | null) => void} [callback] - Unified callback
 * @returns {Promise<T | null>} - Data from API or null on failure
 */
export async function callApiV2(fn, payload, options = {}, callback) {
  let data = null;

  try {
    const result = await fn(payload).unwrap();
    data = result?.data;

    if (options?.success) toast.success(options.success);
  } catch (err) {
    if (options?.error) toast.error(options.error);
  } finally {
    callback?.(data);
  }

  return data;
}
