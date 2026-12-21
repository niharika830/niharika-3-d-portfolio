"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import AnimatedCharacter, {
  type CharacterRole,
} from "@/components/AnimatedCharacter";
import Cursor from "@/components/site/Cursor";
import ScrollProgress from "@/components/site/ScrollProgress";
import Magnetic from "@/components/site/Magnetic";
import VelocityStrip from "@/components/site/VelocityStrip";
import { Reveal, Stagger, staggerItem } from "@/components/site/Reveal";
import ProjectsShowcase from "@/components/site/ProjectsShowcase";
import AskPortfolio from "@/components/site/AskPortfolio";
import ModeDial from "@/components/site/ModeDial";

const ease = [0.22, 1, 0.36, 1] as const;

const selves = [
  {
    id: "idle",
    tag: "00 / IDLE",
    title: "HELLO, I’M\nNIHARIKA.",
    sub: "AI engineer, systems thinker, full-stack builder and researcher.",
    color: "#e8e1d3",
    quote: "Choose a mode and watch the figurine come to life.",
    src: "/niharika-idle.png",
    motion: "idle-motion",
    eyeX: "50%",
    eyeY: "20.2%",
  },
  {
    id: "systems",
    tag: "01 / THE SYSTEMS THINKER",
    title: "I SEE THE\nWHOLE SYSTEM.",
    sub: "Graph RAG, architecture, dependencies & decisions.",
    color: "#d7ff3f",
    quote:
      "I enjoy the moment a vague organisational problem becomes a system you can reason about.",
    src: "/niharika-systems-thinker.png",
    motion: "systems-motion",
    eyeX: "50%",
    eyeY: "20.8%",
  },
  {
    id: "ai",
    tag: "02 / THE AI ENGINEER",
    title: "I MAKE AI\nUSEFUL.",
    sub: "RAG, LLMs, retrieval quality & grounded answers.",
    color: "#ff866d",
    quote:
      "A model is only impressive when someone can trust its answer in their real work.",
    src: "/niharika-ai-engineer.png",
    motion: "ai-motion",
    eyeX: "50%",
    eyeY: "20.5%",
  },
  {
    id: "builder",
    tag: "03 / THE FULL-STACK BUILDER",
    title: "I SHIP THE\nENTIRE LOOP.",
    sub: "Python to API to interface to deployment.",
    color: "#9fc5ff",
    quote:
      "I don’t stop at a notebook. I make the experience work from first click to final response.",
    src: "/niharika-fullstack-builder.png",
    motion: "builder-motion",
    eyeX: "49.5%",
    eyeY: "20.4%",
  },
  {
    id: "researcher",
    tag: "04 / THE RESEARCHER",
    title: "I ASK BETTER\nQUESTIONS.",
    sub: "NLP, evaluation, experiments & human context.",
    color: "#f3b4e7",
    quote:
      "Research taught me that a useful answer begins with asking a more precise question.",
    src: "/niharika-researcher.png",
    motion: "researcher-motion",
    eyeX: "50%",
    eyeY: "20.8%",
  },
] as const;

type ModeId = (typeof selves)[number]["id"];

const roleOrder: CharacterRole[] = [
  "systems",
  "ai",
  "builder",
  "researcher",
];


const skills = [
  {
    name: "LLM / RAG",
    items: [
      "Graph RAG",
      "HyDE",
      "Reranking",
      "Agentic AI",
      "MCP",
      "Fine-tuning",
      "RAGs",
    ],
    color: "#d7ff3f",
  },
  {
    name: "BUILD",
    items: [
      "Python",
      "FastAPI",
      "React",
      "TypeScript",
      "Vite",
      "Tailwind",
      "Node.js",
    ],
    color: "#ff866d",
  },
  {
    name: "DATA",
    items: [
      "Neo4j",
      "Qdrant",
      "MongoDB",
      "SQLite",
      "OCR",
      "Pandas",
      "SQL",
    ],
    color: "#9fc5ff",
  },
  {
    name: "SHIP",
    items: [
      "Docker",
      "Celery",
      "RabbitMQ",
      "vLLM",
      "Linux",
      "Git",
      "HPC",
    ],
    color: "#f3b4e7",
  },
];

