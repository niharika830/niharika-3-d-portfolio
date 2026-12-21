"use client";

import { motion, useScroll, useSpring } from "motion/react";

/** Thin accent bar across the top of the window that fills as you scroll. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}
