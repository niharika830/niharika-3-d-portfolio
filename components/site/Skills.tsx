"use client";

import { useMemo, useState } from "react";
import { skillTabs } from "@/content/site";
import { useLang } from "@/lib/i18n";
import { matchJobAd } from "@/lib/match";

/** The toolkit as running text. Picking a skill shows the jobs and projects it was used in. */
export default function Skills() {
  const { t, lang, pick } = useLang();
  const [chosen, setChosen] = useState("Graph RAG");
  const proof = useMemo(() => {
    const { matches } = matchJobAd(chosen, lang);
    const exact = matches.find((match) => match.name === chosen) ?? matches[0];
    return exact?.proof ?? [];
  }, [chosen, lang]);

  return (
    <div className="kit">
      {skillTabs.map((group) => (
        <div className="kit-row" key={group.name}>
          <h3>{group.name}</h3>
          <p>
            {group.items.map((item) => (
              <button key={item} type="button" aria-pressed={item === chosen} onClick={() => setChosen(item)}>
                {item}
              </button>
            ))}
          </p>
        </div>
      ))}
      <p className="kit-proof" aria-live="polite">
        <strong>{chosen}</strong>{" "}
        {proof.length ? (
          <>
            {t("I used it in", "habe ich genutzt bei")}{" "}
            {proof.map((section, index) => (
              <span key={section.id}>
                {index > 0 && t(" and ", " und ")}
                <a href={`#${section.anchor}`}>{pick(section.label)}</a>
              </span>
            ))}
            .
          </>
        ) : (
          t("is part of my everyday toolkit.", "gehört zu meinem täglichen Werkzeug.")
        )}
      </p>
    </div>
  );
}
