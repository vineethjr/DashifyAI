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
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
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
          className="ml-0.5 inline-block h-3.5 w-1.5 align-middle bg-accent animate-pulse"
        />
      )}
    </span>
  );
}

function AskDataSection({ summary, apiBaseUrl }) {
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
    <SpotlightCard hoverLift={0} className="p-6">
      <div className="relative z-10 flex items-center gap-3 mb-5">
        <div className="flex size-9 items-center justify-center rounded-xl border border-border bg-surface-2 text-accent">
          <FiMessageSquare size={16} />
        </div>
        <div>
          <h3 className="text-base font-semibold text-fg">Ask your data</h3>
          <p className="text-xs text-muted">
            Ask natural-language questions about your active dataset
          </p>
        </div>
      </div>

      {/* Messages */}
      {messages.length > 0 && (
        <div className="relative z-10 mb-4 space-y-3 max-h-64 overflow-y-auto rounded-xl border border-border bg-bg/50 p-4">
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[82%] rounded-xl px-3.5 py-2 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-accent text-white"
                    : "border border-border bg-surface text-fg"
                }`}
              >
                {msg.role === "assistant" ? (
                  <TypewriterAnswer text={msg.text} />
                ) : (
                  msg.text
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          askQuestion(question);
        }}
        className="relative z-10 flex gap-2.5"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question (e.g., What is the top performing category?)..."
          className="flex-1 rounded-xl border border-border bg-surface-2 px-4 py-2.5 text-sm text-fg placeholder:text-muted outline-none transition focus:border-accent"
        />
        <button
          type="submit"
          disabled={asking || !question.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:opacity-90 disabled:opacity-40 cursor-pointer"
        >
          <FiSend size={14} />
          <span>{asking ? "Thinking..." : "Ask"}</span>
        </button>
      </form>

      {/* Suggested chips under input */}
      <div className="relative z-10 flex flex-wrap gap-2 mt-3">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => askQuestion(q)}
            className="rounded-full border border-border bg-surface-2 px-3 py-1 text-xs font-medium text-muted transition hover:border-accent/40 hover:text-fg cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>
    </SpotlightCard>
  );
}

export default AskDataSection;
