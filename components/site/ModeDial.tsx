"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { useLang } from "@/lib/i18n";

/** Angle of each stop on the dial, left to right. */
const STOPS = [-120, -60, 0, 60, 120];
const MIN = -135;
const MAX = 135;

const nearest = (angle: number) =>
  STOPS.reduce((best, stop, index) => (Math.abs(stop - angle) < Math.abs(STOPS[best] - angle) ? index : best), 0);

/**
 * A knob you grab and turn, like a radio dial. Each stop is one mode;
 * passing a stop switches the mode straight away, letting go snaps to it.
 */
export default function ModeDial({
  index,
  labels,
  colors,
  onChange,
}: {
  index: number;
  labels: string[];
  colors: string[];
  onChange: (index: number) => void;
}) {
  const { t } = useLang();
  const knob = useRef<HTMLDivElement>(null);
  const rotation = useMotionValue(STOPS[index]);
  const dragging = useRef(false);
  const startPointer = useRef(0);
  const startRotation = useRef(0);
  const current = useRef(index);

  // When the mode changes some other way (buttons, keys, showroom), turn the knob to match.
  useEffect(() => {
    current.current = index;
    if (!dragging.current) {
      animate(rotation, STOPS[index], { type: "spring", stiffness: 260, damping: 22 });
    }
  }, [index, rotation]);

  const pointerAngle = (event: React.PointerEvent) => {
    const rect = knob.current!.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(event.clientX - cx, cy - event.clientY) * 180) / Math.PI;
  };

  const onDown = (event: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    startPointer.current = pointerAngle(event);
    startRotation.current = rotation.get();
  };

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    let delta = pointerAngle(event) - startPointer.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const next = Math.max(MIN, Math.min(MAX, startRotation.current + delta));
    rotation.set(next);
    const stop = nearest(next);
    if (stop !== current.current) {
      current.current = stop;
      onChange(stop);
    }
  };

  const onUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    animate(rotation, STOPS[current.current], { type: "spring", stiffness: 400, damping: 18 });
  };

  return (
    <div className="mode-dial">
      <div className="mode-dial-face">
        {labels.map((label, stopIndex) => {
          const angle = STOPS[stopIndex];
          return (
            <button
              key={label}
              type="button"
              className={`mode-dial-stop${stopIndex === index ? " on" : ""}`}
              style={
                {
                  "--angle": `${angle}deg`,
                  "--stop-color": colors[stopIndex],
                } as React.CSSProperties
              }
              onClick={() => onChange(stopIndex)}
              aria-label={`Switch to ${label}`}
            >
              <i />
              <span>{label}</span>
            </button>
          );
        })}

        <motion.div
          ref={knob}
          className="mode-dial-knob"
          style={{ rotate: rotation }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          data-cursor={t("Turn me", "Dreh mich")}
          role="slider"
          aria-label="Mode dial"
          aria-valuemin={0}
          aria-valuemax={labels.length - 1}
          aria-valuenow={index}
          aria-valuetext={labels[index]}
        >
          <b className="mode-dial-notch" />
        </motion.div>
      </div>
      <p className="mode-dial-caption">
        {t("Turn the dial", "Dreh am Regler")}
      </p>
    </div>
  );
}
