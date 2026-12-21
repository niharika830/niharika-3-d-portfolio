"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

type Job = { date: string; company: string; role: string; description: string };
type Project = { number: string; title: string; description: string; technologies: string; result: string };
type Skill = { name: string; items: readonly string[] | string[]; color: string };

type Chunk = {
  id: string;
  source: string;
  label: string;
  say: string;
  terms: Set<string>;
};

type Stage = "idle" | "embedding" | "retrieving" | "answering" | "done";

const STOP = new Set(
  "a an and are as at be by can do does for from have how i in is it me my of on or so tell the to was what where which who why with you your about did any".split(" "),
);

// A tiny synonym table so natural questions still land on the right chunks.
const SYNONYMS: Record<string, string[]> = {
  build: ["make", "create", "ship", "develop", "systems"],
  impact: ["result", "results", "faster", "minutes", "cut", "time", "grade"],
  worked: ["work", "job", "jobs", "experience", "company", "role", "career"],
  work: ["job", "experience", "company", "role"],
  stack: ["tools", "toolkit", "skills", "tech", "technologies"],
  skills: ["toolkit", "stack", "tools"],
  thesis: ["master", "masters", "graph", "gen-eamlytics"],
  study: ["education", "degree", "university", "studied"],
  studied: ["education", "degree", "university"],
  education: ["degree", "university", "msc", "btech"],
  contact: ["email", "hire", "reach", "mail"],
  hire: ["contact", "email", "available"],
  ai: ["llm", "rag", "genai", "nlp"],
  rag: ["retrieval", "llm", "graph"],
  projects: ["project", "built"],
};

function tokenize(text: string) {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .split(/[^a-z0-9+-]+/)
    .filter((word) => word.length > 1 && !STOP.has(word));
}

function expand(words: string[]) {
  const out = new Set(words);
  for (const word of words) for (const extra of SYNONYMS[word] ?? []) out.add(extra);
  return out;
}

function buildChunks(jobs: Job[], projects: Project[], skills: Skill[]): Chunk[] {
  const chunk = (id: string, source: string, label: string, say: string, tags: string) => ({
    id,
    source,
    label,
    say,
    terms: new Set([...tokenize(`${label} ${say}`), ...tokenize(tags)]),
  });

  return [
    chunk(
      "about",
      "ABOUT",
      "What I build",
      "I build AI systems that turn fragmented information into fast, trustworthy decisions, then make them feel simple enough to use.",
      "build make do work genai full-stack engineer who are",
    ),
    ...projects.map((project) =>
      chunk(
        `project-${project.number}`,
        `PROJECT ${project.number}`,
        project.title,
        `${project.title}: ${project.description} Built with ${project.technologies.replaceAll(" · ", ", ")}. Result: ${project.result}.`,
        `project projects built impact result ${project.number === "01" ? "thesis master masters" : ""}`,
      ),
    ),
    ...jobs.map((job, index) =>
      chunk(
        `job-${index}`,
        `EXPERIENCE 0${index + 1}`,
        job.company,
        `At ${job.company} (${job.date.replace(" — ", "–")}) I worked as ${job.role}. ${job.description}`,
        "worked work job experience company role career",
      ),
    ),
    ...skills.map((skill) =>
      chunk(
        `skill-${skill.name}`,
        "TOOLKIT",
        `${skill.name} toolkit`,
        `For ${skill.name.toLowerCase()} I reach for ${skill.items.join(", ")}.`,
        "stack tools toolkit skills tech technologies",
      ),
    ),
    chunk(
      "education",
      "EDUCATION",
      "Education",
      "I’m doing an M.Sc. in Computer Science at Universität Paderborn (AI & Software Engineering), after a B.Tech. in Information Technology from GGSIP University.",
      "study studied education degree university msc btech",
    ),
    chunk(
      "contact",
      "CONTACT",
      "Get in touch",
      "The quickest way to reach me is niharikaaggarwal7@gmail.com. I’m ready for the next interesting problem.",
      "contact email hire reach available mail",
    ),
  ];
}

function retrieve(query: string, chunks: Chunk[]) {
  const words = tokenize(query);
  const terms = expand(words);
  const scored = chunks.map((chunk) => {
    let hits = 0;
    for (const term of terms) if (chunk.terms.has(term)) hits += words.includes(term) ? 1 : 0.5;
    const score = terms.size ? hits / Math.sqrt(terms.size * 6) : 0;
    return { chunk, score: Math.min(0.99, score) };
  });
  scored.sort((a, b) => b.score - a.score);
  return { words, ranking: scored };
}

const PRESETS = [
  "What do you build?",
  "Tell me about your thesis",
  "What impact have your projects had?",
  "Where have you worked?",
  "What’s in your AI stack?",
];

const THRESHOLD = 0.18;