const jobs = [
  {
    date: "02/2025 — NOW",
    company: "Fraunhofer IEM",
    // Put the PDF at public/certificates/fraunhofer-iem.pdf. Delete this line to hide the arrow.
    certificate: "/certificates/fraunhofer-iem.pdf",
    role: "Student Assistant · GenAI / Applied AI",
    description:
      "Built and deployed production-near GenAI applications. Owned retrieval, reranking, ingestion and full-stack experiences.",
  },
  {
    date: "08/2024 — 01/2025",
    company: "safety innovation center",
    // Put the PDF at public/certificates/safety-innovation-center.pdf. Delete this line to hide the arrow.
    certificate: "/certificates/safety-innovation-center.pdf",
    role: "Working Student · AI / NLP",
    description:
      "Converted safety and regulatory PDFs into structured data; fine-tuned LLMs and built trusted RAG pipelines.",
  },
  {
    date: "07/2023 — 09/2023",
    company: "Heinz Nixdorf Institute",
    // Put the PDF at public/certificates/heinz-nixdorf-institute.pdf. Delete this line to hide the arrow.
    certificate: "/certificates/heinz-nixdorf-institute.pdf",
    role: "Research Assistant",
    description:
      "Designed the UI/UX and recommendation logic for an MBSE model-recommendation project.",
  },
  {
    date: "06/2020 — 07/2020",
    company: "DRDO",
    // Put the PDF at public/certificates/drdo.pdf. Delete this line to hide the arrow.
    certificate: "/certificates/drdo.pdf",
    role: "Research Intern",
    description:
      "Built predictive analytics models for the Coronavirus Prediction System.",
  },
];

const projects = [
  {
    number: "01",
    title: "GEN-EAMLYTICS",
    description:
      "Graph RAG for prescriptive analytics in IoT manufacturing.",
    technologies: "Neo4j · FastAPI · React · OpenAI",
    result: "Master’s Thesis / Grade 1.7",
    stat: "1.7",
    statLabel: "MASTER’S THESIS GRADE",
  },
  {
    number: "02",
    title: "SLIDE RETRIEVAL",
    description:
      "Multilingual retrieval across presentation archives.",
    technologies: "Qdrant · vLLM · Celery · OCR",
    result: "45 → 15 min / 100 slide deck",
    stat: "3×",
    statLabel: "FASTER: 45 → 15 MIN PER 100-SLIDE DECK",
  },
  {
    number: "03",
    title: "PRODUCT INTELLIGENCE",
    description:
      "Bilingual RAG product explorer built for speed and clarity.",
    technologies: "Haystack · MongoDB · React · Docker",
    result: "8–10 min → under 30 sec",
    stat: "<30s",
    statLabel: "PER LOOKUP, DOWN FROM 8–10 MIN",
  },
  {
    number: "04",
    title: "AI4SE",
    description:
      "Requirements generation and systems engineering at team scale.",
    technologies: "LangChain · RAG · PlantUML · FastAPI",
    result: "Scrum Master / 18-person team",
    stat: "18",
    statLabel: "PERSON TEAM, LED AS SCRUM MASTER",
  },
];

const projectMarks = ["◉", "▥", "↯", "✳"];

