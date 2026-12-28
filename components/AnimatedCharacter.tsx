"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useMotionValue,
  useTransform,
  type MotionValue,
  type TargetAndTransition,
} from "motion/react";
import { useLang } from "@/lib/i18n";

export type CharacterRole =
  | "systems"
  | "ai"
  | "builder"
  | "researcher";

type Mode = CharacterRole | "idle";

type Props = {
  role: CharacterRole | null;
  /** Pointer position over the hero, -1..1 (already smoothed). */
  lookX?: MotionValue<number>;
  lookY?: MotionValue<number>;
};

/** [left, top, width, height] as fractions of the picture. */
type Box = [number, number, number, number];

type Blink = { box: Box; half: string; closed: string };

type Prop = {
  src: string;
  box: Box;
  /** Looping float animation. */
  float: TargetAndTransition;
  /** How many pixels it drifts toward the cursor. */
  follow: number;
};

type Rig = {
  /** The picture with any floating props removed (they're layered back on top). */
  body: string;
  /** Eyelid frames, painted to fit this picture's eyes exactly. */
  blink?: Blink;
  props?: Prop[];
  /** A glowing screen to add a light sweep to. */
  screen?: Box;
  /** A second pose she drifts into now and then (idle ↔ thinking). */
  alt?: { body: string; blink?: Blink };
};

const F = "/figure";

const floatLoop = (y: number, duration: number, delay = 0, rotate = 0): TargetAndTransition => ({
  y: [0, -y, 0],
  rotate: rotate ? [-rotate, rotate, -rotate] : 0,
  transition: { duration, delay, repeat: Infinity, ease: "easeInOut" },
});

const RIGS: Record<Mode, Rig> = {
  idle: {
    body: "/niharika-idle.png",
    blink: {
      box: [0.43917, 0.09325, 0.11935, 0.01646],
      half: `${F}/niharika-idle-blink-half.png`,
      closed: `${F}/niharika-idle-blink-closed.png`,
    },
    alt: {
      body: `${F}/niharika-figure-think.png`,
      blink: {
        box: [0.44728, 0.09325, 0.11587, 0.0203],
        half: `${F}/niharika-figure-think-blink-half.png`,
        closed: `${F}/niharika-figure-think-blink-closed.png`,
      },
    },
  },
  systems: {
    body: `${F}/niharika-systems-thinker-body.png`,
    blink: {
      box: [0.41299, 0.09753, 0.11717, 0.02192],
      half: `${F}/niharika-systems-thinker-blink-half.png`,
      closed: `${F}/niharika-systems-thinker-blink-closed.png`,
    },
    props: [
      {
        src: `${F}/niharika-systems-thinker-cloud.png`,
        box: [0.62645, 0.15014, 0.30858, 0.09753],
        float: floatLoop(9, 3.4, 0, 1.2),
        follow: 6,
      },
    ],
  },
  ai: {
    body: `${F}/niharika-ai-engineer-body.png`,
    blink: {
      box: [0.45023, 0.11312, 0.11806, 0.01647],
      half: `${F}/niharika-ai-engineer-blink-half.png`,
      closed: `${F}/niharika-ai-engineer-blink-closed.png`,
    },
    props: [
      { src: `${F}/niharika-ai-engineer-bot-a.png`, box: [0.11458, 0.17683, 0.16898, 0.07963], float: floatLoop(12, 2.6, 0, 5), follow: 10 },
      { src: `${F}/niharika-ai-engineer-bot-b.png`, box: [0.65046, 0.08731, 0.20139, 0.08127], float: floatLoop(9, 2.2, 0.5, 4), follow: 14 },
      { src: `${F}/niharika-ai-engineer-bot-c.png`, box: [0.71412, 0.18506, 0.20718, 0.10653], float: floatLoop(14, 3.1, 1, 6), follow: 8 },
    ],
  },
  builder: {
    body: "/niharika-fullstack-builder.png",
    blink: {
      box: [0.42227, 0.13542, 0.12065, 0.01645],
      half: `${F}/niharika-fullstack-builder-blink-half.png`,
      closed: `${F}/niharika-fullstack-builder-blink-closed.png`,
    },
    screen: [0.7285, 0.1617, 0.2413, 0.0959],
  },
  // Her eyes are already lowered to the notebook here, so no blink layer.
  researcher: {
    body: "/niharika-researcher.png",
  },
};

