"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useLang } from "@/lib/i18n";

/** Ten example slides in two languages. */
const SLIDES = [
  { title: "Cost savings from predictive maintenance", body: "Unplanned downtime fell after sensors warned the team before a machine failed." },
  { title: "Kosteneinsparung in der Montage", body: "Weniger Nacharbeit senkt die Ausgaben pro Bauteil in der Fertigung." },
  { title: "Onboarding new employees", body: "A two-week plan with a mentor, tool access and a first small task." },
  { title: "Einarbeitung neuer Mitarbeitender", body: "Checkliste für die erste Woche, Ansprechpersonen und Schulungen." },
  { title: "Data protection for AI projects", body: "Remove personal information before training and document who has access." },
  { title: "Datenschutz bei KI-Anwendungen", body: "Personenbezogene Daten vor der Verarbeitung entfernen und Zugriffe regeln." },
  { title: "Robot safety on the shop floor", body: "Protective zones, emergency stops and yearly checks for every robot cell." },
  { title: "Energieverbrauch der Produktion", body: "Druckluft und Öfen verursachen den größten Teil des Strombedarfs." },
  { title: "Customer feedback, third quarter", body: "Buyers like the faster delivery but ask for clearer invoices." },
  { title: "Roadmap for the digital twin", body: "Start with one production line, then connect live machine data." },
];

/** Query expansion: guess words a good answer would contain, in both languages. */
const EXPAND: [RegExp, string][] = [
  [/cost|sav|money|budget|kosten|geld|spar/i, "cost savings kosteneinsparung ausgaben senken"],
  [/onboard|new (hire|employee|people)|einarbeit|neue? (mitarbeit|kolleg)/i, "onboarding new employees einarbeitung neuer mitarbeitender mentor"],
  [/privacy|gdpr|dsgvo|personal|protect|datenschutz/i, "data protection datenschutz personenbezogene daten personal information"],
  [/robot|safe|sicher|unfall|accident/i, "robot safety protective zones emergency stops"],
  [/energ|power|electric|strom/i, "energieverbrauch strombedarf produktion energy"],
  [/fail|broke|downtime|maint|ausfall|wartung/i, "predictive maintenance downtime machine failed sensors"],
  [/customer|client|complain|kund|beschwerd/i, "customer feedback buyers delivery invoices"],
];

const grams = (text: string) => {
  const counts = new Map<string, number>();
  for (const word of text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []) {
    const padded = ` ${word} `;
    for (let i = 0; i + 3 <= padded.length; i++) {
      const gram = padded.slice(i, i + 3);
      counts.set(gram, (counts.get(gram) ?? 0) + 1);
    }
  }
  return counts;
};

const docs = SLIDES.map((slide) => grams(`${slide.title} ${slide.body}`));
const frequency = new Map<string, number>();
docs.forEach((doc) => doc.forEach((_, gram) => frequency.set(gram, (frequency.get(gram) ?? 0) + 1)));

const weigh = (counts: Map<string, number>) => {
  const vector = new Map<string, number>();
  let length = 0;
  counts.forEach((count, gram) => {
    const weight = (1 + Math.log(count)) * Math.log(1 + SLIDES.length / (frequency.get(gram) ?? 0.5));
    vector.set(gram, weight);
    length += weight * weight;
  });
  return { vector, length: Math.sqrt(length) || 1 };
};
const index = docs.map(weigh);

/** Cosine similarity over three-letter chunks: a small stand-in for embeddings. */
function search(query: string) {
  const q = weigh(grams(query));
  return index.map((doc) => {
    let dot = 0;
    q.vector.forEach((weight, gram) => (dot += weight * (doc.vector.get(gram) ?? 0)));
    return dot / (q.length * doc.length);
  });
}

const words = (text: string) => (text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []) as string[];

export default function SearchDemo() {
  const { t } = useLang();
  const [query, setQuery] = useState("privacy rules");
  const [expand, setExpand] = useState(false);
  const [rerank, setRerank] = useState(false);

  const { hits, added } = useMemo(() => {
    const extra = expand ? EXPAND.filter(([pattern]) => pattern.test(query)).map(([, text]) => text).join(" ") : "";
    const scores = search(`${query} ${extra}`);
    if (rerank) {
      // Second pass: reward slides whose title covers the important words.
      const wanted = new Set(words(`${query} ${extra}`));
      SLIDES.forEach((slide, i) => {
        const title = words(slide.title);
        const covered = title.filter((word) => wanted.has(word)).length / title.length;
        scores[i] = scores[i] * 0.6 + covered * 0.4;
      });
    }
    return {
      added: extra,
      hits: SLIDES.map((slide, i) => ({ slide, score: scores[i] }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 5),
    };
  }, [query, expand, rerank]);

  return (
    <div className="lab-demo">
      <div className="lab-stage lab-search">
        <ol>
          {hits.map(({ slide, score }) => (
            <motion.li layout key={slide.title} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
              <div>
                <strong>{slide.title}</strong>
                <span>{slide.body}</span>
              </div>
              <em>{score.toFixed(2)}</em>
              <i style={{ transform: `scaleX(${Math.min(1, score)})` }} />
            </motion.li>
          ))}
        </ol>
      </div>
      <div className="lab-side">
        <p>
          {t(
            "Ten example slides, half of them German. Search them, then switch on the two tricks I used in the Slide Retrieval project.",
            "Zehn Beispielfolien, zur Hälfte auf Deutsch. Such darin und schalte dann die zwei Tricks aus dem Slide-Retrieval-Projekt dazu.",
          )}
        </p>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          maxLength={80}
          aria-label={t("Search the slides", "Folien durchsuchen")}
        />
        <div className="lab-chips">
          {["privacy rules", "power bill", "accident prevention"].map((sample) => (
            <button key={sample} type="button" onClick={() => setQuery(sample)}>
              {sample}
            </button>
          ))}
        </div>
        <div className="lab-toggle">
          <button type="button" aria-pressed={expand} onClick={() => setExpand(!expand)}>
            {t("Imagine the answer first", "Erst Antwort vorstellen")}
          </button>
          <button type="button" aria-pressed={rerank} onClick={() => setRerank(!rerank)}>
            {t("Rerank the best", "Beste neu sortieren")}
          </button>
        </div>
        <small>
          {added
            ? `${t("Also searching for:", "Sucht zusätzlich nach:")} ${added}`
            : t(
                "The first one is a tiny version of HyDE: it guesses words the right slide would use, in both languages.",
                "Der erste Trick ist ein Mini-HyDE: Er rät Wörter, die auf der richtigen Folie stehen würden, in beiden Sprachen.",
              )}
        </small>
      </div>
    </div>
  );
}