function RoleScene({ mode }: { mode: ModeId }) {
  if (mode === "idle") {
    return <span className="idle-spark" aria-hidden="true" />;
  }

  if (mode === "systems") {
    return (
      <div className="systems-cloud" aria-hidden="true">
        <span className="node node-a" />
        <span className="node node-b" />
        <span className="node node-c" />
        <span className="system-line line-a" />
        <span className="system-line line-b" />
      </div>
    );
  }

  if (mode === "ai") {
    return null;
  }

  if (mode === "builder") {
    return (
      <div className="builder-terminal" aria-hidden="true">
        <span>&gt; npm run build</span>
        <span className="terminal-line">✓ deployed</span>
        <i />
      </div>
    );
  }

  return (
    <div className="research-strokes" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}

function AboutAnimatedFace() {
    return (
      <div className="about-face-wrap">
        <img
          src="/about-face.gif"
          alt="Animated portrait of Niharika"
          className="about-face-gif"
          draggable={false}
        />
      </div>
    );
  }

/**
 * The identity headline. Each mode change drops the old letters away and
 * rolls the new ones up from behind a mask, one after another.
 */
function KineticTitle({ text, id }: { text: string; id: string }) {
  const lines = text.split("\n");
  let charIndex = 0;
  return (
    <h1 aria-label={text.replace("\n", " ")}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={id} className="kinetic" aria-hidden="true">
          {lines.map((line, lineIndex) => (
            <Fragment key={`${id}-${lineIndex}`}>
              <span className="kinetic-line">
                {line.split(" ").map((word, wordIndex) => (
                  <Fragment key={`${id}-${lineIndex}-${wordIndex}`}>
                    {wordIndex > 0 && " "}
                    {/* Words stay whole so the browser never breaks inside one. */}
                    <span className="kinetic-word">
                      {word.split("").map((char) => {
                        const delay = charIndex++ * 0.022;
                        return (
                          <motion.span
                            key={`${id}-${charIndex}`}
                            className="kinetic-char"
                            initial={{ y: "105%", rotate: 8 }}
                            animate={{ y: "0%", rotate: 0, transition: { delay, duration: 0.6, ease } }}
                            exit={{ y: "-105%", rotate: -6, transition: { duration: 0.25, ease: "easeIn" } }}
                          >
                            {char}
                          </motion.span>
                        );
                      })}
                    </span>
                  </Fragment>
                ))}
              </span>
              {lineIndex < lines.length - 1 && <br />}
            </Fragment>
          ))}
        </motion.span>
      </AnimatePresence>
    </h1>
  );
}

/** Niharika's local time in Paderborn, so visitors know when she's awake. */
function PaderbornClock() {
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
      const status = hour >= 8 && hour < 22 ? "AWAKE" : "PROBABLY ASLEEP";
      setTime(`${clock} · ${status}`);
    };
    format();
    const id = window.setInterval(format, 30000);
    return () => window.clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{time}</span>;
}

type Flood = { key: number; x: number; y: number; color: string };

