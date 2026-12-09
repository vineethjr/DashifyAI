import { motion } from "framer-motion";
import { FiUploadCloud, FiDatabase } from "react-icons/fi";
import { SAMPLE_DATASETS } from "../utils/analytics";

const ALLOWED_EXTENSIONS = [".csv", ".xlsx", ".xls", ".xlsm"];

function UploadSection({
  darkMode,
  dragActive,
  setDragActive,
  file,
  setFile,
  handleUpload,
  handleLoadSample,
  onInvalidFile,
  loading,
  message,
}) {
  const validateAndSelect = (selectedFile) => {
    if (!selectedFile) return;
    const lower = selectedFile.name.toLowerCase();
    const isValid = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!isValid) {
      onInvalidFile?.("Unsupported file type. Please upload CSV, XLS, XLSX, or XLSM.");
      return;
    }
    setFile(selectedFile);
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!dragActive) setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const droppedFile = e.dataTransfer?.files?.[0];
    if (droppedFile) {
      validateAndSelect(droppedFile);
    }
  };

  const cardSurface = darkMode
    ? "border-white/10 hover:border-cyan-400/20 bg-white/[0.03] text-white shadow-[0_10px_50px_rgba(0,0,0,0.25)] hover:shadow-[0_20px_70px_rgba(0,0,0,0.35)]"
    : "border-slate-200/80 hover:border-cyan-500/40 bg-white/95 text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.06)] hover:shadow-[0_16px_40px_rgba(15,23,42,0.09)]";

  const mutedText = darkMode ? "text-slate-400" : "text-slate-600";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`
        relative overflow-hidden
        rounded-[32px]
        border backdrop-blur-2xl
        p-8 md:p-10
        transition-all duration-300
        mb-10
        ${cardSurface}
      `}
    >
      <div className="absolute top-0 right-0 w-72 h-72 bg-cyan-500/10 blur-3xl rounded-full pointer-events-none" />

      <div className="relative z-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Upload Dataset
            </h2>
            <p className={`mt-2 ${mutedText}`}>
              Import Excel or CSV files—or try a sample dataset—for instant analytics.
            </p>
          </div>

          {/* SAMPLE DATASETS */}
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-xs uppercase tracking-wider flex items-center gap-1.5 mr-1 ${mutedText}`}>
              <FiDatabase /> Try Sample:
            </span>
            {SAMPLE_DATASETS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleLoadSample?.(sample)}
                className={`
                  px-3.5 py-2 rounded-xl text-xs font-medium border transition
                  ${
                    darkMode
                      ? "border-white/10 bg-white/[0.04] hover:bg-cyan-500/15 hover:border-cyan-400/30 text-cyan-300"
                      : "border-slate-200 bg-slate-100 hover:bg-cyan-50 hover:border-cyan-400 text-cyan-700"
                  }
                `}
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        {/* DROPZONE */}
        <motion.div
          whileHover={{ scale: 1.005 }}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-[28px] p-12 md:p-14 text-center transition-all duration-300
            ${
              dragActive
                ? "border-cyan-400 bg-cyan-500/10 scale-[1.01]"
                : darkMode
                ? "border-white/15 bg-white/[0.02]"
                : "border-slate-300 bg-slate-50/80"
            }
          `}
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 3 }}
            className="w-20 h-20 rounded-full bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center mx-auto mb-6"
          >
            <FiUploadCloud size={38} className="text-cyan-400" />
          </motion.div>

          <h3 className="text-xl font-medium">
            {dragActive ? "Drop your file here" : "Drag & Drop your files"}
          </h3>

          <p className={`mt-3 ${mutedText}`}>
            Supports CSV, XLS, XLSX, XLSM
          </p>

          <input
            id="fileUpload"
            type="file"
            accept=".csv,.xlsx,.xls,.xlsm"
            onChange={(e) => validateAndSelect(e.target.files?.[0])}
            className="hidden"
          />

          <label
            htmlFor="fileUpload"
            className={`
              inline-flex items-center gap-3 mt-8 px-6 h-12 rounded-2xl border backdrop-blur-xl transition cursor-pointer text-sm font-medium
              ${
                darkMode
                  ? "border-white/10 bg-white/[0.05] hover:bg-white/[0.09] text-white"
                  : "border-slate-300 bg-white hover:bg-slate-100 text-slate-800 shadow-sm"
              }
            `}
          >
            <FiUploadCloud size={18} />
            Choose Dataset
          </label>

          {file && (
            <div className="mt-5 block">
              <span
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm ${
                  darkMode
                    ? "bg-cyan-500/10 border-cyan-400/20 text-cyan-300"
                    : "bg-cyan-50 border-cyan-300 text-cyan-800"
                }`}
              >
                {file.name}
              </span>
            </div>
          )}
        </motion.div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleUpload}
          disabled={loading}
          className={`
            mt-8 h-14 px-8 rounded-2xl font-medium transition disabled:opacity-50
            ${
              darkMode
                ? "bg-white text-black hover:opacity-90"
                : "bg-slate-900 text-white hover:bg-slate-800"
            }
          `}
        >
          {loading ? "Analyzing..." : "Generate Dashboard"}
        </motion.button>

        {message && (
          <p className={`mt-5 text-sm ${mutedText}`}>{message}</p>
        )}
      </div>
    </motion.div>
  );
}

export default UploadSection;
