"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Keeps the normal system cursor and only adds a small label beside it
 * when hovering something with a `data-cursor` attribute (e.g. "Switch").
 * The label sits exactly at the pointer, with no lag or trailing motion.
 * Mouse and trackpad only; touch devices never see it.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    if (!fine.matches) return;

    let x = -1;
    let y = -1;
    let frame = 0;
    const read = (element: Element | null) =>
      setLabel(element?.closest?.("[data-cursor]")?.getAttribute("data-cursor") ?? null);
    const move = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (ref.current) ref.current.style.transform = `translate(${x + 16}px, ${y + 18}px)`;
      read(event.target as Element | null);
    };
    // Scrolling moves the page under a resting pointer, so look again at what is there now.
    const scroll = () => {
      if (x < 0) return;
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        read(document.elementFromPoint(x, y));
      });
    };
    const leave = () => {
      x = -1;
      setLabel(null);
    };

    window.addEventListener("pointermove", move);
    window.addEventListener("scroll", scroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
      document.documentElement.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className={`cursor-label${label ? " on" : ""}`} aria-hidden="true">
      {label}
    </div>
  );
}
