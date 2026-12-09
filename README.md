# DashifyAI

DashifyAI is an AI-powered analytics dashboard platform that converts Excel and CSV files into interactive business intelligence dashboards automatically.

Built with React, Vite, Tailwind CSS, Recharts, and Flask.

📄 **[Download Full Project Report (PDF)](./DashifyAI_Project_Report_Vineeth_J.pdf)** — Comprehensive documentation covering system architecture, tech stack, module design, and API specification.

---

## Features

- **Excel & CSV Upload + Drag & Drop**: Supports `.csv`, `.xlsx`, `.xls`, and `.xlsm` with multi-sheet switching and instant client-side parsing fallback.
- **One-Click Sample Datasets**: Try out built-in *E-Commerce Sales*, *SaaS Metrics*, and *Marketing ROI* datasets immediately.
- **Interactive Chart Studio**: Auto-detects chart types (`Bar`, `Line`, `Area`, `Pie`), supports dynamic X-axis selection, aggregation modes (`Sum`, `Average`, `Count`, `Max`, `Min`), linear forecast trendlines, and click-to-cross-filter.
- **KPI & Pivot Analytics**: Automatically computes totals, averages, peak values, and grouped pivot summaries across numeric columns.
- **Data Health & Anomaly Check**: Calculates a 0–100 Data Health score by scanning for missing values, duplicate rows, and statistical outliers (IQR), with one-click **Auto-Fill** and **Deduplicate** actions.
- **AI Insights & "Ask Your Data"**: Generates automated multi-metric observations and lets you ask natural-language questions via `/ask` (powered by Gemini 2.5 Flash when `GEMINI_API_KEY` is configured, with a built-in analytical fallback).
- **Live Dataset Editor & Excel Export**: Edit cells, add rows/columns inline, and export edited data as `.xlsx`.
- **Multi-Page PDF Reports**: Export executive PDF summaries with embedded chart snapshots (`html-to-image` + `jsPDF`).
- **Dark & Light Themes**: Full theme support across all dashboard sections.

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Framer Motion, Recharts, SheetJS (`xlsx`), `jsPDF`, `html-to-image`
- **Backend**: Flask, Flask-CORS, Pandas, OpenPyXL, Gunicorn

---

## Project Structure

```text
DashifyAI/
├── backend/
│   ├── app.py
│   ├── render.yaml
│   └── requirements.txt
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── components/
        │   ├── AIIntro.jsx
        │   ├── AnimatedBackground.jsx
        │   ├── AskDataSection.jsx
        │   ├── ChartSection.jsx
        │   ├── DataHealthSection.jsx
        │   ├── Header.jsx
        │   ├── InsightsSection.jsx
        │   ├── KPISection.jsx
        │   ├── LoadingSkeleton.jsx
        │   ├── PivotSection.jsx
        │   ├── TableSection.jsx
        │   ├── Toast.jsx
        │   └── UploadSection.jsx
        └── utils/
            └── analytics.js
```

---

## Local Setup

### 1. Clone the Repository

```bash
git clone https://github.com/vineethjr/DashifyAI.git
cd DashifyAI
```

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
# Optional: enable Gemini-powered Q&A
# set GEMINI_API_KEY=your_api_key   (Windows)
# export GEMINI_API_KEY=your_api_key (macOS/Linux)
python app.py
```

### 3. Frontend Setup

```bash
cd frontend
npm install
# Optional: point to your local backend in frontend/.env
# VITE_API_URL=http://127.0.0.1:5000
npm run dev
```

---

## Backend API Endpoints

- `GET /health` — Service health check.
- `POST /upload` — Parses `.csv`, `.xlsx`, `.xls`, or `.xlsm` (up to 16 MB) and returns JSON-safe records for all sheets (`data`, `sheets`, `sheetsData`).
- `POST /ask` — Answers natural-language questions about the active dataset summary (`{ question, summary }`).

---

© 2026 VJR Associates
