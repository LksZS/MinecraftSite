"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { hash2 } from "@/lib/utils";

/**
 * PRESS G — creative mode.
 * Gravity is politely suspended for a few seconds: a rain of voxel cubes
 * drifts *upward* while the HUD announces the mode change. Purely decorative,
 * keyboard-triggered, and disabled under prefers-reduced-motion (the badge
 * still appears, without the rain).
 */

const CUBE_COLORS = ["#7AC943", "#43D9D0", "#FF6B35", "#F2D6A2", "#2f5d3a", "#254036"];
const RAIN_COUNT = 42;

function Rain() {
  const cubes = Array.from({ length: RAIN_COUNT }, (_, i) => {
    const a = hash2(i, 3);
    const b = hash2(i, 7);
    const c = hash2(i, 11);
    return {
      id: i,
      left: 3 + a * 94,
      size: 8 + b * 30,
      delay: c * 0.5,
      duration: 2.1 + a * 1.6,
      color: CUBE_COLORS[i % CUBE_COLORS.length],
      tilt: (b - 0.5) * 90,
    };
  });
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {cubes.map((c) => (
        <motion.span
          key={c.id}
          className="absolute block"
          style={{
            left: `${c.left}%`,
            width: c.size,
            height: c.size,
            background: c.color,
            boxShadow: `inset 0 0 0 1px rgba(0,0,0,0.35)`,
          }}
          initial={{ y: "112vh", rotate: c.tilt, opacity: 0 }}
          animate={{ y: "-22vh", rotate: c.tilt + 140, opacity: [0, 0.9, 0.9, 0] }}
          transition={{ duration: c.duration, delay: c.delay, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

export default function EasterEgg() {
  const [active, setActive] = useState(false);
  const reduce = useReducedMotion();

  const trigger = useCallback(() => {
    setActive(true);
    window.setTimeout(() => setActive(false), 4200);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target as HTMLElement)?.isContentEditable) return;
      if (e.key.toLowerCase() === "g" && !e.repeat) trigger();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [trigger]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          className="pointer-events-none fixed inset-0 z-[220] flex items-center justify-center"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          aria-live="polite"
        >
          <div className="absolute inset-0 bg-obsidian/45 backdrop-blur-[2px]" />
          {!reduce && <Rain />}
          <motion.div
            className="relative mx-6 max-w-[560px] border border-grass/40 bg-obsidian/90 px-8 py-7 text-center shadow-[0_0_80px_rgba(122,201,67,0.18)]"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="font-display text-[9px] tracking-[0.34em] text-grass">CREATIVE MODE ENGAGED</p>
            <p className="display mt-3 text-[clamp(34px,5vw,54px)] leading-[0.9]">Gravity is a suggestion.</p>
            <p className="mt-3 font-body text-[13px] text-white/50">
              You found the switch the world forgot to document. Blocks fall upward here — press G again any time.
            </p>
            <div className="mt-5 flex items-center justify-center gap-1.5">
              {CUBE_COLORS.slice(0, 4).map((c) => (
                <span key={c} className="h-2 w-2" style={{ background: c }} />
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
