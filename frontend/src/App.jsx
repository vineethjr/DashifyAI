import { useEffect, useRef, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import { toPng } from "html-to-image";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { FiX, FiFilter } from "react-icons/fi";

import Header from "./components/Header";
import UploadSection from "./components/UploadSection";
import KPISection from "./components/KPISection";
import ChartSection from "./components/ChartSection";
import InsightsSection from "./components/InsightsSection";
import TableSection from "./components/TableSection";
import PivotSection from "./components/PivotSection";
import DataHealthSection from "./components/DataHealthSection";
import AskDataSection from "./components/AskDataSection";
import Toast from "./components/Toast";
import LoadingSkeleton from "./components/LoadingSkeleton";
import { ThemeProvider } from "./components/ThemeProvider";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import SectionTabs from "./components/SectionTabs";
import { Reveal } from "./components/MotionPrimitives";

import {
  attachRowIds,
  stripRowIds,
  parseFileClientSide,
  getChartType,
  getColumnsInfo,
  getNumericValues,
  getTotalValue,
  getAverageValue,
  getMaxValue,
  getPivotSummary,
  analyzeDataHealth,
  cleanMissingValues,
  removeDuplicateRows,
  generateInsights,
  buildDatasetSummary,
  SAMPLE_DATASETS,
} from "./utils/analytics";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://dashify-backend-eean.onrender.com";

function App() {
  const [file, setFile] = useState(null);
  const [datasetName, setDatasetName] = useState("");
  const [message, setMessage] = useState("");
  const [tableData, setTableData] = useState([]);
  const [sheetsData, setSheetsData] = useState({});
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState(null);
  const [sheets, setSheets] = useState([]);
  const [selectedSheet, setSelectedSheet] = useState("");
  const [chartConfigs, setChartConfigs] = useState({});
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "info",
  });

  const dashboardRef = useRef();

  const showToast = (msg, type = "info") => {
    setToast({ visible: true, message: msg, type });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3000);
  };

  const applyParsedDataset = (data, sheetNames, allSheets, name) => {
    const normalizedSheets = {};
    Object.entries(allSheets || {}).forEach(([k, rows]) => {
      normalizedSheets[k] = attachRowIds(rows);
    });

    const firstSheet = sheetNames?.[0] || "";
    const activeRows =
      normalizedSheets[firstSheet] || attachRowIds(data || []);

    setTableData(activeRows);
    setSheets(sheetNames || []);
    setSheetsData(normalizedSheets);
    setSelectedSheet(firstSheet);
    setDatasetName(name || "Dataset");
    setActiveFilter(null);
    setSearchTerm("");
    setChartConfigs({});
  };

  const handleChartTypeChange = (key, type) => {
    setChartConfigs((prev) => ({ ...prev, [key]: type }));
  };

  const handleSheetChange = (sheetName) => {
    setSelectedSheet(sheetName);
    if (sheetsData[sheetName]) {
      setTableData(sheetsData[sheetName]);
      setActiveFilter(null);
      setSearchTerm("");
      setChartConfigs({});
      showToast(`Switched to sheet '${sheetName}'`, "info");
    }
  };

  const handleCellChange = (rowIdOrIndex, column, value) => {
    const updatedData = tableData.map((row, idx) => {
      const match =
        row._rowId !== undefined
          ? row._rowId === rowIdOrIndex
          : idx === rowIdOrIndex;
      return match ? { ...row, [column]: value } : row;
    });
    setTableData(updatedData);
    if (selectedSheet) {
      setSheetsData((prev) => ({ ...prev, [selectedSheet]: updatedData }));
    }
  };

  const handleUpload = async () => {
    if (!file) {
      showToast("Please select a file", "error");
      return;
    }

    setLoading(true);
    setMessage("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        timeout: 8000,
      });
      const responseData = response.data || {};
      const normalizedData = Array.isArray(responseData.data)
        ? responseData.data
        : [];
      const sheetsList = Array.isArray(responseData.sheets)
        ? responseData.sheets
        : [];
      const returnedSheetsData = responseData.sheetsData || {
        [sheetsList[0] || "Sheet1"]: normalizedData,
      };

      applyParsedDataset(
        normalizedData,
        sheetsList,
        returnedSheetsData,
        file.name
      );
      showToast("Dashboard generated successfully", "success");
    } catch {
      // Seamless client-side fallback if backend is sleeping or unreachable
      try {
        const parsed = await parseFileClientSide(file);
        if (!parsed.data.length) {
          showToast("Uploaded file has no rows", "error");
          setTableData([]);
        } else {
          applyParsedDataset(
            parsed.data,
            parsed.sheets,
            parsed.sheetsData,
            file.name
          );
          showToast("Parsed locally & generated dashboard", "success");
        }
      } catch (localErr) {
        console.error(localErr);
        showToast("Upload failed", "error");
        setTableData([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = (sample) => {
    const rows = attachRowIds(sample.data);
    applyParsedDataset(rows, ["Sample"], { Sample: rows }, sample.fileName);
    setFile(null);
    showToast(`Loaded '${sample.label}' sample`, "success");
  };

  // FILTERED DATA (Search + Chart Cross-Filter)
  const filteredData = Array.isArray(tableData)
    ? tableData.filter((row) => {
        if (activeFilter) {
          const cellVal = String(row?.[activeFilter.column] ?? "Unknown");
          if (cellVal !== activeFilter.value) return false;
        }
        if (!searchTerm.trim()) return true;
        return Object.entries(row)
          .filter(([k]) => k !== "_rowId")
          .map(([, v]) => v)
          .join(" ")
          .toLowerCase()
          .includes(searchTerm.toLowerCase());
      })
    : [];

  const hasTableData = Array.isArray(filteredData) && filteredData.length > 0;
  const hasAnyRows = Array.isArray(tableData) && tableData.length > 0;

  const { allColumns, numericColumns, categoricalColumns } =
    getColumnsInfo(filteredData);

  const xKey = categoricalColumns?.[0] || allColumns?.[0] || "";
  const numericKeys = Array.isArray(numericColumns) ? numericColumns : [];

  const chartTypes = numericKeys.reduce(
    (acc, yKey) => ({ ...acc, [yKey]: getChartType(xKey, filteredData) }),
    {}
  );

  const numericMetrics = numericKeys.map((yKey) => {
    const numericValues = getNumericValues(filteredData, yKey);
    return {
      yKey,
      total: getTotalValue(numericValues),
      average: getAverageValue(numericValues),
      max: getMaxValue(numericValues),
    };
  });

  const pivotData = getPivotSummary(filteredData, xKey, numericKeys);
  const dataHealth = hasAnyRows ? analyzeDataHealth(tableData) : null;

  const insights =
    hasTableData && xKey && numericKeys.length > 0
      ? generateInsights(filteredData, xKey, numericMetrics, dataHealth)
      : [];

  const datasetSummary =
    hasTableData
      ? buildDatasetSummary(filteredData, numericMetrics, xKey)
      : null;

  const handleCategoryClick = (column, value) => {
    setActiveFilter((prev) =>
      prev && prev.column === column && prev.value === value
        ? null
        : { column, value }
    );
  };

  const handleFillMissing = () => {
    const { numericColumns: allNumCols } = getColumnsInfo(tableData);
    const cleaned = cleanMissingValues(tableData, allNumCols);
    setTableData(cleaned);
    showToast("Missing values filled", "success");
  };

  const handleRemoveDuplicates = () => {
    const deduped = removeDuplicateRows(tableData);
    const removed = tableData.length - deduped.length;
    setTableData(deduped);
    showToast(`Removed ${removed} duplicate row(s)`, "success");
  };

  const downloadPDF = async () => {
    document.body.classList.add("exporting");
    try {
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = 210;
      const margin = 14;
      const contentWidth = pageWidth - margin * 2;
      const pageBottom = 274;

      // Modern SaaS Color Palette (Zinc + Indigo)
      const obsidian = [9, 9, 11];
      const ink = [24, 24, 27];
      const muted = [113, 113, 122];
      const indigo = [79, 70, 229];
      const indigoSoft = [238, 242, 255];
      const surface = [248, 248, 250];
      const border = [228, 228, 231];
      const success = [22, 163, 74];
      const warn = [217, 119, 6];
      const danger = [220, 38, 38];

      const ensureSpace = (neededHeight, currentY) => {
        if (currentY + neededHeight > pageBottom) {
          pdf.addPage();
          return 20;
        }
        return currentY;
      };

      const drawSectionTitle = (title, subtitle, currentY) => {
        const yPos = ensureSpace(18, currentY);
        pdf.setFillColor(...indigo);
        pdf.roundedRect(margin, yPos, 2.2, 6, 1, 1, "F");
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(13);
        pdf.setTextColor(...ink);
        pdf.text(title, margin + 5, yPos + 4.8);
        if (subtitle) {
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(8.5);
          pdf.setTextColor(...muted);
          pdf.text(subtitle, margin + 5, yPos + 9.5);
          return yPos + 14;
        }
        return yPos + 10;
      };

      const generatedDate = new Date().toLocaleString();
      const uploadedFile = datasetName || file?.name || "Dataset";

      // 1. HEADER BANNER
      pdf.setFillColor(...obsidian);
      pdf.rect(0, 0, pageWidth, 38, "F");
      pdf.setFillColor(...indigo);
      pdf.rect(0, 0, pageWidth, 1.8, "F");

      // Vector brand mark in PDF header
      pdf.setFillColor(...indigo);
      pdf.roundedRect(margin, 9, 11, 11, 2.5, 2.5, "F");
      pdf.setFillColor(255, 255, 255);
      pdf.rect(margin + 2.2, 14.5, 1.6, 3.8, "F");
      pdf.rect(margin + 4.7, 12.8, 1.6, 5.5, "F");
      pdf.rect(margin + 7.2, 10.8, 1.6, 7.5, "F");

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(19);
      pdf.setTextColor(255, 255, 255);
      pdf.text("DashifyAI", margin + 14.5, 16.5);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8.5);
      pdf.setTextColor(161, 161, 170);
      pdf.text("EXECUTIVE ANALYTICS REPORT", margin + 14.5, 21.5);

      // Right-aligned metadata
      pdf.setFontSize(8);
      pdf.setTextColor(212, 212, 216);
      pdf.text(`Source: ${uploadedFile}`, pageWidth - margin, 13.5, { align: "right" });
      if (selectedSheet) {
        pdf.text(`Sheet: ${selectedSheet}`, pageWidth - margin, 18.5, { align: "right" });
      }
      pdf.setTextColor(161, 161, 170);
      pdf.text(`Generated: ${generatedDate}`, pageWidth - margin, 23.5, { align: "right" });

      // 2. SNAPSHOT SUMMARY STRIP (4 cards)
      let y = 45;
      const healthScore = dataHealth?.score ?? 100;
      const healthColor =
        healthScore >= 85 ? success : healthScore >= 60 ? warn : danger;
      const stripItems = [
        { label: "RECORDS", value: String(filteredData.length.toLocaleString()), color: ink },
        { label: "COLUMNS", value: String(allColumns.length), color: ink },
        { label: "NUMERIC KPIS", value: String(numericMetrics.length), color: indigo },
        { label: "DATA HEALTH", value: `${healthScore}/100`, color: healthColor },
      ];
      const cardW = (contentWidth - 9) / 4;
      stripItems.forEach((item, idx) => {
        const x = margin + idx * (cardW + 3);
        pdf.setFillColor(...surface);
        pdf.setDrawColor(...border);
        pdf.roundedRect(x, y, cardW, 18, 2.5, 2.5, "FD");
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(7);
        pdf.setTextColor(...muted);
        pdf.text(item.label, x + 4, y + 6);
        pdf.setFontSize(13);
        pdf.setTextColor(...item.color);
        pdf.text(item.value, x + 4, y + 13.5);
      });
      y += 25;

      // 3. EXECUTIVE SUMMARY
      y = drawSectionTitle("Executive Summary", null, y);
      const filterNote = activeFilter
        ? ` Active filter applied: ${activeFilter.column} = "${activeFilter.value}".`
        : "";
      const healthNote = dataHealth
        ? ` Automated quality scan across ${dataHealth.totalCells.toLocaleString()} cells found ${dataHealth.missingCells} missing value(s) and ${dataHealth.duplicateRows} duplicate row(s).`
        : "";
      const summaryText = `This report summarizes ${filteredData.length.toLocaleString()} records across ${allColumns.length} dimensions from "${uploadedFile}".${filterNote}${healthNote}`;
      const summaryLines = pdf.splitTextToSize(summaryText, contentWidth - 8);
      const boxH = summaryLines.length * 5 + 8;

      pdf.setFillColor(...surface);
      pdf.setDrawColor(...border);
      pdf.roundedRect(margin, y, contentWidth, boxH, 2.5, 2.5, "FD");
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9.5);
      pdf.setTextColor(...ink);
      pdf.text(summaryLines, margin + 4, y + 6);
      y += boxH + 8;

      // 4. KEY PERFORMANCE INDICATORS (2-column grid)
      if (numericMetrics.length > 0) {
        y = drawSectionTitle(
          "Key Performance Indicators",
          "Totals, averages, and peak values across active numeric measures",
          y
        );

        const kpiW = (contentWidth - 6) / 2;
        for (let i = 0; i < numericMetrics.length; i += 2) {
          y = ensureSpace(28, y);
          const pair = numericMetrics.slice(i, i + 2);
          pair.forEach((metric, colIdx) => {
            const kx = margin + colIdx * (kpiW + 6);
            pdf.setFillColor(255, 255, 255);
            pdf.setDrawColor(...border);
            pdf.roundedRect(kx, y, kpiW, 24, 2.5, 2.5, "FD");
            pdf.setFillColor(...indigo);
            pdf.rect(kx, y, kpiW, 1.2, "F");

            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(8);
            pdf.setTextColor(...muted);
            pdf.text(String(metric.yKey).toUpperCase(), kx + 4, y + 6.5);

            pdf.setFontSize(14);
            pdf.setTextColor(...ink);
            pdf.text(Number(metric.total).toLocaleString(), kx + 4, y + 13.5);

            pdf.setFont("helvetica", "normal");
            pdf.setFontSize(8);
            pdf.setTextColor(...muted);
            pdf.text(
              `Avg: ${Number(metric.average).toFixed(2)}   ·   Peak: ${Number(metric.max).toLocaleString()}`,
              kx + 4,
              y + 20
            );
          });
          y += 28;
        }
        y += 4;
      }

      // 5. PIVOT SUMMARY TABLE (Top 8 groups)
      if (Array.isArray(pivotData) && pivotData.length > 0 && numericKeys.length > 0) {
        const displayCols = numericKeys.slice(0, 3);
        const rowsToShow = pivotData.slice(0, 8);
        y = ensureSpace(24 + rowsToShow.length * 7, y);
        y = drawSectionTitle(
          `Pivot Summary by ${xKey}`,
          `Top ${rowsToShow.length} segment(s) by ${xKey}`,
          y
        );

        const colCount = 2 + displayCols.length;
        const colW = contentWidth / colCount;

        // Table Header
        pdf.setFillColor(...indigoSoft);
        pdf.setDrawColor(...border);
        pdf.rect(margin, y, contentWidth, 7.5, "FD");
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(8);
        pdf.setTextColor(...indigo);
        pdf.text(String(xKey), margin + 3, y + 5);
        pdf.text("Rows", margin + colW + 3, y + 5);
        displayCols.forEach((nk, idx) => {
          pdf.text(`${nk} Total`, margin + (idx + 2) * colW + 3, y + 5);
        });
        y += 7.5;

        rowsToShow.forEach((row, rIdx) => {
          y = ensureSpace(8, y);
          if (rIdx % 2 === 1) {
            pdf.setFillColor(...surface);
            pdf.rect(margin, y, contentWidth, 7, "F");
          }
          pdf.setDrawColor(...border);
          pdf.line(margin, y + 7, margin + contentWidth, y + 7);
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(8);
          pdf.setTextColor(...ink);
          pdf.text(String(row.group ?? "").slice(0, 22), margin + 3, y + 4.8);
          pdf.setTextColor(...muted);
          pdf.text(String(row.count ?? 0), margin + colW + 3, y + 4.8);
          pdf.setTextColor(...ink);
          displayCols.forEach((nk, idx) => {
            const val = Number(row.totals?.[nk] ?? 0).toLocaleString();
            pdf.text(val, margin + (idx + 2) * colW + 3, y + 4.8);
          });
          y += 7;
        });
        y += 8;
      }

      // 6. AI INSIGHTS & OBSERVATIONS
      if (insights.length > 0) {
        y = drawSectionTitle(
          "AI Insights & Observations",
          "Automated findings extracted from your active dataset",
          y
        );

        insights.forEach((insight, idx) => {
          const lines = pdf.splitTextToSize(String(insight), contentWidth - 18);
          const itemH = Math.max(10, lines.length * 4.8 + 5);
          y = ensureSpace(itemH + 3, y);

          pdf.setFillColor(...surface);
          pdf.setDrawColor(...border);
          pdf.roundedRect(margin, y, contentWidth, itemH, 2, 2, "FD");

          pdf.setFillColor(...indigoSoft);
          pdf.roundedRect(margin + 3, y + 2.8, 7, 5, 1.2, 1.2, "F");
          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(7.5);
          pdf.setTextColor(...indigo);
          pdf.text(`0${idx + 1}`, margin + 4.3, y + 6.4);

          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(9);
          pdf.setTextColor(...ink);
          pdf.text(lines, margin + 13, y + 6.3);
          y += itemH + 3;
        });
        y += 4;
      }

      // 7. EMBEDDED CHART SNAPSHOTS
      const chartNodes = document.querySelectorAll('[data-chart-capture="true"]');
      if (chartNodes.length > 0) {
        y = drawSectionTitle(
          "Visual Analytics",
          "Interactive chart snapshots captured at export time",
          y
        );

        for (const node of chartNodes) {
          try {
            const title = node.getAttribute("data-chart-title") || "Chart";
            const dataUrl = await toPng(node, {
              cacheBust: true,
              backgroundColor:
                document.documentElement.dataset.theme === "dark"
                  ? "#09090b"
                  : "#fafafa",
              pixelRatio: 1.5,
            });
            y = ensureSpace(96, y + 2);
            pdf.setFont("helvetica", "bold");
            pdf.setFontSize(9);
            pdf.setTextColor(...muted);
            pdf.text(title, margin, y + 4);
            pdf.setDrawColor(...border);
            pdf.roundedRect(margin, y + 6, contentWidth, 84, 2, 2, "S");
            pdf.addImage(dataUrl, "PNG", margin + 1, y + 7, contentWidth - 2, 82);
            y += 95;
          } catch {
            // Skip chart image if capture fails
          }
        }
      }

      // 8. CONSISTENT FOOTER WITH PAGE NUMBERS
      const totalPages = pdf.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        pdf.setPage(p);
        pdf.setDrawColor(...border);
        pdf.line(margin, 283, pageWidth - margin, 283);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(...muted);
        pdf.text("DashifyAI Analytics · © 2026 VJR Associates", margin, 289);
        pdf.text(`Page ${p} of ${totalPages}`, pageWidth - margin, 289, {
          align: "right",
        });
      }

      pdf.save("DashifyAI_Report.pdf");
      showToast("Executive PDF report exported", "success");
    } finally {
      document.body.classList.remove("exporting");
    }
  };

  const handleAddRow = () => {
    if (!tableData.length) return;
    const emptyRow = { _rowId: `row-${Date.now()}` };
    Object.keys(tableData[0]).forEach((key) => {
      if (key !== "_rowId") emptyRow[key] = "";
    });
    setTableData([...tableData, emptyRow]);
    showToast("New row added", "success");
  };

  const handleAddColumn = (columnName) => {
    if (!columnName || !tableData.length) return;
    const updatedData = tableData.map((row) => ({
      ...row,
      [columnName]: "",
    }));
    setTableData(updatedData);
    showToast(`Column '${columnName}' added`, "success");
  };

  const handleDeleteRows = (rowKeys) => {
    if (!tableData.length || !Array.isArray(rowKeys) || !rowKeys.length) return;
    const keySet = new Set(rowKeys);
    const updatedData = tableData.filter(
      (row, idx) => !keySet.has(row._rowId ?? idx)
    );
    const removedCount = tableData.length - updatedData.length;
    setTableData(updatedData);
    if (selectedSheet) {
      setSheetsData((prev) => ({ ...prev, [selectedSheet]: updatedData }));
    }
    showToast(`Deleted ${removedCount} row(s)`, "success");
  };

  const handleDeleteColumn = (columnName) => {
    if (!columnName || !tableData.length) return;
    const updatedData = tableData.map((row) => {
      const copy = { ...row };
      delete copy[columnName];
      return copy;
    });
    setTableData(updatedData);
    if (selectedSheet) {
      setSheetsData((prev) => ({ ...prev, [selectedSheet]: updatedData }));
    }
    if (activeFilter?.column === columnName) {
      setActiveFilter(null);
    }
    showToast(`Column '${columnName}' deleted`, "success");
  };

  const exportEditedExcel = () => {
    if (!tableData.length) return;
    const cleanRows = stripRowIds(tableData);
    const worksheet = XLSX.utils.json_to_sheet(cleanRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Edited_Data");
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
    });
    saveAs(blob, "DashifyAI_Edited.xlsx");
    showToast("Edited Excel exported", "success");
  };

  return (
    <ThemeProvider>
      <div className="relative min-h-screen bg-bg text-fg">
        {/* Restrained 4% dotted grid background */}
        <div
          aria-hidden="true"
          className="export-hide bg-dot-grid pointer-events-none fixed inset-0 z-0"
        />

        <Header
          downloadPDF={downloadPDF}
          handleAddRow={handleAddRow}
          handleAddColumn={handleAddColumn}
          exportEditedExcel={exportEditedExcel}
          hasData={hasAnyRows}
        />

        <main
          ref={dashboardRef}
          className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16"
        >
          <Hero
            onUploadClick={() =>
              document
                .getElementById("workspace")
                ?.scrollIntoView({ behavior: "smooth" })
            }
            onTrySample={() => {
              if (SAMPLE_DATASETS?.[0]) handleLoadSample(SAMPLE_DATASETS[0]);
              document
                .getElementById("workspace")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          />

          <HowItWorks />

          <section
            id="workspace"
            className="scroll-mt-20 py-14 border-t border-border"
          >
            <Reveal>
              <div className="mb-8">
                <p className="font-mono text-xs font-medium text-accent mb-1.5">
                  Workspace
                </p>
                <h2 className="text-[28px] font-semibold tracking-[-0.02em] text-fg">
                  Your analytics studio
                </h2>
              </div>

              <UploadSection
                dragActive={dragActive}
                setDragActive={setDragActive}
                file={file}
                setFile={setFile}
                handleUpload={handleUpload}
                handleLoadSample={handleLoadSample}
                onInvalidFile={(errMsg) => showToast(errMsg, "error")}
                loading={loading}
                message={message}
              />
            </Reveal>

            {hasAnyRows && (
              <div className="mt-6 space-y-3">
                <div className="rounded-xl border border-border bg-surface px-4 py-2.5 focus-within:border-accent transition-colors">
                  <input
                    type="text"
                    placeholder="Search rows, columns, or values..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-transparent text-sm text-fg placeholder:text-muted outline-none"
                  />
                </div>
                {activeFilter && (
                  <span className="inline-flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent">
                    <FiFilter size={12} />
                    Filtered by <strong>{activeFilter.column}</strong> ={" "}
                    <strong>{activeFilter.value}</strong>
                    <button
                      type="button"
                      onClick={() => setActiveFilter(null)}
                      aria-label="Clear filter"
                      className="ml-1 hover:opacity-75 cursor-pointer"
                    >
                      <FiX size={13} />
                    </button>
                  </span>
                )}
              </div>
            )}

            {sheets.length > 1 && (
              <div className="mt-4 rounded-xl border border-border bg-surface p-4 flex items-center gap-3">
                <span className="text-xs font-medium text-muted">
                  Active sheet
                </span>
                <select
                  value={selectedSheet}
                  onChange={(e) => handleSheetChange(e.target.value)}
                  className="rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-xs font-medium text-fg outline-none"
                >
                  {sheets.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {loading ? (
              <LoadingSkeleton />
            ) : (
              hasTableData && (
                <div className="mt-10">
                  <SectionTabs />

                  <div className="space-y-12">
                    {/* Overview: KPIs + Health in 12-col grid */}
                    <section id="dash-overview" className="scroll-mt-32">
                      <Reveal className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        <div className="lg:col-span-8">
                          <KPISection
                            tableData={filteredData}
                            numericMetrics={numericMetrics}
                          />
                        </div>
                        <div className="lg:col-span-4">
                          <DataHealthSection
                            health={dataHealth}
                            onFillMissing={handleFillMissing}
                            onRemoveDuplicates={handleRemoveDuplicates}
                          />
                        </div>
                      </Reveal>
                    </section>

                    {/* Charts */}
                    <section id="dash-charts" className="scroll-mt-32 space-y-6">
                      <Reveal className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {numericKeys.map((yKey) => (
                          <ChartSection
                            key={yKey}
                            tableData={filteredData}
                            chartType={
                              chartConfigs[yKey] || chartTypes[yKey] || "bar"
                            }
                            xKey={xKey}
                            yKey={yKey}
                            allColumns={allColumns}
                            handleChartTypeChange={handleChartTypeChange}
                            onCategoryClick={handleCategoryClick}
                          />
                        ))}
                      </Reveal>
                    </section>

                    {/* Pivot & Insights */}
                    <section
                      id="dash-insights"
                      className="scroll-mt-32 space-y-6"
                    >
                      <Reveal className="space-y-6">
                        <PivotSection
                          pivotData={pivotData}
                          groupBy={xKey}
                          numericKeys={numericKeys}
                        />
                        <InsightsSection
                          tableData={filteredData}
                          insights={insights}
                        />
                      </Reveal>
                    </section>

                    {/* Ask Your Data */}
                    <section id="dash-ask" className="scroll-mt-32">
                      <Reveal>
                        <AskDataSection
                          summary={datasetSummary}
                          apiBaseUrl={API_BASE_URL}
                        />
                      </Reveal>
                    </section>

                    {/* Editable Data Table */}
                    <section id="dash-data" className="scroll-mt-32">
                      <Reveal>
                        <TableSection
                          tableData={filteredData}
                          handleCellChange={handleCellChange}
                          handleDeleteRows={handleDeleteRows}
                          handleDeleteColumn={handleDeleteColumn}
                        />
                      </Reveal>
                    </section>
                  </div>
                </div>
              )
            )}
          </section>

          <Toast toast={toast} />

          <footer className="mt-16 border-t border-border pt-8 pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
            <p>© 2026 All Rights Reserved — VJR Associates</p>
            <div className="flex items-center gap-5">
              <a href="#hero" className="hover:text-fg transition-colors">
                Product
              </a>
              <a
                href="#how-it-works"
                className="hover:text-fg transition-colors"
              >
                How it works
              </a>
              <a href="#workspace" className="hover:text-fg transition-colors">
                Workspace
              </a>
            </div>
          </footer>
        </main>
      </div>
    </ThemeProvider>
  );
}

export default App;
