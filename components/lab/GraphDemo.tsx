"use client";

import { useMemo, useState } from "react";
import { useLang } from "@/lib/i18n";

type Node = { id: string; x: number; y: number; en: string; de: string };

/** A small made-up factory, layered like an ArchiMate model. */
const NODES: Node[] = [
  { id: "team", x: 110, y: 45, en: "Maintenance team", de: "Instandhaltung" },
  { id: "plan", x: 350, y: 45, en: "Repair planning", de: "Reparaturplanung" },
  { id: "quality", x: 590, y: 45, en: "Quality control", de: "Qualitätskontrolle" },
  { id: "alerts", x: 110, y: 150, en: "Alert service", de: "Alarmdienst" },
  { id: "predict", x: 350, y: 150, en: "Failure prediction", de: "Ausfallprognose" },
  { id: "dash", x: 590, y: 150, en: "Line dashboard", de: "Linien-Dashboard" },
  { id: "vibration", x: 230, y: 255, en: "Vibration data", de: "Vibrationsdaten" },
  { id: "orders", x: 510, y: 255, en: "Production orders", de: "Fertigungsaufträge" },
  { id: "broker", x: 110, y: 360, en: "MQTT broker", de: "MQTT-Broker" },
  { id: "edge", x: 350, y: 360, en: "Edge gateway", de: "Edge-Gateway" },
  { id: "mes", x: 590, y: 360, en: "MES server", de: "MES-Server" },
];

/** [from, to]: "to" depends on "from". */
const EDGES: [string, string][] = [
  ["edge", "broker"],
  ["broker", "vibration"],
  ["mes", "orders"],
  ["vibration", "predict"],
  ["orders", "predict"],
  ["orders", "dash"],
  ["vibration", "alerts"],
  ["predict", "plan"],
  ["predict", "alerts"],
  ["alerts", "team"],
  ["plan", "team"],
  ["dash", "quality"],
];

const W = 172;
const H = 44;

/** Everything reachable from a node, with its distance in steps. */
function reach(start: string, direction: "impact" | "needs") {
  const hops = new Map([[start, 0]]);
  const queue = [start];
  while (queue.length) {
    const current = queue.shift()!;
    for (const [from, to] of EDGES) {
      const [here, next] = direction === "impact" ? [from, to] : [to, from];
      if (here === current && !hops.has(next)) {
        hops.set(next, hops.get(current)! + 1);
        queue.push(next);
      }
    }
  }
  return hops;
}

export default function GraphDemo() {
  const { t, lang } = useLang();
  const [selected, setSelected] = useState("broker");
  const [direction, setDirection] = useState<"impact" | "needs">("impact");

  const hops = useMemo(() => reach(selected, direction), [selected, direction]);
  const node = NODES.find((entry) => entry.id === selected)!;
  const others = NODES.filter((entry) => entry.id !== selected && hops.has(entry.id)).sort((a, b) => hops.get(a.id)! - hops.get(b.id)!);
  const names = others.map((entry) => entry[lang]).join(", ");
  const depth = Math.max(...hops.values());
  const arrow = direction === "impact" ? "-[:SUPPORTS*]->" : "<-[:SUPPORTS*]-";

  const answer = !others.length
    ? direction === "impact"
      ? t(`Nothing else depends on “${node.en}”.`, `Nichts hängt von „${node.de}“ ab.`)
      : t(`“${node.en}” doesn’t depend on anything here.`, `„${node.de}“ hängt hier von nichts ab.`)
    : direction === "impact"
      ? t(`If “${node.en}” fails, it reaches: ${names}.`, `Fällt „${node.de}“ aus, trifft das: ${names}.`)
      : t(`“${node.en}” relies on: ${names}.`, `„${node.de}“ braucht: ${names}.`);

  return (
    <div className="lab-demo">
      <div className="lab-stage lab-graph">
        <svg viewBox="0 0 700 405" role="group" aria-label={t("Factory architecture graph", "Architekturgraph einer Fabrik")}>
          <defs>
            <marker id="lab-tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0 8 4 0 8z" />
            </marker>
          </defs>
          {EDGES.map(([from, to]) => {
            const a = NODES.find((entry) => entry.id === from)!;
            const b = NODES.find((entry) => entry.id === to)!;
            const flat = a.y === b.y;
            const side = Math.sign(b.x - a.x);
            const on = hops.has(from) && hops.has(to);
            return (
              <line
                key={`${from}-${to}`}
                className={on ? "on" : ""}
                x1={flat ? a.x + (side * W) / 2 : a.x}
                y1={flat ? a.y : a.y - H / 2}
                x2={flat ? b.x - side * (W / 2 + 3) : b.x}
                y2={flat ? b.y : b.y + H / 2 + 3}
                markerEnd="url(#lab-tip)"
              />
            );
          })}
          {NODES.map((entry) => {
            const hop = hops.get(entry.id);
            return (
              <g
                key={entry.id}
                role="button"
                tabIndex={0}
                aria-pressed={entry.id === selected}
                className={`${hop === undefined ? "off" : ""} ${entry.id === selected ? "picked" : ""}`}
                style={{ transitionDelay: `${(hop ?? 0) * 110}ms` }}
                onClick={() => setSelected(entry.id)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  setSelected(entry.id);
                }}
              >
                <rect x={entry.x - W / 2} y={entry.y - H / 2} width={W} height={H} />
                <text x={entry.x} y={entry.y + 5} textAnchor="middle">
                  {entry[lang]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="lab-side">
        <p>
          {t(
            "Click any part of this example factory. The graph is searched live, like in my thesis project Gen-EAMlytics.",
            "Klick auf einen Teil dieser Beispielfabrik. Der Graph wird live durchsucht, wie in meiner Masterarbeit Gen-EAMlytics.",
          )}
        </p>
        <div className="lab-toggle" role="group" aria-label={t("Direction", "Richtung")}>
          <button type="button" aria-pressed={direction === "impact"} onClick={() => setDirection("impact")}>
            {t("What breaks?", "Was fällt aus?")}
          </button>
          <button type="button" aria-pressed={direction === "needs"} onClick={() => setDirection("needs")}>
            {t("What does it need?", "Was braucht es?")}
          </button>
        </div>
        <pre>{`MATCH (n {name: "${node[lang]}"})\n      ${arrow}(x)\nRETURN DISTINCT x.name`}</pre>
        <p className="lab-answer" aria-live="polite">
          {answer}
        </p>
        <small>
          {others.length} {t("elements", "Elemente")} · {depth} {t("steps deep", "Schritte tief")}
        </small>
      </div>
    </div>
  );
}
