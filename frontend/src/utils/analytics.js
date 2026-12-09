import * as XLSX from "xlsx";

const INTERNAL_ID_KEY = "_rowId";

export function attachRowIds(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map((row, index) => ({
    ...row,
    [INTERNAL_ID_KEY]: row?.[INTERNAL_ID_KEY] ?? `row-${Date.now()}-${index}`,
  }));
}

export function stripRowIds(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.map((row) => {
    const copy = { ...row };
    delete copy[INTERNAL_ID_KEY];
    return copy;
  });
}

export async function parseFileClientSide(file) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array", cellDates: true });
  const sheetNames = workbook.SheetNames || [];

  if (sheetNames.length === 0) {
    return { data: [], sheets: [], sheetsData: {} };
  }

  const sheetsData = {};
  sheetNames.forEach((name) => {
    const ws = workbook.Sheets[name];
    const json = XLSX.utils.sheet_to_json(ws, { defval: null, raw: false });
    sheetsData[name] = attachRowIds(json);
  });

  const firstSheet = sheetNames[0];
  return {
    data: sheetsData[firstSheet] || [],
    sheets: sheetNames,
    sheetsData,
  };
}

export function getChartType(xKey, tableData) {
  if (!xKey || !Array.isArray(tableData) || tableData.length === 0) {
    return "bar";
  }

  const normalizedKey = String(xKey).toLowerCase();
  if (
    normalizedKey.includes("date") ||
    normalizedKey.includes("month") ||
    normalizedKey.includes("year") ||
    normalizedKey.includes("week") ||
    normalizedKey.includes("quarter")
  ) {
    return "line";
  }

  const uniqueGroups = new Set(tableData.map((r) => r?.[xKey]));
  return uniqueGroups.size <= 5 ? "pie" : "bar";
}

export function getColumnsInfo(tableData) {
  const allColumns =
    Array.isArray(tableData) && tableData.length > 0
      ? Object.keys(tableData[0] || {}).filter((k) => k !== INTERNAL_ID_KEY)
      : [];

  const numericColumns = [];
  const categoricalColumns = [];

  allColumns.forEach((column) => {
    const values = tableData.map((row) => row?.[column]);
    const validValues = values.filter(
      (value) => value !== null && value !== undefined && value !== ""
    );

    const numericCount = validValues.filter((value) => {
      const parsed = Number(value);
      return (
        value !== true &&
        value !== false &&
        value !== "" &&
        Number.isFinite(parsed)
      );
    }).length;

    if (validValues.length > 0 && numericCount / validValues.length >= 0.8) {
      numericColumns.push(column);
    } else {
      categoricalColumns.push(column);
    }
  });

  return {
    allColumns,
    numericColumns,
    categoricalColumns,
  };
}

export function getNumericValues(tableData, yKey) {
  if (!Array.isArray(tableData) || tableData.length === 0 || !yKey) {
    return [];
  }

  return tableData.map((item) => {
    const value = Number(item?.[yKey]);
    return Number.isFinite(value) ? value : 0;
  });
}

export function getTotalValue(values) {
  if (!Array.isArray(values) || values.length === 0) return 0;
  return values.reduce((acc, curr) => acc + curr, 0);
}

export function getAverageValue(values) {
  if (!Array.isArray(values) || values.length === 0) return 0;
  return Number(
    (values.reduce((a, b) => a + b, 0) / values.length).toFixed(2)
  );
}

export function getMaxValue(values) {
  if (!Array.isArray(values) || values.length === 0) return 0;
  return Math.max(...values);
}

export function aggregateChartData(tableData, xKey, yKey, aggregation = "sum") {
  if (!Array.isArray(tableData) || tableData.length === 0 || !xKey || !yKey) {
    return [];
  }

  const groups = new Map();

  tableData.forEach((row) => {
    const rawGroup = row?.[xKey];
    const label =
      rawGroup === null || rawGroup === undefined || rawGroup === ""
        ? "Unknown"
        : String(rawGroup);
    const val = Number(row?.[yKey]);
    const numVal = Number.isFinite(val) ? val : 0;

    if (!groups.has(label)) {
      groups.set(label, { sum: 0, count: 0, max: -Infinity, min: Infinity });
    }
    const entry = groups.get(label);
    entry.sum += numVal;
    entry.count += 1;
    entry.max = Math.max(entry.max, numVal);
    entry.min = Math.min(entry.min, numVal);
  });

  return Array.from(groups.entries()).map(([label, stats]) => {
    let aggregated = stats.sum;
    if (aggregation === "avg") {
      aggregated = Number((stats.sum / stats.count).toFixed(2));
    } else if (aggregation === "count") {
      aggregated = stats.count;
    } else if (aggregation === "max") {
      aggregated = stats.max === -Infinity ? 0 : stats.max;
    } else if (aggregation === "min") {
      aggregated = stats.min === Infinity ? 0 : stats.min;
    }

    return {
      [xKey]: label,
      [yKey]: aggregated,
      _count: stats.count,
    };
  });
}

