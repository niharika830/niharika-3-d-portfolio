"use client";

import { Fragment, useEffect, useState } from "react";
import AnimatedCharacter, {
  type CharacterRole,
} from "@/components/AnimatedCharacter";

type Tilt = {
  x: number;
  y: number;
};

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
    role: "Student Assistant · GenAI / Applied AI",
    description:
      "Built and deployed production-near GenAI applications. Owned retrieval, reranking, ingestion and full-stack experiences.",
  },
  {
    date: "08/2024 — 01/2025",
    company: "safety innovation center",
    role: "Working Student · AI / NLP",
    description:
      "Converted safety and regulatory PDFs into structured data; fine-tuned LLMs and built trusted RAG pipelines.",
  },
  {
    date: "07/2023 — 09/2023",
    company: "Heinz Nixdorf Institute",
    role: "Research Assistant",
    description:
      "Designed the UI/UX and recommendation logic for an MBSE model-recommendation project.",
  },
  {
    date: "06/2020 — 07/2020",
    company: "DRDO",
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
  },
  {
    number: "02",
    title: "SLIDE RETRIEVAL",
    description:
      "Multilingual retrieval across presentation archives.",
    technologies: "Qdrant · vLLM · Celery · OCR",
    result: "45 → 15 min / 100 slide deck",
  },
  {
    number: "03",
    title: "PRODUCT INTELLIGENCE",
    description:
      "Bilingual RAG product explorer built for speed and clarity.",
    technologies: "Haystack · MongoDB · React · Docker",
    result: "8–10 min → under 30 sec",
  },
  {
    number: "04",
    title: "AI4SE",
    description:
      "Requirements generation and systems engineering at team scale.",
    technologies: "LangChain · RAG · PlantUML · FastAPI",
    result: "Scrum Master / 18-person team",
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

export default function Home() {
  const [activeRole, setActiveRole] =
    useState<CharacterRole | null>(null);
  const [activeSkill, setActiveSkill] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [tilt, setTilt] = useState<Tilt>({
    x: 0,
    y: 0,
  });

  const activeIndex =
    activeRole === null
      ? 0
      : roleOrder.indexOf(activeRole) + 1;

  const currentSelf = selves[activeIndex];
  const currentSkill = skills[activeSkill];
  const character = currentSelf;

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

      const currentRoleIndex =
        activeRole === null
          ? -1
          : roleOrder.indexOf(activeRole);

      if (event.key === "ArrowRight") {
        const nextIndex =
          (currentRoleIndex + 1) % roleOrder.length;

        setActiveRole(roleOrder[nextIndex]);
      }

      if (event.key === "ArrowLeft") {
        const previousIndex =
          currentRoleIndex <= 0
            ? roleOrder.length - 1
            : currentRoleIndex - 1;

        setActiveRole(roleOrder[previousIndex]);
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
    const rect = event.currentTarget.getBoundingClientRect();

    const normalizedX =
      (event.clientX - rect.left) / rect.width - 0.5;

    const normalizedY =
      (event.clientY - rect.top) / rect.height - 0.5;

    setTilt({
      x: normalizedX * 2,
      y: normalizedY * 2,
    });
  };

  const handleHeroMouseLeave = () => {
    setTilt({
      x: 0,
      y: 0,
    });
  };

  return (
    <main
      className="site"
      style={
        {
          "--accent": currentSelf.color,
        } as React.CSSProperties
      }
    >
      <section
        className="hero sculpture"
        id="home"
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
      >
        <div className="hero-grid" />

        <header>
          <a href="#home" className="wordmark">
            NIHARIKA<span>.</span>
          </a>

          <nav aria-label="Main navigation">
            <a href="#about">ABOUT</a>
            <a href="#skills">SKILLS</a>
            <a href="#work">WORK</a>
            <a href="#projects">PROJECTS</a>
            <a href="#play">PLAYGROUND</a>
          </nav>

          <a
            className="sayhi"
            href="mailto:niharikaaggarwal7@gmail.com"
          >
            SAY HELLO ↗
          </a>
        </header>

        <div className="hero-label">
          GENAI / AI ENGINEER
          <br />
          PADERBORN, GERMANY
        </div>

        <div className="hero-giant" aria-hidden="true">
          NI
          <br />
          HA
          <br />
          RI
          <br />
          KA
        </div>

        <div className="identity-copy">
          <span>{currentSelf.tag}</span>

          <h1>
            {currentSelf.title.split("\n").map((line, index) => (
              <Fragment key={`${line}-${index}`}>
                {line}
                {index <
                  currentSelf.title.split("\n").length - 1 && (
                  <br />
                )}
              </Fragment>
            ))}
          </h1>

          <p>{currentSelf.sub}</p>
        </div>

        <div
          className="sculpture-stage"
          style={
            {
              "--px": tilt.x,
              "--py": tilt.y,
            } as React.CSSProperties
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

          <div className="figurine-frame">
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
              {/* <img
                className={`figurine-motion ${character.motion}`}
                src={character.src}
                alt={`Animated 3D figurine of Niharika in ${character.id} mode`}
              /> */}
              <AnimatedCharacter role={activeRole} />

              <RoleScene mode={character.id} />
            </div>

            <div className="frame-bottom">
              GENAI ENGINEER
              <br />
              FULL STACK BUILDER
            </div>
          </div>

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
                  } as React.CSSProperties
                }
                onClick={() =>
                  setActiveRole((currentRole) =>
                    currentRole === role ? null : role,
                  )
                }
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
        </div>

        <blockquote className="hero-quote">
          “{currentSelf.quote}”
        </blockquote>

        <div className="hero-bottom">
          <span>
            MOVE YOUR CURSOR / USE ← → / CHOOSE A MODE
          </span>

          <a href="#about">ENTER MY WORLD ↓</a>
        </div>
      </section>

      <section id="about" className="about">
        <div className="section-number">01 / ABOUT ME</div>

        <div className="about-intro">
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
          <div className="about-copy">
  <AboutAnimatedFace />

  <p>
    I’m Niharika Aggarwal, an AI engineer and full-stack builder who is
    happiest at the intersection of hard technical problems
    and clear human experiences.
  </p>

  <p>
    From industrial manufacturing to safety research, I make
    systems that surface useful knowledge from messy reality.
  </p>

  <a href="mailto:niharikaaggarwal7@gmail.com">
    LET’S WORK TOGETHER <b>↗</b>
  </a>
</div> {/* <div>
            <p>
              I’m Niharika Aggarwal, an AI engineer and full-stack
              builder who is happiest at the intersection of
              hard technical problems and clear human
              experiences.
            </p>

            <p>
              From industrial manufacturing to safety
              research, I make systems that surface useful
              knowledge from messy reality.
            </p>

            <a href="mailto:niharikaaggarwal7@gmail.com">
              LET’S WORK TOGETHER <b>↗</b>
            </a>
          </div> */}
        </div>

        <div className="personal-strip" aria-hidden="true">
  <div className="personal-strip-track">
    <span>
      GENAI / FULL STACK / RESEARCH / DESIGN / DEPLOY&nbsp;&nbsp;&nbsp;
    </span>

    <span>
      GENAI / FULL STACK / RESEARCH / DESIGN / DEPLOY&nbsp;&nbsp;&nbsp;
    </span>

    <span>
      GENAI / FULL STACK / RESEARCH / DESIGN / DEPLOY&nbsp;&nbsp;&nbsp;
    </span>

    <span>
      GENAI / FULL STACK / RESEARCH / DESIGN / DEPLOY&nbsp;&nbsp;&nbsp;
    </span>
  </div>
</div>
      </section>

      <section className="skills" id="skills">
        <div className="section-number">
          02 / MY TOOLKIT, IN CONTEXT
        </div>

        <div className="skills-layout">
          <h2>
            I DON’T HAVE
            <br />A “STACK.”
            <br />I HAVE A<br />
            <em>REPERTOIRE.</em>
          </h2>

          <div className="skill-console">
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

            <div
              className="skill-cloud"
              style={{
                backgroundColor: currentSkill.color,
              }}
            >
              <p>WHAT I REACH FOR WHEN I’M BUILDING</p>
              <h3>{currentSkill.name}</h3>

              <div>
                {currentSkill.items.map((item, index) => (
                  <span
                    key={item}
                    style={{
                      transform: `rotate(${
                        index % 2 ? "-2deg" : "2deg"
                      })`,
                    }}
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="work" id="work">
        <div className="section-number">03 / EXPERIENCE</div>

        <div className="work-title">
          <h2>
            MY PATH
            <br />
            ISN’T LINEAR.
            <br />
            <em>IT’S CONNECTED.</em>
          </h2>

          <p>
            Each role gave me a new way to see the same thing:
            the real work is translating between people, data
            and systems.
          </p>
        </div>

        <div className="job-list">
          {jobs.map((job, index) => (
            <article key={`${job.company}-${job.date}`}>
              <span className="job-no">0{index + 1}</span>

              <p className="date">{job.date}</p>

              <h3>{job.company}</h3>

              <div>
                <b>{job.role}</b>
                <p>{job.description}</p>
              </div>

              <i aria-hidden="true">↗</i>
            </article>
          ))}
        </div>
      </section>

      <section className="projects" id="projects">
        <div className="section-number">
          04 / SELECTED PROJECTS
        </div>

        <h2>
          PROOF, NOT
          <br />
          <em>POSTURING.</em>
        </h2>

        <div className="project-grid">
          {projects.map((project, index) => (
            <article
              key={project.title}
              className={`project p${index}`}
            >
              <span>{project.number}</span>

              <div
                className="project-mark"
                aria-hidden="true"
              >
                {projectMarks[index]}
              </div>

              <h3>{project.title}</h3>
              <p>{project.description}</p>
              <small>{project.technologies}</small>
              <b>{project.result}</b>
            </article>
          ))}
        </div>
      </section>

      <section className="play" id="play">
        <div className="section-number">
          05 / MINI PLAYGROUND
        </div>

        <div className="play-head">
          <h2>
            ASK MY
            <br />
            <em>PORTFOLIO.</em>
          </h2>

          <p>
            Not a chatbot. A tiny visual metaphor for how I
            build retrieval systems: question → context →
            grounded response.
          </p>
        </div>

        <div className="query-machine">
          <div className="query-left">
            <label>DROP A QUESTION</label>

            <button
              type="button"
              onClick={() =>
                setIsPlaying((current) => !current)
              }
            >
              {isPlaying
                ? "RESET THE SYSTEM"
                : "WHAT DO YOU BUILD?"}{" "}
              <b>↗</b>
            </button>

            <span>TRY THE BUTTON</span>
          </div>

          <div
            className={[
              "machine-result",
              isPlaying ? "running" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            aria-live="polite"
          >
            {isPlaying ? (
              <>
                <i>01 / CONTEXT FOUND</i>

                <strong>
                  I build AI systems that turn fragmented
                  information into fast, trustworthy
                  decisions—then make them feel simple enough
                  to use.
                </strong>

                <em>
                  SOURCES: RAG · GRAPH RAG · FULL-STACK GENAI ·
                  HUMAN-CENTRED UX
                </em>
              </>
            ) : (
              <p>
                Waiting for a question.
                <br />
                The system is warm.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="education">
        <div>
          <span>06 / EDUCATION

            <br />
          </span>

          <h2>
            CURIOUS
            <br />
            BY <em>DEFAULT.</em>
          </h2>
        </div>

        <div className="edu-list">
          <article>
            <p>2022 — 2026</p>
            <h3>M.Sc. Computer Science</h3>
            <b>
              Universität Paderborn · AI & Software
              Engineering · current grade 2.0
            </b>
          </article>

          <article>
            <p>2017 — 2021</p>
            <h3>B.Tech. Information Technology</h3>
            <b>
              BPIT / Guru Gobind Singh Indraprastha University
              · grade 1.6 German equivalent
            </b>
          </article>
        </div>
      </section>

      <footer>
        <p>READY FOR THE NEXT INTERESTING PROBLEM.</p>

        <a href="mailto:niharikaaggarwal7@gmail.com">
          niharikaaggarwal7@gmail.com <b>↗</b>
        </a>

        <div>
          <a
            href="https://linkedin.com/in/niharika8399"
            target="_blank"
            rel="noreferrer"
          >
            LINKEDIN
          </a>

          <a
            href="https://github.com/niharika830"
            target="_blank"
            rel="noreferrer"
          >
            GITHUB
          </a>
        </div>
      </footer>
    </main>
  );
}