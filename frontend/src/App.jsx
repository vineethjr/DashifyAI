import { useState, useRef } from "react";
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
import Navbar from "./components/Navbar";
import Chapter, { CHAPTERS } from "./components/Chapter";
import AIIntro from "./components/AIIntro";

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
  const [darkMode, setDarkMode] = useState(true);
  const [activeChapter, setActiveChapter] = useState(0);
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
    const pdf = new jsPDF("p", "mm", "a4");
    const primary = [15, 23, 42];
    const accent = [6, 182, 212];
    const gray = [100, 116, 139];
    const pageBottom = 276;

    const addFooter = () => {
      pdf.setFillColor(...primary);
      pdf.rect(0, 285, 210, 12, "F");
      pdf.setFontSize(9);
      pdf.setTextColor(255);
      pdf.text("© All rights reserved at VJR Associates", 14, 292);
      pdf.text("Generated by DashifyAI", 145, 292);
    };

    const ensureSpace = (neededHeight, currentY) => {
      if (currentY + neededHeight > pageBottom) {
        addFooter();
        pdf.addPage();
        return 20;
      }
      return currentY;
    };

    const generatedDate = new Date().toLocaleString();
    const uploadedFile = datasetName || file?.name || "Dataset";

    // HEADER
    pdf.setFillColor(...primary);
    pdf.rect(0, 0, 210, 35, "F");
    pdf.setFontSize(26);
    pdf.setTextColor(255, 255, 255);
    pdf.text("DashifyAI Report", 14, 20);
    pdf.setFontSize(10);
    pdf.setTextColor(220);
    pdf.text("AI-Powered Business Intelligence Summary", 14, 27);

    pdf.setTextColor(...gray);
    pdf.setFontSize(10);
    pdf.text(`Generated: ${generatedDate}`, 14, 45);
    pdf.text(`Source File: ${uploadedFile}`, 14, 51);

    // EXECUTIVE SUMMARY
    pdf.setFontSize(18);
    pdf.setTextColor(...primary);
    pdf.text("Executive Summary", 14, 66);
    pdf.setDrawColor(...accent);
    pdf.line(14, 69, 75, 69);

    pdf.setFontSize(11);
    pdf.setTextColor(60);
    const summaryText = `This report was automatically generated using the DashifyAI analytics engine for '${uploadedFile}' (${filteredData.length} records, ${allColumns.length} columns).`;
    const summaryLines = pdf.splitTextToSize(summaryText, 180);
    pdf.text(summaryLines, 14, 79);

    let y = 82 + summaryLines.length * 6 + 8;

    // KPI SECTION
    y = ensureSpace(20, y);
    pdf.setFontSize(18);
    pdf.setTextColor(...primary);
    pdf.text("Key Performance Indicators", 14, y);
    pdf.line(14, y + 3, 95, y + 3);
    y += 12;

    numericMetrics.forEach((metric) => {
      y = ensureSpace(32, y);
      pdf.setFillColor(248, 250, 252);
      pdf.roundedRect(14, y, 180, 24, 4, 4, "F");
      pdf.setFontSize(11);
      pdf.setTextColor(...gray);
      pdf.text(metric.yKey.toUpperCase(), 20, y + 8);
      pdf.setFontSize(15);
      pdf.setTextColor(...primary);
      pdf.text(`Total: ${Number(metric.total).toLocaleString()}`, 20, y + 18);
      pdf.text(
        `Average: ${Number(metric.average).toFixed(2)}`,
        95,
        y + 18
      );
      y += 30;
    });

    // AI INSIGHTS
    if (insights.length > 0) {
      y = ensureSpace(24, y + 4);
      pdf.setFontSize(18);
      pdf.setTextColor(...primary);
      pdf.text("AI Insights & Observations", 14, y);
      pdf.line(14, y + 3, 92, y + 3);
      y += 12;

      insights.forEach((insight) => {
        const lines = pdf.splitTextToSize(`• ${insight}`, 175);
        y = ensureSpace(lines.length * 7 + 4, y);
        pdf.setFontSize(11);
        pdf.setTextColor(70);
        pdf.text(lines, 18, y);
        y += lines.length * 6.5 + 4;
      });
    }

    // EMBEDDED CHART SNAPSHOTS
    const chartNodes = document.querySelectorAll('[data-chart-capture="true"]');
    for (const node of chartNodes) {
      try {
        const dataUrl = await toPng(node, {
          cacheBust: true,
          backgroundColor: darkMode ? "#020617" : "#f8fafc",
          pixelRatio: 1.5,
        });
        y = ensureSpace(95, y + 6);
        pdf.addImage(dataUrl, "PNG", 14, y, 182, 85);
        y += 92;
      } catch {
        // Skip chart image if capture fails
      }
    }

    addFooter();
    pdf.save("DashifyAI_Report.pdf");
    showToast("Professional report exported", "success");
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
    <div
      className={`relative min-h-screen transition-colors duration-300 ${
        darkMode ? "bg-[#090d16] text-slate-100" : "bg-slate-50 text-slate-900"
      }`}
    >
      {/* Subtle, noise-free ambient gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background: darkMode
            ? "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(56, 189, 248, 0.08), transparent)"
            : "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(14, 165, 233, 0.07), transparent)",
        }}
      />

      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        sections={CHAPTERS}
        activeSection={activeChapter}
        hasData={hasTableData}
        rowCount={filteredData.length}
      />

      <main
        ref={dashboardRef}
        className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-24 pb-16"
      >
        <Chapter index={0} onActive={setActiveChapter} darkMode={darkMode}>
          <div className="space-y-6">
            <AIIntro darkMode={darkMode} />
            <Header
              darkMode={darkMode}
              downloadPDF={downloadPDF}
              handleAddRow={handleAddRow}
              handleAddColumn={handleAddColumn}
              exportEditedExcel={exportEditedExcel}
              hasData={hasAnyRows}
            />
          </div>

          <UploadSection
            darkMode={darkMode}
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

          {hasAnyRows && (
            <div className="mt-6 mb-6 space-y-3">
              <div
                className={`rounded-2xl border px-4 py-3 transition-colors ${
                  darkMode
                    ? "border-white/[0.08] bg-[#0f1623]/80 focus-within:border-sky-400/40"
                    : "border-slate-200 bg-white focus-within:border-sky-500"
                }`}
              >
                <input
                  type="text"
                  placeholder="Search rows, columns, or values..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full bg-transparent text-sm outline-none ${
                    darkMode
                      ? "text-white placeholder:text-slate-500"
                      : "text-slate-900 placeholder:text-slate-400"
                  }`}
                />
              </div>
              {activeFilter && (
                <span
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium border ${
                    darkMode
                      ? "bg-sky-500/10 border-sky-400/25 text-sky-300"
                      : "bg-sky-50 border-sky-200 text-sky-700"
                  }`}
                >
                  <FiFilter />
                  Filtered by <strong>{activeFilter.column}</strong> ={" "}
                  <strong>{activeFilter.value}</strong>
                  <button
                    type="button"
                    onClick={() => setActiveFilter(null)}
                    aria-label="Clear filter"
                    className="ml-1 hover:opacity-75"
                  >
                    <FiX />
                  </button>
                </span>
              )}
            </div>
          )}

          {sheets.length > 1 && (
            <div
              className={`mb-6 rounded-2xl border p-4 flex items-center gap-4 ${
                darkMode
                  ? "border-white/[0.08] bg-[#0f1623]/80"
                  : "border-slate-200 bg-white"
              }`}
            >
              <span
                className={`text-sm font-medium ${
                  darkMode ? "text-slate-300" : "text-slate-700"
                }`}
              >
                Active sheet
              </span>
              <select
                value={selectedSheet}
                onChange={(e) => handleSheetChange(e.target.value)}
                className={`border px-3.5 py-2 rounded-xl outline-none text-sm ${
                  darkMode
                    ? "border-white/10 bg-[#090d16] text-white"
                    : "border-slate-200 bg-slate-50 text-slate-900"
                }`}
              >
                {sheets.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          )}
        </Chapter>

        {loading ? (
          <LoadingSkeleton darkMode={darkMode} />
        ) : (
          hasTableData && (
            <>
              <Chapter index={1} onActive={setActiveChapter} darkMode={darkMode}>
                <KPISection darkMode={darkMode} tableData={filteredData} numericMetrics={numericMetrics} />
                <DataHealthSection
                  darkMode={darkMode}
                  health={dataHealth}
                  onFillMissing={handleFillMissing}
                  onRemoveDuplicates={handleRemoveDuplicates}
                />
              </Chapter>

              <Chapter index={2} onActive={setActiveChapter} darkMode={darkMode}>
                {numericKeys.map((yKey) => (
                  <ChartSection
                    key={yKey}
                    darkMode={darkMode}
                    tableData={filteredData}
                    chartType={chartConfigs[yKey] || chartTypes[yKey] || "bar"}
                    xKey={xKey}
                    yKey={yKey}
                    allColumns={allColumns}
                    handleChartTypeChange={handleChartTypeChange}
                    onCategoryClick={handleCategoryClick}
                  />
                ))}
              </Chapter>

              <Chapter index={3} onActive={setActiveChapter} darkMode={darkMode}>
                <PivotSection darkMode={darkMode} pivotData={pivotData} groupBy={xKey} numericKeys={numericKeys} />
                <InsightsSection darkMode={darkMode} tableData={filteredData} insights={insights} />
              </Chapter>

              <Chapter index={4} onActive={setActiveChapter} darkMode={darkMode}>
                <AskDataSection darkMode={darkMode} summary={datasetSummary} apiBaseUrl={API_BASE_URL} />
              </Chapter>

              <Chapter index={5} onActive={setActiveChapter} darkMode={darkMode}>
                <TableSection darkMode={darkMode} tableData={filteredData} handleCellChange={handleCellChange} />
              </Chapter>
            </>
          )
        )}

        <Toast toast={toast} />

        <footer
          className={`mt-16 border-t pt-8 pb-6 text-center text-xs ${
            darkMode
              ? "border-white/[0.08] text-slate-500"
              : "border-slate-200 text-slate-500"
          }`}
        >
          <p>DashifyAI · © 2026 VJR Associates. All rights reserved.</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
