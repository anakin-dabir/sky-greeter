import dayjs from "../lib/dayjs";

export function checkTokenExpiry(exp, thresholdSeconds = 300) {
  if (!exp) return true;
  const now = dayjs();
  const expiry = dayjs.unix(exp);
  const secondsLeft = expiry.diff(now, "second");

  return secondsLeft <= thresholdSeconds;
}