export function computeTrendline(chartData, yKey) {
  if (!Array.isArray(chartData) || chartData.length < 2 || !yKey) {
    return chartData;
  }

  const n = chartData.length;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;

  chartData.forEach((point, i) => {
    const y = Number(point[yKey]) || 0;
    sumX += i;
    sumY += y;
    sumXY += i * y;
    sumXX += i * i;
  });

  const denom = n * sumXX - sumX * sumX;
  const slope = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
  const intercept = (sumY - slope * sumX) / n;

  return chartData.map((point, i) => ({
    ...point,
    _trend: Number((slope * i + intercept).toFixed(2)),
  }));
}

export function getPivotSummary(tableData, groupBy, numericKeys) {
  if (
    !Array.isArray(tableData) ||
    tableData.length === 0 ||
    !groupBy ||
    !Array.isArray(numericKeys) ||
    numericKeys.length === 0
  ) {
    return [];
  }

  const groupMap = {};

  tableData.forEach((row) => {
    const groupValue = row?.[groupBy] ?? "Unknown";

    if (!groupMap[groupValue]) {
      groupMap[groupValue] = { count: 0, totals: {} };
    }

    groupMap[groupValue].count += 1;

    numericKeys.forEach((numericKey) => {
      const parsed = Number(row?.[numericKey]);
      const value = Number.isFinite(parsed) ? parsed : 0;
      groupMap[groupValue].totals[numericKey] =
        (groupMap[groupValue].totals[numericKey] || 0) + value;
    });
  });

  return Object.entries(groupMap)
    .map(([group, data]) => ({
      group,
      count: data.count,
      totals: numericKeys.reduce(
        (acc, key) => ({ ...acc, [key]: data.totals[key] ?? 0 }),
        {}
      ),
      averages: numericKeys.reduce(
        (acc, key) => ({
          ...acc,
          [key]:
            data.count > 0
              ? Number(((data.totals[key] ?? 0) / data.count).toFixed(2))
              : 0,
        }),
        {}
      ),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
}

export function analyzeDataHealth(tableData) {
  if (!Array.isArray(tableData) || tableData.length === 0) {
    return {
      score: 100,
      missingCells: 0,
      duplicateRows: 0,
      outlierCount: 0,
      outlierDetails: [],
      totalCells: 0,
    };
  }

  const { allColumns, numericColumns } = getColumnsInfo(tableData);
  const totalCells = tableData.length * allColumns.length;
  let missingCells = 0;

  const seenRows = new Set();
  let duplicateRows = 0;

  tableData.forEach((row) => {
    const signature = allColumns.map((col) => {
      const val = row?.[col];
      if (val === null || val === undefined || String(val).trim() === "") {
        missingCells += 1;
        return "";
      }
      return String(val).trim();
    }).join("||");

    if (seenRows.has(signature)) {
      duplicateRows += 1;
    } else {
      seenRows.add(signature);
    }
  });

  let outlierCount = 0;
  const outlierDetails = [];

  numericColumns.forEach((col) => {
    const vals = tableData
      .map((r) => Number(r?.[col]))
      .filter((v) => Number.isFinite(v))
      .sort((a, b) => a - b);

    if (vals.length < 4) return;
    const q1 = vals[Math.floor(vals.length * 0.25)];
    const q3 = vals[Math.floor(vals.length * 0.75)];
    const iqr = q3 - q1;
    if (iqr === 0) return;

    const lower = q1 - 1.5 * iqr;
    const upper = q3 + 1.5 * iqr;
    const colOutliers = vals.filter((v) => v < lower || v > upper);
    if (colOutliers.length > 0) {
      outlierCount += colOutliers.length;
      outlierDetails.push({
        column: col,
        count: colOutliers.length,
        bounds: [Number(lower.toFixed(2)), Number(upper.toFixed(2))],
      });
    }
  });

  const missingPenalty =
    totalCells > 0 ? Math.min(40, (missingCells / totalCells) * 100) : 0;
  const dupPenalty = Math.min(30, (duplicateRows / tableData.length) * 100);
  const outlierPenalty = Math.min(20, outlierCount * 2);
  const score = Math.max(
    0,
    Math.round(100 - missingPenalty - dupPenalty - outlierPenalty)
  );

  return {
    score,
    missingCells,
    duplicateRows,
    outlierCount,
    outlierDetails,
    totalCells,
  };
}

export function cleanMissingValues(tableData, numericColumns) {
  const numSet = new Set(numericColumns);
  return tableData.map((row) => {
    const updated = { ...row };
    Object.keys(updated).forEach((key) => {
      if (key === INTERNAL_ID_KEY) return;
      const val = updated[key];
      if (val === null || val === undefined || String(val).trim() === "") {
        updated[key] = numSet.has(key) ? 0 : "Unknown";
      }
    });
    return updated;
  });
}

export function removeDuplicateRows(tableData) {
  const { allColumns } = getColumnsInfo(tableData);
  const seen = new Set();
  return tableData.filter((row) => {
    const sig = allColumns
      .map((c) => String(row?.[c] ?? "").trim())
      .join("||");
    if (seen.has(sig)) return false;
    seen.add(sig);
    return true;
  });
}

export function generateInsights(
  data,
  xKey,
  numericMetrics,
  health = null
) {
  if (
    !Array.isArray(data) ||
    data.length === 0 ||
    !Array.isArray(numericMetrics) ||
    numericMetrics.length === 0
  ) {
    return [];
  }

  const insights = [];
  const primary = numericMetrics[0];
  const yKey = primary.yKey;

  const aggregated = aggregateChartData(data, xKey, yKey, "sum").sort(
    (a, b) => b[yKey] - a[yKey]
  );

  insights.push(
    `Across ${data.length} records, ${yKey} totals ${Number(
      primary.total
    ).toLocaleString()} with an average of ${Number(primary.average).toFixed(
      2
    )} per record.`
  );

  if (aggregated.length > 0) {
    const top = aggregated[0];
    const share =
      primary.total > 0
        ? ((top[yKey] / primary.total) * 100).toFixed(1)
        : "0";
    insights.push(
      `'${top[xKey]}' leads ${yKey} at ${Number(
        top[yKey]
      ).toLocaleString()} (${share}% of total).`
    );
  }

  if (aggregated.length > 1) {
    const bottom = aggregated[aggregated.length - 1];
    insights.push(
      `'${bottom[xKey]}' has the lowest ${yKey} contribution at ${Number(
        bottom[yKey]
      ).toLocaleString()}, representing a key optimization opportunity.`
    );
  }

  if (primary.max > Number(primary.average) * 1.8) {
    insights.push(
      `High variance detected: peak ${yKey} (${Number(
        primary.max
      ).toLocaleString()}) is ${(
        primary.max / Math.max(1, Number(primary.average))
      ).toFixed(1)}x the dataset average.`
    );
  } else {
    insights.push(
      `Distribution across ${yKey} is relatively balanced without extreme skew.`
    );
  }

  if (numericMetrics.length > 1) {
    const secondary = numericMetrics[1];
    insights.push(
      `Secondary metric ${secondary.yKey} totals ${Number(
        secondary.total
      ).toLocaleString()} (avg ${Number(secondary.average).toFixed(2)}).`
    );
  }

  if (health) {
    if (health.missingCells > 0 || health.duplicateRows > 0) {
      insights.push(
        `Data Health is ${health.score}/100: detected ${health.missingCells} missing cells and ${health.duplicateRows} duplicate rows.`
      );
    } else if (health.outlierCount > 0) {
      insights.push(
        `Data Health is ${health.score}/100 with ${health.outlierCount} statistical outlier(s) flagged for review.`
      );
    }
  }

  return insights;
}

export function buildDatasetSummary(tableData, numericMetrics, xKey) {
  const { allColumns } = getColumnsInfo(tableData);
  const topCategories = {};

  numericMetrics.forEach((m) => {
    const agg = aggregateChartData(tableData, xKey, m.yKey, "sum").sort(
      (a, b) => b[m.yKey] - a[m.yKey]
    );
    if (agg.length > 0) {
      topCategories[m.yKey] = {
        topGroup: agg[0][xKey],
        topTotal: agg[0][m.yKey],
        bottomGroup: agg[agg.length - 1][xKey],
        bottomTotal: agg[agg.length - 1][m.yKey],
      };
    }
  });

  return {
    rowCount: tableData.length,
    columns: allColumns,
    groupBy: xKey,
    metrics: numericMetrics,
    topCategories,
  };
}

export function answerQuestionLocally(question, summary) {
  const q = String(question || "").toLowerCase();
  const { rowCount = 0, columns = [], metrics = [], topCategories = {} } =
    summary || {};

  if (!metrics.length) {
    return `Your dataset has ${rowCount} rows and columns (${columns.join(
      ", "
    )}), with no numeric columns detected.`;
  }

  const matched =
    metrics.find((m) => q.includes(String(m.yKey).toLowerCase())) || metrics[0];
  const name = matched.yKey;
  const info = topCategories[name];

  if (/(top|best|highest|max|most|lead|peak)/.test(q) && info) {
    return `For ${name}, '${info.topGroup}' is the top performer with a total of ${Number(
      info.topTotal
    ).toLocaleString()} (single-row peak: ${Number(
      matched.max
    ).toLocaleString()}).`;
  }

  if (/(low|worst|lowest|min|bottom|weak)/.test(q) && info) {
    return `For ${name}, '${info.bottomGroup}' has the lowest total at ${Number(
      info.bottomTotal
    ).toLocaleString()}.`;
  }

  if (/(avg|average|mean)/.test(q)) {
    return `${name} averages ${Number(matched.average).toFixed(
      2
    )} per row across ${rowCount} records (total: ${Number(
      matched.total
    ).toLocaleString()}).`;
  }

  if (/(row|col|size|how many|count)/.test(q)) {
    return `The current view contains ${rowCount} rows across ${columns.length} columns: ${columns.join(
      ", "
    )}.`;
  }

  return `${name} totals ${Number(
    matched.total
  ).toLocaleString()} across ${rowCount} rows (avg: ${Number(
    matched.average
  ).toFixed(2)}, peak: ${Number(matched.max).toLocaleString()}).`;
}

export const SAMPLE_DATASETS = [
  {
    id: "ecommerce",
    label: "E-Commerce Sales",
    fileName: "ecommerce_sales_sample.xlsx",
    data: [
      { Month: "Jan", Region: "North America", Revenue: 42500, Orders: 310, Profit: 12400 },
      { Month: "Feb", Region: "Europe", Revenue: 38200, Orders: 275, Profit: 10800 },
      { Month: "Mar", Region: "Asia Pacific", Revenue: 51900, Orders: 410, Profit: 16200 },
      { Month: "Apr", Region: "North America", Revenue: 48700, Orders: 355, Profit: 14900 },
      { Month: "May", Region: "Europe", Revenue: 44100, Orders: 320, Profit: 13100 },
      { Month: "Jun", Region: "Asia Pacific", Revenue: 59800, Orders: 465, Profit: 19400 },
      { Month: "Jul", Region: "LATAM", Revenue: 29400, Orders: 210, Profit: 8200 },
      { Month: "Aug", Region: "North America", Revenue: 63200, Orders: 490, Profit: 21000 },
    ],
  },
  {
    id: "saas",
    label: "SaaS Metrics",
    fileName: "saas_mrr_sample.xlsx",
    data: [
      { Quarter: "Q1 2025", Plan: "Enterprise", MRR: 84000, Customers: 42, ChurnRate: 1.4 },
      { Quarter: "Q1 2025", Plan: "Pro", MRR: 46500, Customers: 310, ChurnRate: 3.1 },
      { Quarter: "Q2 2025", Plan: "Enterprise", MRR: 96000, Customers: 48, ChurnRate: 1.2 },
      { Quarter: "Q2 2025", Plan: "Pro", MRR: 52800, Customers: 352, ChurnRate: 2.8 },
      { Quarter: "Q3 2025", Plan: "Enterprise", MRR: 112000, Customers: 56, ChurnRate: 1.1 },
      { Quarter: "Q3 2025", Plan: "Pro", MRR: 58900, Customers: 392, ChurnRate: 2.5 },
    ],
  },
  {
    id: "marketing",
    label: "Marketing ROI",
    fileName: "marketing_campaigns_sample.xlsx",
    data: [
      { Channel: "Organic Search", Spend: 4200, Conversions: 380, Revenue: 28500 },
      { Channel: "Paid Search", Spend: 11500, Conversions: 410, Revenue: 34200 },
      { Channel: "Social Ads", Spend: 8900, Conversions: 265, Revenue: 19800 },
      { Channel: "Email", Spend: 1800, Conversions: 290, Revenue: 22400 },
      { Channel: "Referral", Spend: 2500, Conversions: 195, Revenue: 16900 },
    ],
  },
];
