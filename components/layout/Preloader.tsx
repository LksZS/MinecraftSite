"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

/**
 * Cinematic boot screen: a voxel column stacks block by block while the
 * world is generated. ~1.9s, then a soft exit.
 */
export default function Preloader() {
  const [done, setDone] = useState(false);
  const [progress, setProgress] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.dataset.ready = "false";
    if (reduce) {
      setDone(true);
      document.documentElement.dataset.ready = "true";
      return;
    }
    const total = 1900;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / total);
      setProgress(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setTimeout(() => {
          setDone(true);
          document.documentElement.dataset.ready = "true";
          window.dispatchEvent(new CustomEvent("btb:ready"));
        }, 240);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[200] flex items-center justify-center bg-obsidian-deep"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="relative w-full max-w-[420px] px-8">
            <div className="mb-10 flex h-16 items-end gap-1.5">
              {["#7AC943", "#43D9D0", "#F2D6A2", "#FF6B35", "#e9efe4", "#4d8a2a"].map((c, i) => (
                <motion.div
                  key={c}
                  className="h-7 w-7"
                  style={{ background: c }}
                  initial={{ y: -60, opacity: 0, rotate: i * 12 }}
                  animate={{ y: 0, opacity: 1, rotate: 0 }}
                  transition={{ delay: 0.08 * i, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                />
              ))}
              <motion.div
                className="h-7 w-7 bg-grass/40"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0] }}
                transition={{ repeat: Infinity, duration: 1.2, delay: 0.6 }}
              />
            </div>
            <div className="mb-3 flex items-center justify-between">
              <span className="mono-label">Minecraft · independent concept</span>
              <span className="font-display text-xs tabular-nums text-grass">{progress}%</span>
            </div>
            <div className="h-px w-full overflow-hidden bg-white/10">
              <div
                className="h-full bg-grass transition-[width] duration-100 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-4 font-ui text-[10px] uppercase tracking-[0.24em] text-white/35">
              Generating terrain · loading materials
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
