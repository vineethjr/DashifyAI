import json
import os
import urllib.error
import urllib.request
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd

app = Flask(__name__)
CORS(app)
app.config["MAX_CONTENT_LENGTH"] = 16 * 1024 * 1024  # 16 MB limit


def _clean_dataframe(df: pd.DataFrame) -> list:
    """Normalize NaN/NaT/Inf and datetime values into JSON-safe records."""
    if df.empty:
        return []

    cleaned = df.copy()
    for col in cleaned.columns:
        if pd.api.types.is_datetime64_any_dtype(cleaned[col]):
            cleaned[col] = cleaned[col].dt.strftime("%Y-%m-%d").where(
                cleaned[col].notna(), None
            )

    cleaned = cleaned.replace([float("inf"), float("-inf")], None)
    cleaned = cleaned.where(pd.notnull(cleaned), None)
    # Ensure column names are strings
    cleaned.columns = [str(c) for c in cleaned.columns]
    return cleaned.to_dict(orient="records")


def _ask_gemini(question: str, summary: dict) -> str:
    """Call Gemini API if GEMINI_API_KEY is configured."""
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        return ""

    prompt = (
        "You are DashifyAI, a concise business intelligence analyst. "
        "Answer the user's question using ONLY the dataset summary below. "
        "Be specific with numbers and keep the answer under 4 sentences.\n\n"
        f"Dataset Summary:\n{json.dumps(summary, default=str)}\n\n"
        f"Question: {question}"
    )

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.5-flash:generateContent?key={api_key}"
    )
    payload = json.dumps({
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 300},
    }).encode("utf-8")

    req = urllib.request.Request(
        url,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            body = json.loads(resp.read().decode("utf-8"))
            candidates = body.get("candidates", [])
            if candidates:
                parts = candidates[0].get("content", {}).get("parts", [])
                if parts:
                    return parts[0].get("text", "").strip()
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, KeyError):
        return ""
    return ""


def _fallback_answer(question: str, summary: dict) -> str:
    """Deterministic analytical answerer when no LLM key is configured."""
    q = question.lower()
    row_count = summary.get("rowCount", 0)
    columns = summary.get("columns", [])
    metrics = summary.get("metrics", [])
    top_categories = summary.get("topCategories", {})

    if not metrics:
        return (
            f"The dataset has {row_count} rows and {len(columns)} columns "
            f"({', '.join(columns[:6])}), with no numeric metrics detected."
        )

    matched_metric = next(
        (m for m in metrics if str(m.get("yKey", "")).lower() in q),
        metrics[0],
    )
    m_name = matched_metric.get("yKey", "Metric")
    total = matched_metric.get("total", 0)
    avg = matched_metric.get("average", 0)
    peak = matched_metric.get("max", 0)

    if any(w in q for w in ("top", "best", "highest", "max", "most", "peak")):
        top_info = top_categories.get(m_name)
        if top_info:
            return (
                f"For {m_name}, the top category is '{top_info['topGroup']}' "
                f"(total {top_info['topTotal']:,}), while the highest single record "
                f"reached {peak:,}."
            )
        return f"The highest {m_name} value recorded is {peak:,} (average {avg})."

    if any(w in q for w in ("low", "worst", "lowest", "min", "bottom", "weak")):
        top_info = top_categories.get(m_name)
        if top_info and top_info.get("bottomGroup") is not None:
            return (
                f"For {m_name}, '{top_info['bottomGroup']}' has the lowest "
                f"contribution at {top_info['bottomTotal']:,}."
            )

    if any(w in q for w in ("average", "mean", "avg")):
        return (
            f"Across {row_count} rows, {m_name} averages {avg} per record "
            f"(total: {total:,}, peak: {peak:,})."
        )

    if any(w in q for w in ("row", "column", "size", "how many", "count")):
        return (
            f"Your dataset contains {row_count} rows across {len(columns)} columns: "
            f"{', '.join(columns)}."
        )

    return (
        f"Across {row_count} rows, {m_name} totals {total:,} with an average of "
        f"{avg} and a peak of {peak:,}. Ask about top/lowest categories, averages, "
        "or specific column names for more detail."
    )


@app.errorhandler(413)
def file_too_large(_err):
    return jsonify({"message": "File exceeds the 16 MB upload limit."}), 413


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200


@app.route("/upload", methods=["POST"])
def upload_file():
    if "file" not in request.files:
        return jsonify({"message": "No file uploaded"}), 400

    file = request.files["file"]
    if not file.filename:
        return jsonify({"message": "Invalid file"}), 400

    filename = file.filename

    try:
        if filename.lower().endswith(".csv"):
            df = pd.read_csv(file)
            records = _clean_dataframe(df)
            if not records:
                return jsonify({
                    "message": "CSV file is empty",
                    "data": [],
                    "sheets": ["CSV"],
                    "sheetsData": {"CSV": []},
                }), 200

            return jsonify({
                "message": "CSV uploaded successfully",
                "data": records,
                "sheets": ["CSV"],
                "sheetsData": {"CSV": records},
            }), 200

        if filename.lower().endswith((".xlsx", ".xls", ".xlsm")):
            try:
                excel_file = pd.ExcelFile(file)
            except Exception as e:
                return jsonify({"message": f"Invalid Excel file: {str(e)}"}), 400

            sheet_names = excel_file.sheet_names
            if not sheet_names:
                return jsonify({
                    "message": "Excel file has no sheets",
                    "data": [],
                    "sheets": [],
                    "sheetsData": {},
                }), 200

            sheets_data = {}
            for sheet in sheet_names:
                try:
                    sheet_df = pd.read_excel(excel_file, sheet_name=sheet)
                    sheets_data[sheet] = _clean_dataframe(sheet_df)
                except Exception as e:
                    return jsonify({
                        "message": f"Error reading sheet '{sheet}': {str(e)}"
                    }), 400

            first_sheet = sheet_names[0]
            first_data = sheets_data.get(first_sheet, [])

            return jsonify({
                "message": (
                    f"Sheet '{first_sheet}' is empty"
                    if not first_data
                    else "Excel uploaded successfully"
                ),
                "data": first_data,
                "sheets": sheet_names,
                "sheetsData": sheets_data,
            }), 200

        return jsonify({
            "message": "Unsupported file type. Please upload .csv, .xlsx, .xls, or .xlsm"
        }), 400

    except Exception as e:
        print(f"Upload error: {str(e)}")
        return jsonify({"message": f"Upload failed: {str(e)}"}), 500


@app.route("/ask", methods=["POST"])
def ask_data():
    payload = request.get_json(silent=True) or {}
    question = str(payload.get("question", "")).strip()
    summary = payload.get("summary", {})

    if not question:
        return jsonify({"message": "Question is required"}), 400

    answer = _ask_gemini(question, summary)
    source = "gemini"
    if not answer:
        answer = _fallback_answer(question, summary)
        source = "analytics-engine"

    return jsonify({"answer": answer, "source": source}), 200


if __name__ == "__main__":
    app.run(debug=True)
