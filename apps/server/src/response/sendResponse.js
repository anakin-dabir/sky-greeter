/**
 * @param {Object} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Response message
 * @param {any} data - Response data (optional)
 */
const sendResponse = (res, statusCode, message, data = null) => {
  const response = { status: statusCode >= 200 && statusCode < 300 ? "success" : "error" };
  if (message) response.message = message;
  if (data) response.data = data;
  res.status(statusCode).json(response);
};

export default sendResponse;
