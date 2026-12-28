"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { L } from "@/content/site";
import { listen } from "@/lib/bus";
import { useLang } from "@/lib/i18n";

type Pose = "hello" | "think" | "read" | "explain" | "systems" | "build" | "wave";

/** What the figurine does and says in each section, top to bottom. */
const SCENES: { id: string; pose: Pose; line: L }[] = [
  { id: "about", pose: "hello", line: { en: "That’s me. The moving one, too.", de: "Das bin ich. Die Bewegte auch." } },
  { id: "skills", pose: "build", line: { en: "Pick a skill. I’ll show you where I used it.", de: "Wähl einen Skill. Ich zeig dir, wo ich ihn genutzt habe." } },
  { id: "work", pose: "explain", line: { en: "Every job here has a certificate.", de: "Zu jeder Stelle gibt es ein Zeugnis." } },
  { id: "projects", pose: "systems", line: { en: "The first one was my thesis.", de: "Das erste war meine Masterarbeit." } },
  { id: "lab", pose: "build", line: { en: "These really run. Break something!", de: "Die laufen wirklich. Mach was kaputt!" } },
  { id: "play", pose: "explain", line: { en: "Go on, ask me something.", de: "Na los, frag mich etwas." } },
  { id: "log", pose: "read", line: { en: "Taking notes as I go.", de: "Ich schreibe laufend mit." } },
  { id: "education", pose: "read", line: { en: "Still studying. Always, probably.", de: "Ich lerne noch. Vermutlich immer." } },
  { id: "contact", pose: "wave", line: { en: "Hi! Write to me?", de: "Hallo! Schreibst du mir?" } },
];

const THINKING: L = { en: "Hmm, let me check…", de: "Hm, ich schaue nach…" };
const KEY = "niharika-companion";

/**
 * A small figurine in the corner that follows the visitor down the page:
 * she changes pose per section, thinks while the chat works and waves at the end.
 */
export default function Companion() {
  const { t, pick } = useLang();
  const [scene, setScene] = useState(-1);
  const [thinking, setThinking] = useState(false);
  const [talking, setTalking] = useState(false);
  // Null until the visitor's earlier choice is read.
  const [hidden, setHidden] = useState<boolean | null>(null);

  useEffect(() => setHidden(window.sessionStorage.getItem(KEY) === "off"), []);
  useEffect(() => listen("thinking", setThinking), []);

  // The section crossing the middle of the screen is the one being read.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const middle = window.innerHeight * 0.55;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60;
      let current = -1;
      SCENES.forEach(({ id }, index) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top < middle) current = index;
      });
      setScene(atEnd ? SCENES.length - 1 : current);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  // She says her line once on arrival, then goes quiet.
  useEffect(() => {
    if (scene < 0) return;
    setTalking(true);
    const timer = window.setTimeout(() => setTalking(false), 4200);
    return () => window.clearTimeout(timer);
  }, [scene]);

  const rest = (off: boolean) => {
    setHidden(off);
    setTalking(!off);
    window.sessionStorage.setItem(KEY, off ? "off" : "on");
  };

  const visible = hidden === false && scene >= 0;
  const current = SCENES[Math.max(scene, 0)];
  const pose: Pose = thinking ? "think" : current.pose;
  const line = thinking ? THINKING : current.line;
  const image = pose === "wave" ? "/companion/wave-body.webp" : `/companion/${pose}.webp`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          key="figure"
          className={`companion at-${current.id}`}
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          exit={{ y: "110%" }}
          transition={{ type: "spring", stiffness: 220, damping: 26 }}
          aria-label={t("Figurine", "Figur")}
        >
          <AnimatePresence>
            {(talking || thinking) && (
              <motion.p
                key={line.en}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                {pick(line)}
              </motion.p>
            )}
          </AnimatePresence>
          <button type="button" className="companion-figure" onClick={() => setTalking(true)} aria-label={t("Say something", "Sag etwas")}>
            <AnimatePresence initial={false}>
              <motion.span
                key={pose}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28 }}
              >
                <img src={image} alt="" draggable={false} />
                {pose === "wave" && <img className="companion-arm" src="/companion/wave-arm.webp" alt="" draggable={false} />}
              </motion.span>
            </AnimatePresence>
          </button>
          <button
            type="button"
            className="companion-close"
            aria-label={t("Hide the figurine", "Figur ausblenden")}
            onClick={() => rest(true)}
          >
            ×
          </button>
        </motion.aside>
      )}
      {hidden && scene >= 0 && (
        <motion.button
          key="back"
          type="button"
          className={`companion-back at-${current.id}`}
          initial={{ y: "120%" }}
          animate={{ y: 0 }}
          exit={{ y: "120%" }}
          transition={{ duration: 0.25 }}
          onClick={() => rest(false)}
          aria-label={t("Bring the figurine back", "Figur zurückholen")}
          title={t("Bring me back", "Hol mich zurück")}
        >
          <img src="/companion/hello.webp" alt="" draggable={false} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
