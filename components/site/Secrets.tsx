"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { jobs, profile, projects, skillGroups } from "@/content/site";
import { emit, listen } from "@/lib/bus";
import { useLang } from "@/lib/i18n";
import { trackOpen } from "@/lib/track";

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const BOTS = ["a", "b", "c"].map((name) => `/figure/niharika-ai-engineer-bot-${name}.png`);

const typing = (target: EventTarget | null) => target instanceof Element && target.closest("input, textarea, [contenteditable]") !== null;

/** Things to find: a terminal behind the ~ key, and a robot shower behind the Konami code. */
export default function Secrets({ onRecruiter }: { onRecruiter: () => void }) {
  const [open, setOpen] = useState(false);
  const [shower, setShower] = useState(0);
  const progress = useRef(0);

  useEffect(() => listen("terminal", () => setOpen(true)), []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (typing(event.target) || event.metaKey || event.ctrlKey) return;

      // "Backquote" is the key left of 1, which also covers German keyboards (^).
      if (event.key === "~" || event.key === "`" || event.code === "Backquote") {
        event.preventDefault();
        setOpen((current) => !current);
        return;
      }
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      progress.current = key === KONAMI[progress.current] ? progress.current + 1 : key === KONAMI[0] ? 1 : 0;
      if (progress.current === KONAMI.length) {
        progress.current = 0;
        setShower(Date.now());
        trackOpen("view", "konami");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <AnimatePresence>
        {open && <Terminal onClose={() => setOpen(false)} onRecruiter={onRecruiter} onBots={() => setShower(Date.now())} />}
      </AnimatePresence>
      {shower > 0 && <BotShower key={shower} onDone={() => setShower(0)} />}
    </>
  );
}

function BotShower({ onDone }: { onDone: () => void }) {
  const { t } = useLang();
  const reduceMotion = useReducedMotion();
  const [bots] = useState(() =>
    Array.from({ length: reduceMotion ? 0 : 26 }, (_, i) => ({
      src: BOTS[i % 3],
      left: Math.random() * 96,
      size: 50 + Math.random() * 80,
      delay: Math.random() * 2.2,
      spin: Math.random() * 500 - 250,
    })),
  );
  useEffect(() => {
    const timer = window.setTimeout(onDone, 6000);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div className="bot-shower" role="status">
      {bots.map((bot, index) => (
        <motion.img
          key={index}
          src={bot.src}
          alt=""
          style={{ left: `${bot.left}%`, width: bot.size }}
          initial={{ y: "-30vh", rotate: 0 }}
          animate={{ y: "120vh", rotate: bot.spin }}
          transition={{ delay: bot.delay, duration: 3, ease: "easeIn" }}
        />
      ))}
      <p>{t("Agents deployed", "Agenten gestartet")}</p>
    </div>
  );
}

function Terminal({ onClose, onRecruiter, onBots }: { onClose: () => void; onRecruiter: () => void; onBots: () => void }) {
  const { lang, setLang, t, pick } = useLang();
  const [lines, setLines] = useState<{ text: string; input?: boolean }[]>([
    { text: t("niharika-os 1.0. Type “help” to look around.", "niharika-os 1.0. Tippe „help“, um dich umzusehen.") },
  ]);
  const [value, setValue] = useState("");
  const history = useRef<string[]>([]);
  const cursor = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    input.current?.focus();
    trackOpen("view", "terminal");
  }, []);
  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [lines]);

  const jump = (id: string) => {
    onClose();
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const run = (raw: string): string | null => {
    const [command = "", ...rest] = raw.trim().split(/\s+/);
    const argument = rest.join(" ");
    switch (command.toLowerCase()) {
      case "":
        return "";
      case "help":
        return t(
          "whoami            who is this\nls                list projects\ncat <project>     read about one, e.g. cat ai4se\njobs              where I worked\nskills            what I use\nask <question>    ask my AI version\nopen <section>    about, work, projects, lab, log, contact\ncv                open the CV\nrecruiter         the 30-second view\nlang de           auf Deutsch\nclear, exit",
          "whoami            wer ist das\nls                Projekte auflisten\ncat <projekt>     mehr lesen, z. B. cat ai4se\njobs              wo ich gearbeitet habe\nskills            womit ich arbeite\nask <frage>       frag meine KI-Version\nopen <abschnitt>  about, work, projects, lab, log, contact\ncv                Lebenslauf öffnen\nrecruiter         die 30-Sekunden-Ansicht\nlang en           in English\nclear, exit",
        );
      case "whoami":
        return `${profile.name}, ${profile.title}\n${pick(profile.location)}\n${pick(profile.availability)}`;
      case "ls":
        return projects.map((project) => `${project.slug.padEnd(22)}${pick(project.description)}`).join("\n");
      case "cat": {
        const project = argument && projects.find((entry) => entry.slug.startsWith(argument.toLowerCase()));
        if (!project) return t("cat: no such project. Try ls.", "cat: Projekt nicht gefunden. Versuch ls.");
        trackOpen("project", project.slug);
        return [project.title, pick(project.context), ...project.bullets.map((bullet) => `- ${pick(bullet)}`)].join("\n");
      }
      case "jobs":
        return jobs.map((job) => `${job.date}  ${job.company}, ${pick(job.role)}`).join("\n");
      case "skills":
        return skillGroups.map((group) => `${pick(group.name)}: ${group.items.join(", ")}`).join("\n");
      case "ask":
        if (!argument) return t("ask: what would you like to know?", "ask: Was möchtest du wissen?");
        jump("play");
        emit("ask", argument);
        return null;
      case "open":
      case "cd": {
        const id = argument.toLowerCase() === "chat" ? "play" : argument.toLowerCase();
        if (!id || !document.getElementById(id)) return t("open: no such section.", "open: Abschnitt nicht gefunden.");
        jump(id);
        return null;
      }
      case "cv":
        window.open(`/cv.pdf?lang=${lang}`, "_blank", "noopener");
        return t("Opening the CV.", "Lebenslauf wird geöffnet.");
      case "recruiter":
        onClose();
        onRecruiter();
        return null;
      case "lang":
        if (argument !== "de" && argument !== "en") return "lang de | lang en";
        setLang(argument);
        return argument === "de" ? "Sprache: Deutsch" : "Language: English";
      case "sudo":
        return /hire/i.test(argument)
          ? t(`Permission granted. Next step: ${profile.email}`, `Zugriff erlaubt. Nächster Schritt: ${profile.email}`)
          : t("Nice try. The only sudo that works here is “sudo hire niharika”.", "Netter Versuch. Hier geht nur „sudo hire niharika“.");
      case "bots":
        onBots();
        return t("Releasing the robots.", "Die Roboter kommen.");
      case "rm":
        return t("Absolutely not.", "Auf keinen Fall.");
      case "clear":
        setLines([]);
        return null;
      case "exit":
      case "quit":
        onClose();
        return null;
      default:
        return t(`${command}: command not found. Try help.`, `${command}: Befehl nicht gefunden. Versuch help.`);
    }
  };

  const submit = () => {
    const raw = value;
    setValue("");
    if (raw.trim()) history.current.push(raw);
    cursor.current = history.current.length;
    const output = run(raw);
    if (output === null) return;
    setLines((current) => [...current, { text: raw, input: true }, ...(output ? [{ text: output }] : [])]);
  };

  return (
    <motion.div
      className="terminal"
      role="dialog"
      aria-label="Terminal"
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 320, damping: 34 }}
      onClick={() => !window.getSelection()?.toString() && input.current?.focus()}
    >
      <div className="terminal-top">
        <span>niharika@paderborn</span>
        <button type="button" onClick={onClose} aria-label={t("Close terminal", "Terminal schließen")}>
          Esc
        </button>
      </div>
      <div className="terminal-screen" ref={screen} aria-live="polite">
        {lines.map((line, index) => (
          <pre key={index} className={line.input ? "typed" : ""}>
            {line.input ? `~ $ ${line.text}` : line.text}
          </pre>
        ))}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <label htmlFor="terminal-input">~ $</label>
          <input
            id="terminal-input"
            ref={input}
            value={value}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
              event.preventDefault();
              const step = event.key === "ArrowUp" ? -1 : 1;
              cursor.current = Math.max(0, Math.min(history.current.length, cursor.current + step));
              setValue(history.current[cursor.current] ?? "");
            }}
          />
        </form>
      </div>
    </motion.div>
  );
}
