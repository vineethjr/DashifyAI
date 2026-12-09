import { AnimatePresence, motion } from "framer-motion";
import { FiUploadCloud, FiFile, FiDatabase, FiArrowRight } from "react-icons/fi";
import { SAMPLE_DATASETS } from "../utils/analytics";
import SpotlightCard from "./SpotlightCard";
import { TiltCard, Sparkline, Magnetic } from "./MotionPrimitives";

const ALLOWED_EXTENSIONS = [".csv", ".xlsx", ".xls", ".xlsm"];

const SAMPLE_SPARKLINES = [
  [18, 25, 22, 34, 31, 44, 52],
  [30, 34, 38, 36, 42, 48, 55],
  [14, 21, 19, 28, 35, 33, 46],
];

function UploadSection({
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
      onInvalidFile?.(
        "Unsupported file type. Please upload CSV, XLS, XLSX, or XLSM."
      );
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
    if (droppedFile) validateAndSelect(droppedFile);
  };

  return (
    <div className="space-y-6">
      <SpotlightCard hoverLift={0} className="p-6 md:p-8">
        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-fg">
                Upload dataset
              </h2>
              <p className="mt-1 text-sm text-muted">
                Import CSV, XLS, XLSX, or XLSM files to build your workspace.
              </p>
            </div>

            <Magnetic>
              <button
                type="button"
                onClick={handleUpload}
                disabled={loading || !file}
                className="group/btn relative overflow-hidden inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 cursor-pointer"
              >
                <span className="absolute inset-0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <span className="relative z-10 flex items-center gap-2">
                  {loading ? "Analyzing..." : "Generate dashboard"}
                  <FiArrowRight size={14} />
                </span>
              </button>
            </Magnetic>
          </div>

          {/* Dropzone */}
          <div
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative rounded-xl p-10 text-center transition-all duration-200 ${
              dragActive
                ? "border-2 border-solid border-accent bg-accent/10 scale-[1.01]"
                : "border-2 border-dashed border-border bg-surface-2/50 hover:border-accent/40"
            }`}
          >
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl border border-border bg-surface text-accent shadow-xs">
              <FiUploadCloud size={22} />
            </div>

            <p className="text-sm font-medium text-fg">
              {dragActive
                ? "Drop your spreadsheet here"
                : "Drag and drop your spreadsheet, or browse"}
            </p>
            <p className="mt-1 text-xs text-muted">
              Supports CSV, XLSX, XLS, and XLSM up to 25 MB
            </p>

            <input
              id="fileUpload"
              type="file"
              accept=".csv,.xlsx,.xls,.xlsm"
              onChange={(e) => validateAndSelect(e.target.files?.[0])}
              className="hidden"
            />

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <label
                htmlFor="fileUpload"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-xs font-medium text-fg shadow-xs transition hover:border-accent/40 hover:bg-surface-2 cursor-pointer"
              >
                <FiUploadCloud size={14} />
                Choose file
              </label>

              <AnimatePresence>
                {file && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.9, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="inline-flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 font-mono text-xs font-medium text-accent"
                  >
                    <FiFile size={13} />
                    {file.name}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>

          {message && (
            <p className="text-xs font-medium text-muted">{message}</p>
          )}
        </div>
      </SpotlightCard>

      {/* Sample Dataset Cards with TiltCard + Sparkline */}
      <div>
        <div className="flex items-center gap-2 mb-3 text-xs font-medium text-muted">
          <FiDatabase size={13} className="text-accent" />
          <span>Or start immediately with a sample dataset</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_DATASETS.map((sample, idx) => (
            <TiltCard key={sample.id} max={6} className="p-4">
              <button
                type="button"
                onClick={() => handleLoadSample?.(sample)}
                className="relative z-10 flex w-full items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div>
                  <p className="text-sm font-semibold text-fg">
                    {sample.label}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Click to load sample
                  </p>
                </div>
                <Sparkline
                  values={SAMPLE_SPARKLINES[idx % SAMPLE_SPARKLINES.length]}
                  w={88}
                  h={32}
                />
              </button>
            </TiltCard>
          ))}
        </div>
      </div>
    </div>
  );
}

export default UploadSection;