type Rect = { left: number; top: number; width: number; height: number };

/** The box the picture actually fills inside its container (object-fit: contain, anchored bottom-centre). */
function containedRect(img: HTMLImageElement): Rect | null {
  const { naturalWidth: nw, naturalHeight: nh, clientWidth: W, clientHeight: H } = img;
  if (!nw || !nh || !W || !H) return null;
  const scale = Math.min(W / nw, H / nh);
  const width = nw * scale;
  const height = nh * scale;
  return { left: (W - width) / 2, top: H - height, width, height };
}

const random = (min: number, max: number) => min + Math.random() * (max - min);
const boxStyle = ([l, t, w, h]: Box) => ({
  left: `${l * 100}%`,
  top: `${t * 100}%`,
  width: `${w * 100}%`,
  height: `${h * 100}%`,
});
const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Swaps in the half-closed and closed eyelid frames every few seconds. */
function useBlink() {
  const [frame, setFrame] = useState<0 | 1 | 2>(0);
  useEffect(() => {
    if (reducedMotion()) return;
    let alive = true;
    let timer: number;
    const wait = (ms: number) => new Promise((resolve) => (timer = window.setTimeout(resolve, ms)));
    const blinkOnce = async () => {
      setFrame(1);
      await wait(45);
      setFrame(2);
      await wait(85);
      setFrame(1);
      await wait(45);
      setFrame(0);
    };
    (async () => {
      await wait(1200);
      while (alive) {
        await blinkOnce();
        if (alive && Math.random() < 0.22) {
          await wait(140);
          await blinkOnce();
        }
        await wait(random(2200, 5000));
      }
    })();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, []);
  return frame;
}

function BlinkLayer({ blink, frame }: { blink?: Blink; frame: 0 | 1 | 2 }) {
  if (!blink) return null;
  return (
    <>
      {/* Both frames stay mounted (and loaded) so the swap is instant. */}
      <img className="fig-layer" src={blink.half} alt="" draggable={false} style={{ ...boxStyle(blink.box), opacity: frame === 1 ? 1 : 0 }} />
      <img className="fig-layer" src={blink.closed} alt="" draggable={false} style={{ ...boxStyle(blink.box), opacity: frame === 2 ? 1 : 0 }} />
    </>
  );
}

function FloatingProp({ prop, lookX, lookY }: { prop: Prop; lookX: MotionValue<number>; lookY: MotionValue<number> }) {
  const x = useTransform(lookX, (v) => v * prop.follow);
  const y = useTransform(lookY, (v) => v * prop.follow * 0.5);
  return (
    <motion.div className="fig-layer fig-prop" style={{ ...boxStyle(prop.box), x, y }}>
      <motion.img src={prop.src} alt="" draggable={false} animate={reducedMotion() ? undefined : prop.float} />
    </motion.div>
  );
}

export default function AnimatedCharacter({ role, lookX, lookY }: Props) {
  const { t } = useLang();
  const mode: Mode = role ?? "idle";
  const rig = RIGS[mode];
  const alt = role === null ? "Niharika in idle mode" : `Niharika in ${role} mode`;

  const imgRef = useRef<HTMLImageElement>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [thinking, setThinking] = useState(false);

  const fallbackX = useMotionValue(0);
  const fallbackY = useMotionValue(0);
  const lx = lookX ?? fallbackX;
  const ly = lookY ?? fallbackY;

  // The figure turns very slightly toward the cursor.
  const rotateY = useTransform(lx, [-1, 1], [-5, 5]);
  const rotateX = useTransform(ly, [-1, 1], [2, -2]);
  const lean = useTransform(lx, [-1, 1], [-1.2, 1.2]);

  const body = useAnimationControls();
  const blinkFrame = useBlink();

  const measure = useCallback(() => {
    if (imgRef.current) setRect(containedRect(imgRef.current));
  }, []);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (img.complete) measure();
    const observer = new ResizeObserver(measure);
    observer.observe(img);
    return () => observer.disconnect();
  }, [measure, mode]);

  // Idle only: now and then she drifts into a thinking pose (hand to chin, glance away), then back.
  useEffect(() => {
    setThinking(false);
    if (mode !== "idle" || reducedMotion()) return;
    let timer: number;
    const loop = (next: boolean) => {
      timer = window.setTimeout(
        () => {
          setThinking(next);
          loop(!next);
        },
        next ? random(5000, 8000) : random(3000, 4200),
      );
    };
    loop(true);
    return () => window.clearTimeout(timer);
  }, [mode]);

  // Small weight shifts every few seconds.
  useEffect(() => {
    if (reducedMotion()) return;
    let timer: number;
    let alive = true;
    const moves: TargetAndTransition[] = [
      { rotate: [0, -1.2, -1.2, 0], transition: { duration: 2.4, times: [0, 0.3, 0.7, 1], ease: "easeInOut" } },
      { rotate: [0, 1, 1, 0], transition: { duration: 2.2, times: [0, 0.3, 0.7, 1], ease: "easeInOut" } },
      { y: [0, -3, 0], transition: { duration: 1.2, ease: "easeInOut" } },
    ];
    const loop = () => {
      timer = window.setTimeout(async () => {
        if (!alive) return;
        await body.start(moves[Math.floor(Math.random() * moves.length)]);
        if (alive) loop();
      }, random(4000, 7500));
    };
    loop();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [body]);

  const fade = { duration: 0.7, ease: "easeInOut" } as const;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={mode}
        className="simple-animated-character"
        initial={{ opacity: 0, scale: 0.94, y: 14, rotateY: -50 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateY: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 6, rotateY: 50 }}
        transition={{ type: "spring", stiffness: 200, damping: 22 }}
        style={{ transformPerspective: 1000 }}
      >
        <motion.div
          className="figure-stage"
          style={{ rotateY, rotateX, rotate: lean, transformPerspective: 1000 }}
          data-cursor={t("Hi!", "Hallo!")}
          onClick={() => body.start({ y: [0, -10, 0, -3, 0], transition: { duration: 0.6, ease: "easeOut" } })}
        >
          <motion.div className="figure-body" animate={body}>
            <div className="figure-breath">
              {/* The main picture; also the size reference for every layer on top. */}
              <motion.img
                ref={imgRef}
                className="fig-base"
                src={rig.body}
                alt={alt}
                draggable={false}
                onLoad={measure}
                initial={false}
                animate={{ opacity: thinking ? 0 : 1 }}
                transition={fade}
              />

              {rect && (
                <div
                  className="fig-content"
                  style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }}
                  aria-hidden="true"
                >
                  <motion.div className="fig-group" initial={false} animate={{ opacity: thinking ? 0 : 1 }} transition={fade}>
                    <BlinkLayer blink={rig.blink} frame={thinking ? 0 : blinkFrame} />
                  </motion.div>

                  {rig.alt && (
                    <motion.div className="fig-group" initial={false} animate={{ opacity: thinking ? 1 : 0 }} transition={fade}>
                      <img className="fig-layer fig-full" src={rig.alt.body} alt="" draggable={false} />
                      <BlinkLayer blink={rig.alt.blink} frame={thinking ? blinkFrame : 0} />
                    </motion.div>
                  )}

                  {rig.screen && (
                    <div className="fig-layer fig-screen" style={boxStyle(rig.screen)}>
                      <i />
                    </div>
                  )}

                  {rig.props?.map((prop) => (
                    <FloatingProp key={prop.src} prop={prop} lookX={lx} lookY={ly} />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
