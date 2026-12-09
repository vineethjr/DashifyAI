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
            backgroundColor:
              document.documentElement.dataset.theme === "dark"
                ? "#09090b"
                : "#fafafa",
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
