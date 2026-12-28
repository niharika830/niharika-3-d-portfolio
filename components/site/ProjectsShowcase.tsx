"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { projects, type ProjectEntry } from "@/content/site";
import { useLang } from "@/lib/i18n";
import { trackOpen } from "@/lib/track";

/** A small picture drawn from the project's own number. */
function Picture({ slug }: { slug: string }) {
  const { t } = useLang();
  const bars = (rows: [string, string, number][]) => (
    <div className="pic-bars">
      {rows.map(([label, value, width]) => (
        <p key={label}>
          <span>{label}</span>
          <i style={{ width: `${width}%` }} />
          <b>{value}</b>
        </p>
      ))}
    </div>
  );
  switch (slug) {
    case "gen-eamlytics":
      return (
        <div className="pic-scale">
          <i style={{ left: `${((1.7 - 1) / 4) * 100}%` }} />
          {[
            t("1 best", "1 beste"),
            "2",
            "3",
            "4",
            t("5 fail", "5"),
          ].map((mark) => (
            <span key={mark}>{mark}</span>
          ))}
        </div>
      );
    case "slide-retrieval":
      return bars([
        [t("Before", "Vorher"), "45 min", 74],
        [t("After", "Nachher"), "15 min", 74 / 3],
      ]);
    case "product-intelligence":
      return bars([
        [t("Before", "Vorher"), "8–10 min", 74],
        [t("After", "Nachher"), "< 30 s", 74 / 18],
      ]);
    case "ai4se":
      return (
        <div className="pic-team">
          {Array.from({ length: 18 }, (_, index) => (
            <i key={index} />
          ))}
        </div>
      );
    case "nexusai":
      return (
        <ul className="pic-agents">
          {[
            t("Orchestration", "Orchestrierung"),
            "RAG",
            t("Data", "Daten"),
            "Reasoning",
            "Compliance",
          ].map((agent) => (
            <li key={agent}>{agent}</li>
          ))}
        </ul>
      );
    default:
      return null;
  }
}

function Detail({ project }: { project: ProjectEntry }) {
  const { pick } = useLang();
  return (
    <div className="project-detail">
      <div className="project-figure">
        <strong>{project.stat}</strong>
        <span>{pick(project.statLabel)}</span>
        <Picture slug={project.slug} />
      </div>
      <div className="project-text">
        <p className="project-lead">{pick(project.description)}</p>
        <ul>
          {project.bullets.map((bullet) => (
            <li key={bullet.en}>{pick(bullet)}</li>
          ))}
        </ul>
        <p className="project-meta">
          {pick(project.context)}
          <br />
          {project.technologies.replaceAll(" · ", ", ")}
        </p>
        {project.link && (
          <a href={project.link} target="_blank" rel="noreferrer" onClick={() => trackOpen("project", `${project.slug}-github`)}>
            GitHub
          </a>
        )}
      </div>
    </div>
  );
}

/** The projects as a list of titles. One is open at a time, on the colour of the current mode. */
export default function ProjectsShowcase() {
  const { pick } = useLang();
  const [open, setOpen] = useState<string | null>(projects[0].slug);

  // Count a project as opened when someone stays on it for three seconds.
  const list = useRef<HTMLDivElement>(null);
  const reading = useInView(list, { margin: "-45% 0px -45% 0px" });
  useEffect(() => {
    if (!reading || !open) return;
    const timer = window.setTimeout(() => trackOpen("project", open), 3000);
    return () => window.clearTimeout(timer);
  }, [reading, open]);

  return (
    <div className="project-list" ref={list}>
      {projects.map((project) => {
        const active = open === project.slug;
        return (
          <article key={project.slug} className={active ? "open" : ""}>
            <h3>
              <button type="button" aria-expanded={active} aria-controls={`project-${project.slug}`} onClick={() => setOpen(active ? null : project.slug)}>
                <span>{project.title}</span>
                <small>{active ? "" : pick(project.result)}</small>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {active && (
                <motion.div
                  id={`project-${project.slug}`}
                  className="project-fold"
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.45, ease: [0.6, 0, 0.2, 1] }}
                >
                  <Detail project={project} />
                </motion.div>
              )}
            </AnimatePresence>
          </article>
        );
      })}
    </div>
  );
}
