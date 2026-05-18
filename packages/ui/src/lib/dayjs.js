import { useCallback } from "react";
import { useSelector } from "react-redux";
import dayjs, { Dayjs } from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import relativeTime from "dayjs/plugin/relativeTime";
import isBetween from "dayjs/plugin/isBetween";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { DATE_FORMATS } from "../../../config";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);
dayjs.extend(isBetween);
dayjs.extend(customParseFormat);

/** Map display names from Settings to IANA timezone IDs */
const TIMEZONE_MAP = {
  "Eastern Standard Time": "America/New_York",
  "Pacific Standard Time": "America/Los_Angeles",
  "Central Standard Time": "America/Chicago",
  "Eastern Time Zone (EST)": "America/New_York",
  "Pacific Time Zone (PST)": "America/Los_Angeles",
  "Central Time Zone (CST)": "America/Chicago",
  "Eastern Time (ET)": "America/New_York",
  "Central Time (CT)": "America/Chicago",
  "Mountain Time (MT)": "America/Denver",
  "Pacific Time (PT)": "America/Los_Angeles",
};

function isValidTimezone(value) {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

function toIanaTimezone(value) {
  if (!value) return null;
  return TIMEZONE_MAP[value] || (isValidTimezone(value) ? value : null);
}

export function useDayjs() {
  const userTimezone = useSelector(state => state.auth?.user?.userPreferences?.timezone) || null;
  const ianaTz = toIanaTimezone(userTimezone) || userTimezone;
  const effectiveTZ = ianaTz || dayjs.tz.guess();
  const dayjstz = useCallback(dateInput => dayjs.utc(dateInput).tz(effectiveTZ), [effectiveTZ]);

  const format = useCallback((dateInput, fmt = "DD MMM YYYY, hh:mm A") => dayjstz(dateInput).format(fmt), [dayjstz]);

  const smartFormat = useCallback(
    (dateInput, format) => {
      if (!dateInput) return "";

      const d = dayjstz(dateInput);
      const now = dayjstz();

      const diffMinutes = now.diff(d, "minute");
      const diffHours = now.diff(d, "hour");
      const diffDays = now.diff(d, "day");

      if (diffMinutes < 1) return "Just now";
      if (diffMinutes < 60) return d.fromNow();
      if (diffHours < 24) return d.fromNow();
      if (diffDays < 7) return d.fromNow();

      return d.format(format || DATE_FORMATS.DATE_TIME);
    },
    [dayjstz]
  );

  const isSameDay = (d1, d2) => {
    return dayjs(d1).isSame(dayjs(d2), "day");
  };

  return {
    tz: effectiveTZ,
    dayjstz,
    format,
    smartFormat,
    isSameDay,
  };
}

export { Dayjs, isBetween };
export default dayjs;
