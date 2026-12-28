"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import AnimatedCharacter, { type CharacterRole } from "@/components/AnimatedCharacter";
import Lab from "@/components/lab/Lab";
import AskPortfolio from "@/components/site/AskPortfolio";
import BuildLog from "@/components/site/BuildLog";
import Companion from "@/components/site/Companion";
import Cursor from "@/components/site/Cursor";
import LangSwitch from "@/components/site/LangSwitch";
import ModeDial from "@/components/site/ModeDial";
import Path from "@/components/site/Path";
import ProjectsShowcase from "@/components/site/ProjectsShowcase";
import Recruiter from "@/components/site/Recruiter";
import Secrets from "@/components/site/Secrets";
import Skills from "@/components/site/Skills";
import { education, jobs, profile, type Lang } from "@/content/site";
import { emit } from "@/lib/bus";
import { LangProvider, useLang } from "@/lib/i18n";
import { startAnalytics, trackOpen } from "@/lib/track";

/** The four roles and the idle state. `color` is the backdrop, and tints the whole page. */
const selves = [
  {
    id: "idle",
    tag: { en: "Idle", de: "Standby" },
    title: { en: "One person,\nfour modes.", de: "Eine Person,\nvier Modi." },
    sub: { en: "AI engineer, systems thinker, full-stack builder and researcher.", de: "KI-Ingenieurin, Systemdenkerin, Full-Stack-Entwicklerin und Forscherin." },
    color: "#f0452e",
    quote: { en: "Choose a mode and watch the figurine come to life.", de: "Wähl einen Modus und schau zu, wie die Figur lebendig wird." },
  },
  {
    id: "systems",
    tag: { en: "The systems thinker", de: "Die Systemdenkerin" },
    title: { en: "I see the\nwhole system.", de: "Ich sehe das\nganze System." },
    sub: { en: "Graph RAG, architecture, dependencies & decisions.", de: "Graph RAG, Architektur, Abhängigkeiten und Entscheidungen." },
    color: "#f7b526",
    quote:
      { en: "I enjoy the moment a vague organisational problem becomes a system you can reason about.", de: "Ich mag den Moment, in dem aus einem vagen Problem ein System wird, über das man nachdenken kann." },
  },
  {
    id: "ai",
    tag: { en: "The AI engineer", de: "Die KI-Ingenieurin" },
    title: { en: "I make AI\nuseful.", de: "Ich mache KI\nnützlich." },
    sub: { en: "RAG, LLMs, retrieval quality & grounded answers.", de: "RAG, LLMs, Retrieval-Qualität und belegte Antworten." },
    color: "#86b8f2",
    quote:
      { en: "A model is only impressive when someone can trust its answer in their real work.", de: "Ein Modell beeindruckt erst, wenn man seiner Antwort im Arbeitsalltag vertrauen kann." },
  },
  {
    id: "builder",
    tag: { en: "The full-stack builder", de: "Die Full-Stack-Entwicklerin" },
    title: { en: "I ship the\nentire loop.", de: "Ich liefere\nalles." },
    sub: { en: "Python to API to interface to deployment.", de: "Von Python über API und Oberfläche bis zum Deployment." },
    color: "#f49ac1",
    quote:
      { en: "I don’t stop at a notebook. I make the experience work from first click to final response.", de: "Ich höre nicht beim Notebook auf. Es muss vom ersten Klick bis zur Antwort funktionieren." },
  },
  {
    id: "researcher",
    tag: { en: "The researcher", de: "Die Forscherin" },
    title: { en: "I ask better\nquestions.", de: "Ich frage\ngenauer." },
    sub: { en: "NLP, evaluation, experiments & human context.", de: "NLP, Evaluation, Experimente und der Mensch dahinter." },
    color: "#5cb584",
    quote:
      { en: "Research taught me that a useful answer begins with asking a more precise question.", de: "Die Forschung hat mir gezeigt: Eine gute Antwort beginnt mit einer präziseren Frage." },
  },
] as const;

const roleOrder: CharacterRole[] = [
  "systems",
  "ai",
  "builder",
  "researcher",
];

/** Niharika's local time in Paderborn, so visitors know when she's awake. */
function PaderbornClock() {
  const { t } = useLang();
  const awake = t("awake", "wach");
  const asleep = t("probably asleep", "schläft wohl");
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = () => {
      const now = new Date();
      const clock = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Berlin",
      });
      const hour = Number(clock.slice(0, 2));
      const status = hour >= 8 && hour < 22 ? awake : asleep;
      setTime(`${clock}, ${status}`);
    };
    format();
    const id = window.setInterval(format, 30000);
    return () => window.clearInterval(id);
  }, [awake, asleep]);
  return <span suppressHydrationWarning>{time}</span>;
}

