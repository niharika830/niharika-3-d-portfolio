"use client";

import { buildLog, type LogKind } from "@/content/site";
import { useLang } from "@/lib/i18n";

/** What she is building, learning and has shipped. Entries live in content/site.ts. */
export default function BuildLog() {
  const { t, pick } = useLang();
  const labels: Record<LogKind, string> = {
    now: t("Building", "Baue ich"),
    learning: t("Learning", "Lerne ich"),
    shipped: t("Shipped", "Fertig"),
  };
  return (
    <ul className="log-list">
      {buildLog.map((entry) => (
        <li key={entry.title.en} className={entry.kind}>
          <p>
            <time>{pick(entry.date)}</time>
            <span>{labels[entry.kind]}</span>
          </p>
          <h3>{pick(entry.title)}</h3>
          <p>{pick(entry.text)}</p>
        </li>
      ))}
    </ul>
  );
}
