import { toast } from "../components/Toast";

interface CallApiOptions {
  success?: string;
  error?: string;
  serverSuccess?: boolean;
  serverError?: boolean;
}

function resolveServerErrorMessage(err: any) {
  const fallback = err?.data?.message || "Request failed";
  const validationErrors = err?.data?.errors;

  if (!Array.isArray(validationErrors) || validationErrors.length === 0) return fallback;

  const first = validationErrors[0];
  if (!first) return fallback;

  if (first?.field && first?.message) return `${first.field}: ${first.message}`;
  return first?.message || fallback;
}

export async function callApi(fn: any, payload: any, options?: CallApiOptions, customCallback?: (data: any) => void, finallyBlockCallback?: () => void) {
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

  if (message) toast[status](message);

  return data;
}
