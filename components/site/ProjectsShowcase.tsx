"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";

export type Project = {
  number: string;
  title: string;
  description: string;
  technologies: string;
  result: string;
  stat: string;
  statLabel: string;
};

const ease = [0.22, 1, 0.36, 1] as const;

const palettes = [
  { bg: "#f6f4ed", fg: "#131312", line: "#131312" },
  { bg: "#171715", fg: "#f6f4ed", line: "#f6f4ed" },
  { bg: "#ff866d", fg: "#131312", line: "#131312" },
  { bg: "#9fc5ff", fg: "#131312", line: "#131312" },
];

/** The detailed card for one project: glyph, headline stat, story and stack. */
function ProjectCard({ project, index, mark }: { project: Project; index: number; mark: string }) {
  const palette = palettes[index % palettes.length];
  return (
    <div
      className="showcase-card"
      style={{ "--card-bg": palette.bg, "--card-fg": palette.fg, "--card-line": palette.line } as React.CSSProperties}
    >
      <div className="showcase-card-top">
        <span>PROJECT {project.number}</span>
        <motion.span
          className="showcase-mark"
          initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease }}
          aria-hidden="true"
        >
          {mark}
        </motion.span>
      </div>

      <motion.div
        className="showcase-stat"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.1, ease }}
      >
        <strong>{project.stat}</strong>
        <span>{project.statLabel}</span>
      </motion.div>

      <div className="showcase-body">
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <ul>
          {project.technologies.split(" · ").map((tech, techIndex) => (
            <motion.li
              key={tech}
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.25 + techIndex * 0.05, ease }}
            >
              {tech}
            </motion.li>
          ))}
        </ul>
        <b>{project.result}</b>
      </div>
    </div>
  );
}

/** One entry in the scrolling index. Reports itself as active when it crosses the middle of the screen. */
function IndexItem({
  project,
  index,
  mark,
  active,
  onActive,
}: {
  project: Project;
  index: number;
  mark: string;
  active: boolean;
  onActive: (index: number) => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });

  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);

  return (
    <li ref={ref} className={`showcase-item${active ? " active" : ""}`}>
      <button
        type="button"
        onClick={() => {
          onActive(index);
          ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }}
      >
        <span>{project.number}</span>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
      </button>
      {/* Phones: the card sits right under its title instead of in a sticky panel. */}
      <div className="showcase-inline">
        <ProjectCard project={project} index={index} mark={mark} />
      </div>
    </li>
  );
}

/**
 * Selected projects as a scrolling index on the left and a sticky detail
 * card on the right that swaps as each project reaches the middle of the screen.
 */
export default function ProjectsShowcase({
  projects,
  marks,
  heading,
}: {
  projects: Project[];
  marks: string[];
  heading: ReactNode;
}) {
  const [active, setActive] = useState(0);
  const project = projects[active];

  return (
    <section className="projects" id="projects">
      {heading}

      <div className="showcase">
        <ol className="showcase-list">
          {projects.map((item, index) => (
            <IndexItem
              key={item.title}
              project={item}
              index={index}
              mark={marks[index]}
              active={active === index}
              onActive={setActive}
            />
          ))}
        </ol>

        <div className="showcase-stage">
          <AnimatePresence mode="wait">
            <motion.div
              key={project.title}
              initial={{ clipPath: "inset(0 0 100% 0)" }}
              animate={{ clipPath: "inset(0 0 0% 0)" }}
              exit={{ clipPath: "inset(100% 0 0 0)" }}
              transition={{ duration: 0.5, ease }}
            >
              <ProjectCard project={project} index={active} mark={marks[active]} />
            </motion.div>
          </AnimatePresence>

          <div className="showcase-dots" aria-hidden="true">
            <span>
              {String(active + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
            </span>
            {projects.map((item, index) => (
              <i key={item.title} className={index === active ? "on" : ""} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
