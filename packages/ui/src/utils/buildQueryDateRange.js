import dayjs from "../lib/dayjs";

export function buildQueryDateRange(date) {
  return {
    gte: dayjs(date.start).startOf("day").toISOString(),
    lte: dayjs(date.end).endOf("day").toISOString(),
  };
}