/** A headline in both languages. Line breaks are \n. */
function Headline({ en, de }: { en: string; de: string }) {
  const { t } = useLang();
  return (
    <h2>
      {t(en, de)
        .split("\n")
        .map((line, index) => (
          <Fragment key={index}>
            {index > 0 && <br />}
            {line}
          </Fragment>
        ))}
    </h2>
  );
}

type View = "full" | "recruiter";

/** Switches between the full site and recruiter mode. */
export default function Site({ initialView, initialLang }: { initialView: View; initialLang: Lang | null }) {
  const [view, setView] = useState<View>(initialView);

  useEffect(() => startAnalytics(), []);

  const show = (next: View) => {
    setView(next);
    const url = new URL(window.location.href);
    if (next === "recruiter") url.searchParams.set("view", "recruiter");
    else url.searchParams.delete("view");
    url.hash = "";
    window.history.replaceState(window.history.state, "", url);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <LangProvider initial={initialLang}>
      {view === "recruiter" ? <Recruiter onExit={() => show("full")} /> : <FullSite onRecruiter={() => show("recruiter")} />}
    </LangProvider>
  );
}

function FullSite({ onRecruiter }: { onRecruiter: () => void }) {
  const { lang, t, pick } = useLang();
  const [activeRole, setActiveRole] = useState<CharacterRole | null>(null);
  const heroRef = useRef<HTMLElement>(null);

  // Pointer position over the hero, -1..1. The figurine looks and leans towards it.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const px = useSpring(pointerX, { stiffness: 120, damping: 30 });
  const py = useSpring(pointerY, { stiffness: 120, damping: 30 });
  const nameX = useTransform(px, [-1, 1], [10, -10]);

  const { scrollYProgress: heroScroll } = useScroll({ target: heroRef, offset: ["start start", "end start"] });

  // Showroom mode: when nobody has touched the hero for a while, the figurine
  // goes through its modes on its own, like a shop display.
  const reduceMotion = useReducedMotion();
  const [showroom, setShowroom] = useState(false);
  const lastInteraction = useRef(0);
  const wake = () => {
    lastInteraction.current = Date.now();
    setShowroom(false);
  };

  useEffect(() => {
    if (reduceMotion) return;
    lastInteraction.current = Date.now();
    const id = window.setInterval(() => {
      const idle = Date.now() - lastInteraction.current > 9000;
      setShowroom(idle && heroScroll.get() < 0.2);
    }, 1000);
    return () => window.clearInterval(id);
  }, [reduceMotion, heroScroll]);

  useEffect(() => {
    if (!showroom) return;
    const id = window.setInterval(() => {
      // Glance somewhere new with each mode, so the figurine looks around.
      pointerX.set(Math.random() * 1.4 - 0.7);
      pointerY.set(Math.random() * 0.8 - 0.4);
      setActiveRole((current) => {
        const index = current === null ? -1 : roleOrder.indexOf(current);
        return roleOrder[(index + 1) % roleOrder.length];
      });
    }, 4500);
    return () => window.clearInterval(id);
  }, [showroom, pointerX, pointerY]);

  const activeIndex = activeRole === null ? 0 : roleOrder.indexOf(activeRole) + 1;
  const self = selves[activeIndex];

  // A new mode pulls a new roll of paper down over the old one.
  const [paper, setPaper] = useState<string>(selves[0].color);

  // Left and right arrow keys go through the four roles.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      if ((event.target as HTMLElement)?.closest?.("input, textarea, .terminal")) return;
      wake();
      setActiveRole((current) => {
        const index = current === null ? -1 : roleOrder.indexOf(current);
        if (event.key === "ArrowRight") return roleOrder[(index + 1) % roleOrder.length];
        return roleOrder[index <= 0 ? roleOrder.length - 1 : index - 1];
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const cv = `/cv.pdf?lang=${lang}`;
  const links = [
    [t("About", "Über mich"), "#about"],
    [t("Skills", "Skills"), "#skills"],
    [t("Work", "Erfahrung"), "#work"],
    [t("Projects", "Projekte"), "#projects"],
    [t("Lab", "Labor"), "#lab"],
    [t("Ask me", "Frag mich"), "#play"],
  ];

  return (
    <MotionConfig reducedMotion="user">
      <main className="site" style={{ "--paper": self.color } as React.CSSProperties}>
        <Cursor />

        <section
          className="hero"
          id="home"
          ref={heroRef}
          style={{ background: paper }}
          onMouseMove={(event) => {
            wake();
            const rect = event.currentTarget.getBoundingClientRect();
            pointerX.set(((event.clientX - rect.left) / rect.width - 0.5) * 2);
            pointerY.set(((event.clientY - rect.top) / rect.height - 0.5) * 2);
          }}
          onMouseLeave={() => {
            pointerX.set(0);
            pointerY.set(0);
          }}
        >
          <AnimatePresence initial={false}>
            {paper !== self.color && (
              <motion.div
                key={self.id}
                className="roll"
                style={{ background: self.color }}
                initial={{ y: "-104%" }}
                animate={{ y: 0 }}
                exit={{ opacity: 1, transition: { duration: 0 } }}
                transition={{ duration: 0.75, ease: [0.5, 0, 0.15, 1] }}
                onAnimationComplete={() => setPaper(self.color)}
                aria-hidden="true"
              />
            )}
          </AnimatePresence>
          <div className="sweep" aria-hidden="true" />

          <header>
            <nav aria-label={t("Main navigation", "Hauptnavigation")}>
              {links.map(([label, href]) => (
                <a key={href} href={href}>
                  {label}
                </a>
              ))}
            </nav>
            <div className="header-tools">
              <a href={cv} target="_blank" rel="noreferrer" onClick={() => trackOpen("view", "cv")}>
                CV
              </a>
              <button
                type="button"
                className="terminal-open"
                onClick={() => emit("terminal", true)}
                aria-label={t("Open the terminal", "Terminal öffnen")}
                title={t("Terminal (~ key)", "Terminal (Taste links neben der 1)")}
              >
                &gt;_
              </button>
              <LangSwitch />
              <button type="button" className="recruiter-toggle" onClick={onRecruiter}>
                {t("Recruiter? 30 seconds", "Recruiter? 30 Sekunden")}
              </button>
            </div>
          </header>

          <motion.h1 className="hero-name" style={{ x: nameX }}>
            Niharika<span className="sr"> Aggarwal</span>
          </motion.h1>

          <div className="hero-figure">
            <div className="floor-shadow" aria-hidden="true" />
            <AnimatedCharacter role={activeRole} lookX={px} lookY={py} />
          </div>

          <div className="hero-copy" aria-live={showroom ? "off" : "polite"}>
            <p className="hero-where">
              {profile.title}, Paderborn
              <br />
              <PaderbornClock />
            </p>
            <h2>
              {pick(self.title)
                .split("\n")
                .map((line) => (
                  <span key={line}>{line} </span>
                ))}
            </h2>
            <p>{pick(self.sub)}</p>
          </div>

          <div className="hero-side">
            <p className="hero-quote">{pick(self.quote)}</p>
            <ModeDial
              index={activeIndex}
              labels={t("Idle,Systems,AI,Builder,Research", "Standby,System,KI,Builder,Forschung").split(",")}
              colors={selves.map((entry) => entry.color)}
              onChange={(index) => {
                wake();
                setActiveRole(index === 0 ? null : roleOrder[index - 1]);
              }}
            />
          </div>
        </section>

        <section id="about" className="about">
          <Headline
            en={"The point is not AI.\nThe point is what it unlocks."}
            de={"Es geht nicht um KI.\nEs geht darum, was sie möglich macht."}
          />
          <div className="about-body">
            <img src="/about-face.gif" alt={t("Portrait of Niharika", "Porträt von Niharika")} width={1254} height={1254} draggable={false} />
            <div>
              <p>
                {t(
                  "I’m Niharika Aggarwal, an AI engineer and full-stack builder who is happiest at the intersection of hard technical problems and clear human experiences.",
                  "Ich bin Niharika Aggarwal, KI-Ingenieurin und Full-Stack-Entwicklerin. Am liebsten arbeite ich da, wo schwierige Technik auf klare Bedienung trifft.",
                )}
              </p>
              <p>
                {t(
                  "From industrial manufacturing to safety research, I make systems that surface useful knowledge from messy reality.",
                  "Von der industriellen Fertigung bis zur Sicherheitsforschung baue ich Systeme, die aus unordentlicher Realität nützliches Wissen machen.",
                )}
              </p>
              <a className="button" href={`mailto:${profile.email}`}>
                {t("Let’s work together", "Lass uns zusammenarbeiten")}
              </a>
            </div>
          </div>
          <figure className="about-name">
            <span lang="hi">निहारिका</span>
            <figcaption>{t("My name in Hindi. It means nebula.", "Mein Name auf Hindi. Er bedeutet Sternennebel.")}</figcaption>
          </figure>
        </section>

        <section className="skills" id="skills">
          <Headline
            en={"I don’t have a “stack.”\nI have a repertoire."}
            de={"Ich habe keinen „Stack“.\nIch habe ein Repertoire."}
          />
          <Skills />
        </section>

        <section className="work" id="work">
          <Headline en={"My path isn’t linear.\nIt’s connected."} de={"Mein Weg ist nicht gerade.\nEr ist vernetzt."} />
          <p className="intro">
            {t(
              "Each role gave me a new way to see the same thing: the real work is translating between people, data and systems.",
              "Jede Station hat mir dasselbe neu gezeigt: Die eigentliche Arbeit ist das Übersetzen zwischen Menschen, Daten und Systemen.",
            )}
          </p>
          <Path />
          <div className="job-list">
            {jobs.map((job) => (
              <article key={job.id}>
                <h3>{job.company}</h3>
                <div>
                  <b>{pick(job.role)}</b>
                  <p>{pick(job.description)}</p>
                  <p className="job-foot">
                    <span>{job.date.replace(" — ", " – ")}</span>
                    {job.certificate && (
                      <a
                        href={job.certificate}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackOpen("view", `certificate-${job.id}`)}
                        aria-label={t(`Open the ${job.company} certificate (PDF)`, `Zeugnis von ${job.company} öffnen (PDF)`)}
                      >
                        {t("Certificate", "Zeugnis")}
                      </a>
                    )}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="projects" id="projects">
          <Headline en={"Proof, not posturing."} de={"Beweise statt Behauptungen."} />
          <ProjectsShowcase />
        </section>

        <section className="lab" id="lab">
          <Headline en={"Don’t read it. Run it."} de={"Nicht lesen. Ausprobieren."} />
          <p className="intro">
            {t(
              "Three small versions of what I build. No videos, no screenshots: everything here computes in your browser.",
              "Drei kleine Versionen von dem, was ich baue. Keine Videos, keine Screenshots: Alles hier rechnet in deinem Browser.",
            )}
          </p>
          <Lab />
        </section>

        <section className="play" id="play">
          <Headline en={"Ask my portfolio."} de={"Frag mein Portfolio."} />
          <p className="intro">
            {t(
              "Ask anything a recruiter or engineer would. My AI version answers from my CV and projects only, shows which part it used, and says so when it doesn’t know.",
              "Frag, was du im Vorstellungsgespräch fragen würdest. Meine KI-Version antwortet nur aus meinem Lebenslauf und meinen Projekten, zeigt ihre Quellen und sagt, wenn sie etwas nicht weiß.",
            )}
          </p>
          <AskPortfolio />
        </section>

        <section className="log" id="log">
          <Headline en={"What I’m up to right now."} de={"Was ich gerade mache."} />
          <BuildLog />
        </section>

        <section className="education" id="education">
          <Headline en={"Curious by default."} de={"Neugierig aus Prinzip."} />
          <div className="edu-list">
            {education.map((entry) => (
              <article key={entry.date}>
                <p>{entry.date.replace(" — ", " – ")}</p>
                <h3>{pick(entry.degree)}</h3>
                <p>{pick(entry.detail).replaceAll(" · ", ", ")}</p>
              </article>
            ))}
          </div>
        </section>

        <footer id="contact">
          <h2>{t("Ready for the next interesting problem.", "Bereit für das nächste spannende Problem.")}</h2>
          <a className="footer-mail" href={`mailto:${profile.email}`}>
            {profile.email.split("@")[0]}
            <wbr />@{profile.email.split("@")[1]}
          </a>
          <div>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a href={profile.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={cv} target="_blank" rel="noreferrer" onClick={() => trackOpen("view", "cv")}>
              {t("CV (PDF)", "Lebenslauf (PDF)")}
            </a>
            <button type="button" onClick={() => emit("terminal", true)} title="~">
              Terminal
            </button>
          </div>
        </footer>

        <Companion />
        <Secrets onRecruiter={onRecruiter} />
      </main>
    </MotionConfig>
  );
}
