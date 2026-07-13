"use client";

import { AnimatePresence, motion } from "motion/react";

export type CharacterRole =
  | "systems"
  | "ai"
  | "builder"
  | "researcher";

type Props = {
  role: CharacterRole | null;
};

const roleImages: Record<CharacterRole, string> = {
  systems: "/niharika-systems-thinker.png",
  ai: "/niharika-ai-engineer.png",
  builder: "/niharika-fullstack-builder.png",
  researcher: "/niharika-researcher.png",
};

export default function AnimatedCharacter({ role }: Props) {
  const source =
    role === null
      ? "/niharika-idle.png"
      : roleImages[role];

  const alt =
    role === null
      ? "Niharika in idle mode"
      : `Niharika in ${role} mode`;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={role ?? "idle"}
        className="simple-animated-character"
        initial={{
          opacity: 0,
          scale: 0.97,
          y: 10,
        }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
        }}
        exit={{
          opacity: 0,
          scale: 0.97,
          y: 6,
        }}
        transition={{
          duration: 0.35,
          ease: [0.2, 0.8, 0.2, 1],
        }}
      >
        <img
          src={source}
          alt={alt}
          draggable={false}
        />
      </motion.div>
    </AnimatePresence>
  );
}