export default function Home() {
  const [activeRole, setActiveRole] =
    useState<CharacterRole | null>(null);
  const [activeSkill, setActiveSkill] = useState(0);
  const [flood, setFlood] = useState<Flood | null>(null);

  const heroRef = useRef<HTMLElement>(null);

  // Pointer position over the hero, -1..1, smoothed with springs so every
  // layer can follow it at its own depth without re-rendering React.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const px = useSpring(pointerX, { stiffness: 120, damping: 30 });
  const py = useSpring(pointerY, { stiffness: 120, damping: 30 });

  // Scroll progress through the hero, 0 at the top and 1 once it has left.
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // Depth layers: further away = smaller movement.
  const gridY = useTransform(heroScroll, [0, 1], [0, 120]);
  const giantX = useTransform(px, [-1, 1], [18, -18]);
  const giantY = useTransform(
    [py, heroScroll] as const,
    ([pointer, scroll]: number[]) => pointer * -10 + scroll * 380,
  );
  const labelX = useTransform(px, [-1, 1], [-5, 5]);
  const copyX = useTransform(px, [-1, 1], [-8, 8]);
  const copyY = useTransform(
    [py, heroScroll] as const,
    ([pointer, scroll]: number[]) => pointer * -4 - scroll * 160,
  );
  const quoteX = useTransform(px, [-1, 1], [12, -12]);
  const quoteY = useTransform(heroScroll, [0, 1], [0, -260]);
  const stageY = useTransform(heroScroll, [0, 1], [0, 220]);
  const stageScale = useTransform(heroScroll, [0, 1], [1, 0.82]);
  const fade = useTransform(heroScroll, [0, 0.7], [1, 0]);

  // Showroom mode: when nobody has touched the hero for a few seconds, the
  // figurine cycles through its four modes on its own, like a shop display.
  const reduceMotion = useReducedMotion();
  const [showroom, setShowroom] = useState(false);
  const lastInteraction = useRef(Date.now());
  const wake = () => {
    lastInteraction.current = Date.now();
    setShowroom(false);
  };

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => {
      const idle = Date.now() - lastInteraction.current > 6000;
      const heroVisible = heroScroll.get() < 0.35;
      setShowroom(idle && heroVisible);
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
    }, 3200);
    return () => window.clearInterval(id);
  }, [showroom, pointerX, pointerY]);

  const activeIndex =
    activeRole === null
      ? 0
      : roleOrder.indexOf(activeRole) + 1;

  const currentSelf = selves[activeIndex];
  const currentSkill = skills[activeSkill];
  const character = currentSelf;

  /** Paint a circle of the new mode's colour out from wherever it was chosen. */
  const floodFrom = (x: number, y: number, color: string) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    setFlood({ key: Date.now(), x: x - rect.left, y: y - rect.top, color });
  };

  /**
   * Change identity mode with the left and right arrow keys.
   * Idle is the initial state; arrow navigation cycles through the four roles.
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "ArrowRight" &&
        event.key !== "ArrowLeft"
      ) {
        return;
      }
      if ((event.target as HTMLElement)?.closest?.("input, textarea")) return;
      wake();

      const currentRoleIndex =
        activeRole === null
          ? -1
          : roleOrder.indexOf(activeRole);

      const nextIndex =
        event.key === "ArrowRight"
          ? (currentRoleIndex + 1) % roleOrder.length
          : currentRoleIndex <= 0
            ? roleOrder.length - 1
            : currentRoleIndex - 1;

      setActiveRole(roleOrder[nextIndex]);

      const rect = heroRef.current?.getBoundingClientRect();
      if (rect && rect.bottom > 0) {
        floodFrom(rect.left + rect.width / 2, rect.top + rect.height / 2, selves[nextIndex + 1].color);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeRole]);

  const handleHeroMouseMove = (
    event: React.MouseEvent<HTMLElement>,
  ) => {
    wake();
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width - 0.5) * 2);
    pointerY.set(((event.clientY - rect.top) / rect.height - 0.5) * 2);
  };

  const handleHeroMouseLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <MotionConfig reducedMotion="user">
    <main
      className="site"
      style={
        {
          "--accent": currentSelf.color,
        } as React.CSSProperties
      }
    >
      <Cursor />
      <ScrollProgress />

      <section
        className="hero sculpture"
        id="home"
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
      >
        <motion.div className="hero-grid" style={{ y: gridY }} />

        {/* Colour flood when the mode changes */}
        <AnimatePresence>
          {flood && (
            <motion.div
              key={flood.key}
              className="mode-flood"
              style={{ left: flood.x, top: flood.y, background: flood.color }}
              initial={{ scale: 0, opacity: 0.55 }}
              animate={{ scale: 1, opacity: 0 }}
              transition={{ duration: 1.1, ease }}
              onAnimationComplete={() => setFlood(null)}
              aria-hidden="true"
            />
          )}
        </AnimatePresence>

        <motion.header
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease }}
        >
          <a href="#home" className="wordmark" data-cursor="Top">
            NIHARIKA<span>.</span>
          </a>

          <nav aria-label="Main navigation">
            {[
              ["ABOUT", "#about"],
              ["SKILLS", "#skills"],
              ["WORK", "#work"],
              ["PROJECTS", "#projects"],
              ["PLAYGROUND", "#play"],
            ].map(([label, href]) => (
              <a key={href} href={href} className="roll-link">
                <span data-text={label}>{label}</span>
              </a>
            ))}
          </nav>

          <Magnetic strength={0.35}>
            <a
              className="sayhi"
              href="mailto:niharikaaggarwal7@gmail.com"
              data-cursor="Email"
            >
              SAY HELLO ↗
            </a>
          </Magnetic>
        </motion.header>

        <motion.div className="hero-label" style={{ x: labelX, opacity: fade }}>
          GENAI / AI ENGINEER
          <br />
          PADERBORN, GERMANY · <PaderbornClock />
        </motion.div>

        <motion.div className="hero-giant" style={{ x: giantX, y: giantY }} aria-hidden="true">
          {["NI", "HA", "RI", "KA"].map((pair, index) => (
            <Fragment key={pair}>
              <motion.span
                className="giant-line"
                initial={{ x: "-40%", opacity: 0 }}
                animate={{ x: "0%", opacity: 1 }}
                transition={{ duration: 1.4, delay: 0.1 + index * 0.12, ease }}
              >
                {pair}
              </motion.span>
              {index < 3 && <br />}
            </Fragment>
          ))}
        </motion.div>

        <motion.div className="identity-copy" style={{ x: copyX, y: copyY, opacity: fade }}>
          <AnimatePresence mode="wait">
            <motion.span
              key={currentSelf.tag}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.3 }}
            >
              {currentSelf.tag}
            </motion.span>
          </AnimatePresence>

          <KineticTitle text={currentSelf.title} id={currentSelf.id} />

          <AnimatePresence mode="wait">
            <motion.p
              key={currentSelf.sub}
              initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, filter: "blur(6px)" }}
              transition={{ duration: 0.4, delay: 0.15 }}
            >
              {currentSelf.sub}
            </motion.p>
          </AnimatePresence>
        </motion.div>

        {/* Outer layer handles scroll parallax; the stage inside keeps its CSS 3D tilt. */}
        <motion.div className="stage-parallax" style={{ y: stageY, scale: stageScale }}>
        <motion.div
          className="sculpture-stage"
          style={
            {
              "--px": px,
              "--py": py,
            } as unknown as React.CSSProperties
          }
        >
          <div className="shadow-plane" />
          <div className="chrome-ring ring-a" />
          <div className="chrome-ring ring-b" />

          <div className="museum-label">
            ONE PERSON / FOUR MODES
            <br />
            TURN THE DIAL ↗
          </div>

          <motion.div
            className="figurine-frame"
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            transition={{ duration: 1.2, delay: 0.35, ease }}
            data-cursor="Hi!"
          >
            <div className="frame-top">
              NIHARIKA
              <br />
              AGGARWAL
            </div>

            <div
              key={character.id}
              className={`character-scene mode-${character.id}`}
              style={
                {
                  "--eye-x": character.eyeX,
                  "--eye-y": character.eyeY,
                } as React.CSSProperties
              }
            >
              <AnimatedCharacter role={activeRole} lookX={px} lookY={py} />

              <RoleScene mode={character.id} />
            </div>

            <div className="frame-bottom">
              GENAI ENGINEER
              <br />
              FULL STACK BUILDER
            </div>
          </motion.div>

          {selves.slice(1).map((identity, roleIndex) => {
            const role = roleOrder[roleIndex];
            const isSelected = activeRole === role;

            return (
              <button
                type="button"
                key={identity.tag}
                className={[
                  "role",
                  "dial",
                  `role-${roleIndex}`,
                  isSelected ? "chosen" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                style={
                  {
                    "--chip": identity.color,
                    "--i": roleIndex,
                  } as React.CSSProperties
                }
                data-cursor={isSelected ? "Reset" : "Switch"}
                onClick={(event) => {
                  wake();
                  floodFrom(
                    event.clientX || event.currentTarget.getBoundingClientRect().left,
                    event.clientY || event.currentTarget.getBoundingClientRect().top,
                    isSelected ? selves[0].color : identity.color,
                  );
                  setActiveRole((currentRole) =>
                    currentRole === role ? null : role,
                  );
                }}
                aria-pressed={isSelected}
                aria-label={
                  isSelected
                    ? `Return ${
                        identity.tag.split(" / ")[1]
                      } to idle mode`
                    : `Select ${
                        identity.tag.split(" / ")[1]
                      }`
                }
              >
                <small>0{roleIndex + 1}</small>
                <strong>
                  {identity.tag.split(" / ")[1]}
                </strong>
                <i aria-hidden="true">
                  {isSelected ? "↺" : "↗"}
                </i>
              </button>
            );
          })}

          <div className="serial">
            N/A-2026
            <br />
            COLLECTOR’S EDITION
          </div>
        </motion.div>
        </motion.div>

        <motion.blockquote className="hero-quote" style={{ x: quoteX, y: quoteY, opacity: fade }}>
          <AnimatePresence mode="wait">
            <motion.span
              key={currentSelf.quote}
              initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(8px)" }}
              transition={{ duration: 0.45 }}
              style={{ display: "block" }}
            >
              “{currentSelf.quote}”
            </motion.span>
          </AnimatePresence>
        </motion.blockquote>

        <motion.div className="hero-dial" style={{ y: quoteY, opacity: fade }}>
          <ModeDial
            index={activeIndex}
            labels={["IDLE", "SYSTEMS", "AI", "BUILDER", "RESEARCH"]}
            colors={selves.map((self) => self.color)}
            onChange={(index) => {
              wake();
              setActiveRole(index === 0 ? null : roleOrder[index - 1]);
            }}
          />
        </motion.div>

        <motion.div className="hero-bottom" style={{ opacity: fade }}>
          <span className={showroom ? "showroom-on" : ""}>
            {showroom ? (
              <>
                <i className="showroom-dot" /> SHOWROOM MODE / MOVE YOUR CURSOR TO TAKE OVER
              </>
            ) : (
              "MOVE YOUR CURSOR / USE ← → / CHOOSE A MODE"
            )}
          </span>

          <a href="#about" className="enter-link">
            ENTER MY WORLD <span className="bob">↓</span>
          </a>
        </motion.div>
      </section>

      <section id="about" className="about">
        <div className="section-number">01 / ABOUT ME</div>

        <div className="about-intro">
          <Reveal>
            <h2>
              THE POINT IS
              <br />
              NOT <em>AI.</em>
              <br />
              THE POINT IS
              <br />
              WHAT IT
              <br />
              UNLOCKS.
            </h2>
          </Reveal>
          <Stagger className="about-copy">
            <motion.div variants={staggerItem}>
              <AboutAnimatedFace />
            </motion.div>

            <motion.p variants={staggerItem}>
              I’m Niharika Aggarwal, an AI engineer and full-stack builder who is
              happiest at the intersection of hard technical problems
              and clear human experiences.
            </motion.p>

            <motion.p variants={staggerItem}>
              From industrial manufacturing to safety research, I make
              systems that surface useful knowledge from messy reality.
            </motion.p>

            <motion.a variants={staggerItem} href="mailto:niharikaaggarwal7@gmail.com" data-cursor="Email">
              LET’S WORK TOGETHER <b>↗</b>
            </motion.a>
          </Stagger>
        </div>

        <div className="personal-strip" aria-hidden="true">
          <VelocityStrip>
            <div className="personal-strip-track">
              {[0, 1, 2, 3].map((copy) => (
                <span key={copy}>
                  GENAI / FULL STACK / RESEARCH / DESIGN / DEPLOY&nbsp;&nbsp;&nbsp;
                </span>
              ))}
            </div>
          </VelocityStrip>
        </div>
      </section>

      <section className="skills" id="skills">
        <div className="section-number">
          02 / MY TOOLKIT, IN CONTEXT
        </div>

        <div className="skills-layout">
          <Reveal>
            <h2>
              I DON’T HAVE
              <br />A “STACK.”
              <br />I HAVE A<br />
              <em>REPERTOIRE.</em>
            </h2>
          </Reveal>

          <motion.div
            className="skill-console"
            initial={{ opacity: 0, y: 60, rotate: 2 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, ease }}
          >
            <div
              className="skill-tabs"
              role="tablist"
              aria-label="Skill categories"
            >
              {skills.map((skillItem, index) => (
                <button
                  type="button"
                  role="tab"
                  key={skillItem.name}
                  aria-selected={activeSkill === index}
                  className={
                    activeSkill === index ? "on" : ""
                  }
                  style={
                    {
                      "--tone": skillItem.color,
                    } as React.CSSProperties
                  }
                  onClick={() => setActiveSkill(index)}
                >
                  0{index + 1}
                  <b>{skillItem.name}</b>
                </button>
              ))}
            </div>

            <motion.div
              className="skill-cloud"
              animate={{ backgroundColor: currentSkill.color }}
              transition={{ duration: 0.4 }}
            >
              <p>WHAT I REACH FOR WHEN I’M BUILDING</p>
              <AnimatePresence mode="wait">
                <motion.h3
                  key={currentSkill.name}
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  transition={{ duration: 0.3, ease }}
                >
                  {currentSkill.name}
                </motion.h3>
              </AnimatePresence>

              <div key={currentSkill.name}>
                {currentSkill.items.map((item, index) => (
                  <motion.span
                    key={item}
                    drag
                    dragSnapToOrigin
                    dragElastic={0.6}
                    whileDrag={{ scale: 1.15, zIndex: 3 }}
                    whileHover={{ y: -4, rotate: 0 }}
                    data-cursor="Drag"
                    initial={{ opacity: 0, y: 30, scale: 0.7, rotate: index % 2 ? -2 : 2 }}
                    animate={{ opacity: 1, y: 0, scale: 1, rotate: index % 2 ? -2 : 2 }}
                    transition={{ type: "spring", stiffness: 380, damping: 20, delay: index * 0.04 }}
                  >
                    {item}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="work" id="work">
        <div className="section-number">03 / EXPERIENCE</div>

        <div className="work-title">
          <Reveal>
            <h2>
              MY PATH
              <br />
              ISN’T LINEAR.
              <br />
              <em>IT’S CONNECTED.</em>
            </h2>
          </Reveal>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease }}
          >
            Each role gave me a new way to see the same thing:
            the real work is translating between people, data
            and systems.
          </motion.p>
        </div>

        <Stagger className="job-list">
          {jobs.map((job, index) => (
            <motion.article key={`${job.company}-${job.date}`} variants={staggerItem}>
              <span className="job-no">0{index + 1}</span>

              <p className="date">{job.date}</p>

              <h3>{job.company}</h3>

              <div>
                <b>{job.role}</b>
                <p>{job.description}</p>
              </div>

              {job.certificate ? (
                <a
                  className="job-proof"
                  href={job.certificate}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="Certificate"
                  aria-label={`Open the ${job.company} certificate (PDF)`}
                >
                  <span>CERTIFICATE</span>
                  <i aria-hidden="true">↗</i>
                </a>
              ) : (
                <span />
              )}
            </motion.article>
          ))}
        </Stagger>
      </section>

      <ProjectsShowcase
        projects={projects}
        marks={projectMarks}
        heading={
          <>
            <div className="section-number">
              04 / SELECTED PROJECTS
            </div>

            <Reveal>
              <h2>
                PROOF, NOT
                <br />
                <em>POSTURING.</em>
              </h2>
            </Reveal>
          </>
        }
      />

      <section className="play" id="play">
        <div className="section-number">
          05 / MINI PLAYGROUND
        </div>

        <div className="play-head">
          <Reveal>
            <h2>
              ASK MY
              <br />
              <em>PORTFOLIO.</em>
            </h2>
          </Reveal>

          <p>
            Not a chatbot. A tiny retrieval system running in
            your browser, the same shape as the ones I build:
            question → context → grounded response. If nothing
            relevant is found, it says so instead of making
            things up.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, ease }}
        >
          <AskPortfolio jobs={jobs} projects={projects} skills={skills} />
        </motion.div>
      </section>

      <section className="education">
        <div>
          <span>06 / EDUCATION

            <br />
          </span>

          <Reveal>
            <h2>
              CURIOUS
              <br />
              BY <em>DEFAULT.</em>
            </h2>
          </Reveal>
        </div>

        <Stagger className="edu-list">
          <motion.article variants={staggerItem}>
            <p>2022 — 2026</p>
            <h3>M.Sc. Computer Science</h3>
            <b>
              Universität Paderborn · AI & Software
              Engineering · current grade 2.0
            </b>
          </motion.article>

          <motion.article variants={staggerItem}>
            <p>2017 — 2021</p>
            <h3>B.Tech. Information Technology</h3>
            <b>
              BPIT / Guru Gobind Singh Indraprastha University
              · grade 1.6 German equivalent
            </b>
          </motion.article>
        </Stagger>
      </section>

      <footer>
        <p>READY FOR THE NEXT INTERESTING PROBLEM.</p>

        <Magnetic strength={0.15}>
          <a href="mailto:niharikaaggarwal7@gmail.com" data-cursor="Email">
            niharikaaggarwal7@gmail.com <b>↗</b>
          </a>
        </Magnetic>

        <div>
          <a
            href="https://linkedin.com/in/niharika8399"
            target="_blank"
            rel="noreferrer"
            className="roll-link"
          >
            <span data-text="LINKEDIN">LINKEDIN</span>
          </a>

          <a
            href="https://github.com/niharika830"
            target="_blank"
            rel="noreferrer"
            className="roll-link"
          >
            <span data-text="GITHUB">GITHUB</span>
          </a>
        </div>
      </footer>
    </main>
    </MotionConfig>
  );
}
