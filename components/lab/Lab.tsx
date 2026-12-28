"use client";

import { useState } from "react";
import GraphDemo from "@/components/lab/GraphDemo";
import NeuralDemo from "@/components/lab/NeuralDemo";
import SearchDemo from "@/components/lab/SearchDemo";
import { useLang } from "@/lib/i18n";
import { trackOpen } from "@/lib/track";

/** Three small demos that really run, one tab each. */
export default function Lab() {
  const { t } = useLang();
  const [active, setActive] = useState(0);
  const tabs = [
    { id: "graph", name: t("Trace a failure", "Ausfall verfolgen"), Demo: GraphDemo },
    { id: "search", name: t("Tune a search", "Suche verbessern"), Demo: SearchDemo },
    { id: "network", name: t("Train a network", "Netz trainieren"), Demo: NeuralDemo },
  ];
  const { Demo } = tabs[active];

  return (
    <div className="lab-box">
      <div className="lab-tabs" role="tablist" aria-label={t("Demos", "Demos")}>
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`lab-tab-${tab.id}`}
            aria-selected={active === index}
            aria-controls="lab-panel"
            onClick={() => {
              setActive(index);
              trackOpen("demo", tab.id);
            }}
          >
            {tab.name}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="lab-panel" aria-labelledby={`lab-tab-${tabs[active].id}`}>
        <Demo />
      </div>
    </div>
  );
}
