import dayjs from "dayjs";

export function generateId() {
  return new Date().getTime().toString(36) + Math.random().toString(36).slice(2);
}

export function getTimestamp() {
  return dayjs().format("YYYY-MM-DDTHH:mm:ss.SSSZ");
}

export const getTimeStamp = seconds => (seconds ? dayjs().add(seconds, "second") : dayjs(undefined));
