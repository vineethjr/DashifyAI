import { useState } from "react";
import { motion } from "framer-motion";
import { FiMessageSquare, FiSend } from "react-icons/fi";
import axios from "axios";
import { answerQuestionLocally } from "../utils/analytics";

const SUGGESTED_QUESTIONS = [
  "Which category performed best?",
  "Which category has the lowest total?",
  "What is the average value?",
  "How many rows and columns are there?",
];

function AskDataSection({ darkMode = true, summary, apiBaseUrl }) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [asking, setAsking] = useState(false);

  const askQuestion = async (qText) => {
    const trimmed = qText.trim();
    if (!trimmed || asking) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setQuestion("");
    setAsking(true);

    try {
      const res = await axios.post(
        `${apiBaseUrl}/ask`,
        { question: trimmed, summary },
        { timeout: 8000 }
      );
      const answer =
        res.data?.answer || answerQuestionLocally(trimmed, summary);
      setMessages((prev) => [...prev, { role: "assistant", text: answer }]);
    } catch {
      const fallback = answerQuestionLocally(trimmed, summary);
      setMessages((prev) => [...prev, { role: "assistant", text: fallback }]);
    } finally {
      setAsking(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mt-10 rounded-[32px] border backdrop-blur-2xl p-8 ${
        darkMode
          ? "border-white/10 bg-white/[0.03] text-white shadow-[0_10px_50px_rgba(0,0,0,0.25)]"
          : "border-slate-200/80 bg-white/95 text-slate-900 shadow-[0_8px_30px_rgba(15,23,42,0.06)]"
      }`}
    >
      <div className="flex items-center gap-3 mb-4">
        <div
          className={`w-12 h-12 rounded-2xl border flex items-center justify-center text-xl ${
            darkMode
              ? "bg-violet-500/10 border-violet-400/20 text-violet-300"
              : "bg-violet-50 border-violet-200 text-violet-600"
          }`}
        >
          <FiMessageSquare />
        </div>
        <div>
          <h2 className="text-2xl font-semibold">Ask Your Data</h2>
          <p className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
            Ask natural-language questions about your current dataset view.
          </p>
        </div>
      </div>

      {/* SUGGESTED CHIPS */}
      <div className="flex flex-wrap gap-2 mb-5">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => askQuestion(q)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition ${
              darkMode
                ? "border-white/10 bg-white/[0.04] hover:bg-violet-500/15 text-slate-300"
                : "border-slate-200 bg-slate-100 hover:bg-violet-50 text-slate-700"
            }`}
          >
            {q}
          </button>
        ))}
      </div>

      {/* MESSAGES */}
      {messages.length > 0 && (
        <div
          className={`mb-5 space-y-3 max-h-64 overflow-y-auto rounded-2xl border p-4 ${
            darkMode
              ? "border-white/10 bg-black/20"
              : "border-slate-200 bg-slate-50"
          }`}
        >
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
                    : darkMode
                    ? "bg-white/[0.07] text-slate-200"
                    : "bg-white border border-slate-200 text-slate-800"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* INPUT */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          askQuestion(question);
        }}
        className="flex gap-3"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question (e.g., What is the top performing category?)..."
          className={`flex-1 rounded-2xl border px-5 py-3.5 text-sm outline-none transition ${
            darkMode
              ? "border-white/10 bg-black/20 text-white placeholder:text-slate-500 focus:border-cyan-400/40"
              : "border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-cyan-500"
          }`}
        />
        <button
          type="submit"
          disabled={asking || !question.trim()}
          className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-500 text-white font-medium flex items-center gap-2 disabled:opacity-40 transition hover:opacity-90"
        >
          <FiSend />
          <span>{asking ? "Thinking..." : "Ask"}</span>
        </button>
      </form>
    </motion.div>
  );
}

export default AskDataSection;
