import dayjs from "../lib/dayjs";
import { DATE_FORMATS } from "../../../config";

export const DEFAULT_DATE_RANGE = {
  start: dayjs().subtract(7, "day").format(DATE_FORMATS.GLOBAL),
  end: dayjs().format(DATE_FORMATS.GLOBAL),
};

export const LOADER_CONTAINER_HEIGHT_CLASSNAME = "h-[calc(100vh-315px)]";
