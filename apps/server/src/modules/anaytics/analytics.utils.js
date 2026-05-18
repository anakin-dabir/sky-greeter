import dayjs from "dayjs";
import { PERIODS } from "@worldwidegreeter/config";

export const generateBucketOps = ({ key, type, incData, setOnInsertData = {} }) => {
  const periods = [dayjs().format("YYYY-MM"), PERIODS.TOTAL];

  return periods.map(period => ({
    updateOne: {
      filter: { key: String(key), type, period },
      update: {
        $inc: incData,
        $setOnInsert: setOnInsertData,
      },
      upsert: true,
    },
  }));
};

/**
 * Calculates percentage change between two numbers safely.
 * @param {number} current - The value for the current period
 * @param {number} previous - The value for the previous period
 * @returns {object} - { percent: number, direction: 'up'|'down'|'neutral' }
 */
export const calculateTrend = (current, previous) => {
  if (previous === 0) {
    const percent = current > 0 ? 100 : 0;
    return { percent, direction: "up" };
  }

  const diff = current - previous;
  const rawPercent = (diff / previous) * 100;

  return {
    percent: Math.abs(Number(rawPercent.toFixed(1))),
    direction: rawPercent >= 0 ? "up" : "down",
  };
};

export const createAnalyticsBuilder = (statsMap, currentPeriod, lastPeriod) => {
  const get = (period, field) => {
    return statsMap[period]?.[field] || 0;
  };

  const getAvg = (period, numField, denField) => {
    const num = get(period, numField);
    const den = get(period, denField);
    return den > 0 ? num / den : 0;
  };

  const buildCard = ({ total, current, last, label, showTrend = true, totalCount, descriptionField }) => {
    const card = { value: total, label };

    if (totalCount && descriptionField) {
      card.description = `Based on ${totalCount} ${descriptionField}`;
    }

    if (showTrend) {
      const { percent, direction } = calculateTrend(current, last);
      card.trend = {
        percentage: percent,
        direction,
        period: "vs last month",
      };
    }
    return card;
  };

  return {
    sumCard: (field, label, showTrend = true) => {
      return buildCard({
        total: get(PERIODS.TOTAL, field),
        current: get(currentPeriod, field),
        last: get(lastPeriod, field),
        label,
        showTrend,
      });
    },

    avgCard: (numField, denField, label, showTrend = true, decimalPlaces = 0, descriptionField) => {
      const total = getAvg(PERIODS.TOTAL, numField, denField);
      return buildCard({
        total: Number(total.toFixed(decimalPlaces)),
        current: getAvg(currentPeriod, numField, denField),
        last: getAvg(lastPeriod, numField, denField),
        label,
        showTrend,
        totalCount: get(PERIODS.TOTAL, denField),
        descriptionField,
      });
    },
  };
};

/**
 * Generates an array of 12 objects (Jan-Dec) for a specific year.
 * Merges DB data into this array so Recharts gets a full dataset (no gaps).
 *
 * @param {number} year - The year to generate data for (e.g. 2025)
 * @param {Array} dbDocs - The raw documents from MongoDB
 * @param {Array<string>} fieldsToExtract - Fields to grab (e.g. ['revenue', 'count'])
 * @param {Object} computedMetric - Optional computed metric configuration
 */

export const fillMonthlyData = (year, dbDocs, fieldsToExtract, computedMetric = null) => {
  const filledData = [];
  const dbMap = {};

  dbDocs.forEach(doc => {
    dbMap[doc.period] = doc.stats;
  });

  for (let month = 0; month < 12; month++) {
    const periodKey = dayjs().year(year).month(month).startOf("month").format("YYYY-MM");
    const monthName = dayjs().month(month).format("MMM");

    const monthStats = dbMap[periodKey] || {};

    const dataPoint = {
      month: monthName,
      period: periodKey,
    };

    // 1. Extract Raw Fields (e.g., users, spent, count)
    fieldsToExtract.forEach(field => {
      dataPoint[field] = monthStats[field] || 0;
    });

    // 2. Calculate Computed Metric (e.g., Avg Spent = spent / count)
    if (computedMetric) {
      const { outputField, numField, denField } = computedMetric;

      const numerator = dataPoint[numField] || 0;
      const denominator = dataPoint[denField] || 0;

      // Avoid division by zero
      const result = denominator > 0 ? numerator / denominator : 0;

      // Fix to 0 decimal places for cleanliness, or 2 if you need cents
      dataPoint[outputField] = Math.round(result);
    }

    filledData.push(dataPoint);
  }

  return filledData;
};
