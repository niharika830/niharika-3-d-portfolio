"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Wipes its children up from behind a mask the first time they scroll into view.
 * Used for the big section headings.
 */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  // The observer sits on an unclipped wrapper: a fully clipped element never
  // counts as "in view", so the clip lives on the inner layer.
  return (
    <motion.div
      className={["reveal", className].filter(Boolean).join(" ")}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.35 }}
    >
      <motion.div
        variants={{
          hidden: { clipPath: "inset(0 0 100% 0)", y: 70 },
          show: { clipPath: "inset(0 0 -10% 0)", y: 0, transition: { duration: 1, delay, ease } },
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Fades and lifts each child in turn as the group enters the screen. */
export function Stagger({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "ul";
}) {
  const Tag = as === "ul" ? motion.ul : motion.div;
  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      variants={{ show: { transition: { staggerChildren: 0.09 } } }}
    >
      {children}
    </Tag>
  );
}

export const staggerItem = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};