export default function AskPortfolio({
  jobs,
  projects,
  skills,
}: {
  jobs: Job[];
  projects: Project[];
  skills: Skill[];
}) {
  const chunks = useMemo(() => buildChunks(jobs, projects, skills), [jobs, projects, skills]);
  const [query, setQuery] = useState("");
  const [asked, setAsked] = useState("");
  const [stage, setStage] = useState<Stage>("idle");
  const [result, setResult] = useState<ReturnType<typeof retrieve> | null>(null);
  const [typed, setTyped] = useState("");
  const timers = useRef<number[]>([]);

  const top = useMemo(
    () => (result ? result.ranking.filter((entry) => entry.score >= THRESHOLD).slice(0, 3) : []),
    [result],
  );
  const answer = useMemo(() => {
    if (!result) return "";
    if (!top.length)
      return "I couldn’t find grounded context for that, so I won’t make something up. Try asking about my projects, experience, toolkit or education.";
    const [best, ...rest] = top;
    return rest.length
      ? `${best.chunk.say} Also relevant: ${rest.map((entry) => entry.chunk.label).join(" and ")}.`
      : best.chunk.say;
  }, [result, top]);

  const clear = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };
  useEffect(() => clear, []);

  const ask = (text: string) => {
    const question = text.trim();
    if (!question) return;
    clear();
    setAsked(question);
    setQuery("");
    setTyped("");
    setResult(retrieve(question, chunks));
    setStage("embedding");
    timers.current.push(window.setTimeout(() => setStage("retrieving"), 900));
    timers.current.push(window.setTimeout(() => setStage("answering"), 2300));
  };

  // Type the answer out once retrieval is done.
  useEffect(() => {
    if (stage !== "answering") return;
    let index = 0;
    const id = window.setInterval(() => {
      index += 2;
      setTyped(answer.slice(0, index));
      if (index >= answer.length) {
        window.clearInterval(id);
        setStage("done");
      }
    }, 14);
    return () => window.clearInterval(id);
  }, [stage, answer]);

  const reset = () => {
    clear();
    setStage("idle");
    setResult(null);
    setAsked("");
    setTyped("");
  };

  const showScores = stage === "retrieving" || stage === "answering" || stage === "done";
  const scoreFor = (id: string) => result?.ranking.find((entry) => entry.chunk.id === id)?.score ?? 0;
  const isTop = (id: string) => top.some((entry) => entry.chunk.id === id);
  // Show the six most relevant chunks plus a few others as the "index".
  const visible = result ? result.ranking.slice(0, 8).map((entry) => entry.chunk) : chunks.slice(0, 8);

  return (
    <div className="ask">
      <div className="ask-input">
        <label htmlFor="ask-q">01 / DROP A QUESTION</label>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            ask(query);
          }}
        >
          <input
            id="ask-q"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ask anything about Niharika…"
            autoComplete="off"
            data-cursor="Type"
          />
          <button type="submit" data-cursor="Ask">
            ASK <b>↗</b>
          </button>
        </form>
        <div className="ask-presets">
          {PRESETS.map((preset) => (
            <button key={preset} type="button" onClick={() => ask(preset)}>
              {preset}
            </button>
          ))}
        </div>

        <div className="ask-pipeline" aria-hidden="true">
          {(["embedding", "retrieving", "answering"] as const).map((step, index) => {
            const order = ["idle", "embedding", "retrieving", "answering", "done"];
            const reached = order.indexOf(stage) >= order.indexOf(step);
            const active = stage === step;
            return (
              <span key={step} className={`${reached ? "reached" : ""} ${active ? "active" : ""}`}>
                0{index + 1} {step === "embedding" ? "EMBED" : step === "retrieving" ? "RETRIEVE" : "GROUND"}
              </span>
            );
          })}
        </div>
      </div>

      <div className="ask-index">
        <label>02 / KNOWLEDGE INDEX</label>
        <AnimatePresence>
          {stage === "embedding" && result && (
            <motion.div className="ask-tokens" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {(result.words.length ? result.words : ["…"]).map((word, index) => (
                <motion.span
                  key={`${word}-${index}`}
                  initial={{ y: 20, opacity: 0, scale: 0.6 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.08, type: "spring", stiffness: 400, damping: 18 }}
                >
                  {word}
                  <i>[{(((word.charCodeAt(0) * 37) % 97) / 100).toFixed(2)}]</i>
                </motion.span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div className={`ask-chunks${stage === "retrieving" ? " scanning" : ""}`} layout>
          {visible.map((chunk) => {
            const score = scoreFor(chunk.id);
            const hit = showScores && isTop(chunk.id);
            const dim = showScores && !hit;
            return (
              <motion.div
                layout
                key={chunk.id}
                className={`ask-chunk${hit ? " hit" : ""}${dim ? " dim" : ""}`}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
              >
                <small>{chunk.source}</small>
                <strong>{chunk.label}</strong>
                <div className="ask-score">
                  <motion.i
                    initial={false}
                    animate={{ scaleX: showScores ? score : 0 }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <em>{showScores ? score.toFixed(2) : "—"}</em>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      <div className={`ask-answer${stage === "idle" ? "" : " running"}`} aria-live="polite">
        <label>03 / GROUNDED RESPONSE</label>
        {stage === "idle" ? (
          <p className="ask-wait">
            Waiting for a question.
            <br />
            The system is warm.
          </p>
        ) : (
          <>
            <p className="ask-q">“{asked}”</p>
            {stage === "embedding" || stage === "retrieving" ? (
              <p className="ask-thinking">
                {stage === "embedding" ? "Embedding the question" : "Searching the index"}
                <span className="dots" />
              </p>
            ) : (
              <strong>
                {typed}
                {stage === "answering" && <span className="caret" />}
              </strong>
            )}
            {stage === "done" && (
              <motion.div className="ask-sources" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <em>SOURCES: {top.length ? top.map((entry) => entry.chunk.source).join(" · ") : "NONE FOUND"}</em>
                <button type="button" onClick={reset}>
                  RESET ↺
                </button>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
