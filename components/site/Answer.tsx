"use client";

import type { Part } from "@/lib/chat-client";
import { sections } from "@/lib/knowledge";
import { useLang } from "@/lib/i18n";

/**
 * An AI answer with numbered source chips. A chip jumps to the section it
 * cites, unless that section is not on the page (recruiter mode).
 */
export default function Answer({ parts, busy = false, linked = true }: { parts: Part[]; busy?: boolean; linked?: boolean }) {
  const { pick, t } = useLang();
  const order = [...new Set(parts.flatMap((part) => part.cites.map((cite) => cite.id)))];

  return (
    <div className="answer">
      <p>
        {parts.map((part, index) => (
          <span key={index}>
            {part.text}
            {part.cites.map((cite) => {
              const section = sections.find((entry) => entry.id === cite.id);
              return section ? (
                <a key={cite.id} className="cite" href={linked ? `#${section.anchor}` : undefined} title={cite.quote || pick(section.say)}>
                  {order.indexOf(cite.id) + 1}
                </a>
              ) : null;
            })}
          </span>
        ))}
        {busy && <span className="caret" />}
      </p>
      {!busy && order.length > 0 && (
        <ul aria-label={t("Sources", "Quellen")}>
          {order.map((id, index) => {
            const section = sections.find((entry) => entry.id === id)!;
            return (
              <li key={id}>
                <a href={linked ? `#${section.anchor}` : undefined}>
                  <b>{index + 1}</b> {pick(section.source)} · {pick(section.label)}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
