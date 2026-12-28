"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLang } from "@/lib/i18n";
import { puzzles, TinyNet, type Point } from "@/lib/tiny-net";

const CELLS = 44;
const COLORS = ["240,69,46", "20,20,20"];

/** A neural network that trains live in the page. Click to add dots and watch it adapt. */
export default function NeuralDemo() {
  const { t } = useLang();
  const canvas = useRef<HTMLCanvasElement>(null);
  const net = useRef<TinyNet | null>(null);
  const points = useRef<Point[]>([]);
  const [brush, setBrush] = useState<0 | 1>(1);
  const [running, setRunning] = useState(true);
  const [stats, setStats] = useState({ steps: 0, accuracy: 0, loss: 0, size: 0 });

  const load = useCallback((name: keyof typeof puzzles) => {
    points.current = puzzles[name]();
    net.current = new TinyNet();
    setRunning(true);
  }, []);

  useEffect(() => {
    if (!net.current) load("ring");
    const element = canvas.current!;
    const context = element.getContext("2d")!;
    let frame = 0;
    let count = 0;
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    observer.observe(element);

    const draw = () => {
      const size = element.width;
      const cell = size / CELLS;
      for (let row = 0; row < CELLS; row++) {
        for (let column = 0; column < CELLS; column++) {
          const guess = net.current!.predict(((column + 0.5) / CELLS) * 2 - 1, ((row + 0.5) / CELLS) * 2 - 1);
          const sure = Math.abs(guess - 0.5) * 2;
          context.fillStyle = "#ffffff";
          context.fillRect(column * cell, row * cell, cell + 1, cell + 1);
          context.fillStyle = `rgba(${COLORS[guess > 0.5 ? 1 : 0]},${0.03 + sure * 0.3})`;
          context.fillRect(column * cell, row * cell, cell + 1, cell + 1);
        }
      }
      for (const point of points.current) {
        context.beginPath();
        context.arc(((point.x + 1) / 2) * size, ((point.y + 1) / 2) * size, size / 85, 0, Math.PI * 2);
        context.fillStyle = `rgb(${COLORS[point.label]})`;
        context.fill();
        context.lineWidth = size / 320;
        context.strokeStyle = "#ffffff";
        context.stroke();
      }
    };

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!visible) return;
      let loss = 0;
      if (running) for (let i = 0; i < 6; i++) loss = net.current!.train(points.current);
      if (count++ % 3 === 0) draw();
      if (running && count % 15 === 0) {
        setStats({
          steps: net.current!.steps,
          accuracy: net.current!.accuracy(points.current),
          loss,
          size: net.current!.size,
        });
      }
    };
    tick();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [running, load]);

  const add = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    points.current.push({
      x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((event.clientY - rect.top) / rect.height) * 2 - 1,
      label: brush,
    });
    if (points.current.length > 260) points.current.shift();
    setRunning(true);
  };

  return (
    <div className="lab-demo">
      <div className="lab-stage lab-net">
        <canvas
          ref={canvas}
          width={440}
          height={440}
          onPointerDown={add}
          aria-label={t("Training area. Click to add a dot.", "Trainingsfläche. Klick fügt einen Punkt hinzu.")}
        />
      </div>
      <div className="lab-side">
        <p>
          {t(
            "A real neural network, training in your browser right now. It learns to separate the two colours. Click the field to add dots and make its life harder.",
            "Ein echtes neuronales Netz, das gerade in deinem Browser trainiert. Es lernt, die zwei Farben zu trennen. Klick ins Feld, füge Punkte hinzu und mach es ihm schwerer.",
          )}
        </p>
        <div className="lab-chips">
          <button type="button" onClick={() => load("ring")}>
            {t("Ring", "Ring")}
          </button>
          <button type="button" onClick={() => load("corners")}>
            {t("Corners", "Ecken")}
          </button>
          <button type="button" onClick={() => load("spiral")}>
            {t("Spiral (hard)", "Spirale (schwer)")}
          </button>
        </div>
        <div className="lab-toggle" role="group" aria-label={t("Dot colour", "Punktfarbe")}>
          <button type="button" aria-pressed={brush === 1} onClick={() => setBrush(1)}>
            <i style={{ background: `rgb(${COLORS[1]})` }} /> {t("Black dots", "Schwarze Punkte")}
          </button>
          <button type="button" aria-pressed={brush === 0} onClick={() => setBrush(0)}>
            <i style={{ background: `rgb(${COLORS[0]})` }} /> {t("Red dots", "Rote Punkte")}
          </button>
        </div>
        <dl>
          <div>
            <dt>{t("Correct", "Richtig")}</dt>
            <dd>{Math.round(stats.accuracy * 100)}%</dd>
          </div>
          <div>
            <dt>{t("Rounds", "Runden")}</dt>
            <dd>{stats.steps}</dd>
          </div>
          <div>
            <dt>{t("Weights", "Gewichte")}</dt>
            <dd>{stats.size}</dd>
          </div>
        </dl>
        <button type="button" className="lab-pause" onClick={() => setRunning(!running)}>
          {running ? t("Pause", "Pause") : t("Keep training", "Weiter trainieren")}
        </button>
      </div>
    </div>
  );
}
