import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiMessageSquare, FiSend } from "react-icons/fi";
import axios from "axios";
import { answerQuestionLocally } from "../utils/analytics";
import SpotlightCard from "./SpotlightCard";

const SUGGESTED_QUESTIONS = [
  "Which category performed best?",
  "Which category has the lowest total?",
  "What is the average value?",
  "How many rows and columns are there?",
];

function TypewriterAnswer({ text }) {
  const [shown, setShown] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setShown(text);
      setDone(true);
      return;
    }
    setShown("");
    setDone(false);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(id);
        setDone(true);
      }
    }, 25); // ~40 chars/sec
    return () => clearInterval(id);
  }, [text]);

  return (
    <span>
      {shown}
      {!done && (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-4 w-1.5 align-middle bg-amber-300 animate-pulse"
        />
      )}
    </span>
  );
}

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
    <SpotlightCard darkMode={darkMode} hoverLift={0} className="mt-10 p-8">
      <div className="relative z-10 flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-2xl border bg-violet-500/10 border-violet-400/20 text-violet-300 flex items-center justify-center text-xl">
          <FiMessageSquare />
        </div>
        <div>
          <h2 className="text-2xl font-semibold">Ask Your Data</h2>
          <p className="text-sm text-slate-400">
            Ask natural-language questions about your current dataset view.
          </p>
        </div>
      </div>

      {/* SUGGESTED CHIPS */}
      <div className="relative z-10 flex flex-wrap gap-2 mb-5">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => askQuestion(q)}
            className="px-3.5 py-1.5 rounded-xl text-xs font-medium border border-white/10 bg-white/[0.04] hover:bg-amber-500/15 hover:border-amber-300/40 hover:-translate-y-0.5 text-slate-300 transition-all duration-200 cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* MESSAGES */}
      {messages.length > 0 && (
        <div className="relative z-10 mb-5 space-y-3 max-h-64 overflow-y-auto rounded-2xl border border-white/10 bg-black/25 p-4">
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
                    : "bg-white/[0.07] text-slate-200 border border-white/10"
                }`}
              >
                {msg.role === "assistant" ? (
                  <TypewriterAnswer text={msg.text} />
                ) : (
                  msg.text
                )}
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
        className="relative z-10 flex gap-3"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question (e.g., What is the top performing category?)..."
          className="flex-1 rounded-2xl border border-white/10 bg-black/25 px-5 py-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-amber-300/40"
        />
        <motion.button
          type="submit"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.96 }}
          disabled={asking || !question.trim()}
          className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-500 text-white font-medium flex items-center gap-2 disabled:opacity-40 transition hover:opacity-90"
        >
          <FiSend />
          <span>{asking ? "Thinking..." : "Ask"}</span>
        </motion.button>
      </form>
    </SpotlightCard>
  );
}

export default AskDataSection;
