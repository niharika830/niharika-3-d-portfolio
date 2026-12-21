"use client";

import type { ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";

/** Skews and stretches its content with scroll speed, so marquees feel physical. */
export default function VelocityStrip({ children, className }: { children: ReactNode; className?: string }) {
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 300, damping: 50 });
  const skewX = useTransform(velocity, [-2500, 0, 2500], [10, 0, -10]);
  const scaleY = useTransform(velocity, [-2500, 0, 2500], [1.15, 1, 1.15]);
  return (
    <motion.div className={className} style={{ skewX, scaleY }}>
      {children}
    </motion.div>
  );
}
