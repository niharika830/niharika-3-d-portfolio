"use client";

import { education, jobs, projects } from "@/content/site";
import { useLang } from "@/lib/i18n";

const FIRST = 2017;
const LAST = 2027;
const months = (LAST - FIRST) * 12;

/** Reads "05/2025 – 10/2025" from a text. An open end runs until today. */
function range(text: string) {
  const found = [...text.matchAll(/(\d{2})\/(\d{4})/g)].map(([, month, year]) => (Number(year) - FIRST) * 12 + Number(month) - 1);
  if (!found.length) return null;
  const now = new Date();
  const end = found[1] ?? (now.getFullYear() - FIRST) * 12 + now.getMonth();
  return { left: (found[0] / months) * 100, width: ((end + 1 - found[0]) / months) * 100 };
}

/** Studies, jobs and big projects on one time scale, so the overlaps show. */
export default function Path() {
  const { t, pick } = useLang();
  const lanes = [
    { name: t("Studies", "Studium"), items: education.map((entry) => ({ name: pick(entry.degree), when: entry.cvDate.en })) },
    { name: t("Jobs", "Stellen"), items: jobs.map((job) => ({ name: job.company, when: job.date })) },
    {
      name: t("Projects", "Projekte"),
      items: projects.map((project) => ({ name: project.title, when: project.context.en })),
    },
  ];
  return (
    <div className="path" role="img" aria-label={t("Timeline from 2017 to today", "Zeitstrahl von 2017 bis heute")}>
      {lanes.map((lane) => (
        <div className="path-lane" key={lane.name}>
          <b>{lane.name}</b>
          {lane.items.map((item) => {
            const at = range(item.when);
            return at ? (
              <span key={item.name} style={{ left: `${at.left}%`, width: `${at.width}%` }}>
                <em>{item.name}</em>
              </span>
            ) : null;
          })}
        </div>
      ))}
      <div className="path-years">
        {Array.from({ length: LAST - FIRST }, (_, index) => (
          <span key={index}>{FIRST + index}</span>
        ))}
      </div>
    </div>
  );
}
