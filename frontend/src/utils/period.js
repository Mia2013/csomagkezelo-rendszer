import dayjs from "./dayjs";
import { MONTHS, WEEKDAYS } from "../constants/constants";

const UNITS = { daily: "day", weekly: "week", monthly: "month", yearly: "year" };

export const getPeriodStart = (date, period) => {
  if (period === "weekly") {
    return dayjs(date).subtract((dayjs(date).day() + 6) % 7, "day").startOf("day");
  }
  return dayjs(date).startOf(UNITS[period]);
};

export const getNextPeriodStart = (start, period, step) => start.add(step, UNITS[period]);

export const getPeriodLabel = (start, period) => {
  if (period === "daily") {
    return `${start.format("YYYY. MM. DD.")} ${WEEKDAYS[start.day()]}`;
  }
  if (period === "weekly") {
    return `${start.format("YYYY. MM. DD.")} – ${start.add(6, "day").format("MM. DD.")}`;
  }
  if (period === "monthly") {
    return `${start.year()}. ${MONTHS[start.month()]}`;
  }
  return `${start.year()}`;
};

export const getPeriodQuery = (start, period) => ({
  from: start.format("YYYY-MM-DD"),
  to: getNextPeriodStart(start, period, 1).format("YYYY-MM-DD"),
});
