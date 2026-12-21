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

    const move = (event: PointerEvent) => {
      if (ref.current) {
        ref.current.style.transform = `translate(${event.clientX + 16}px, ${event.clientY + 18}px)`;
      }
      const target = (event.target as Element | null)?.closest?.("[data-cursor]");
      setLabel(target?.getAttribute("data-cursor") ?? null);
    };
    const leave = () => setLabel(null);

    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={ref} className={`cursor-label${label ? " on" : ""}`} aria-hidden="true">
      {label}
    </div>
  );
}
