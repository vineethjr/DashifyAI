import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export const CHAPTERS = [
  { roman: "I", title: "Overture", line: "Load a spreadsheet and the lights come up on your data." },
  { roman: "II", title: "The Numbers", line: "Every metric, health check and warning sign, held in frame." },
  { roman: "III", title: "The Picture", line: "Pick an axis and watch the story take shape across each measure." },
  { roman: "IV", title: "The Cut", line: "Pivots and observations that trim the data down to what matters." },
  { roman: "V", title: "Dialogue", line: "Ask your dataset a question and get a plain answer back." },
  { roman: "VI", title: "The Edit Room", line: "Change any cell and the whole film re-renders around it." },
];

function Word({ word, progress, range }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <motion.span style={{ opacity, y }} className="inline-block mr-[0.28em]">
      {word}
    </motion.span>
  );
}

/** Words light up one by one as the line scrolls into the middle of the frame. */
function ScrollWords({ text, className = "" }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 88%", "start 45%"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
      ))}
    </p>
  );
}

export default function Chapter({ index, onActive, children }) {
  const ref = useRef(null);
  const meta = CHAPTERS[index];

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && onActive?.(index),
      { rootMargin: "-40% 0px -40% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [index, onActive]);

  return (
    <section ref={ref} className="relative py-20 md:py-28">
      <header className="mx-auto mb-14 max-w-2xl text-center">
        <p className="font-display italic text-amber-300/80 text-lg">Chapter {meta.roman}</p>
        <h2 className="mt-1 font-display text-5xl md:text-7xl font-light tracking-tight text-amber-50">
          {meta.title}
        </h2>
        <ScrollWords
          text={meta.line}
          className="mt-6 font-display text-xl md:text-2xl leading-relaxed text-slate-300"
        />
      </header>
      {children}
    </section>
  );
}
