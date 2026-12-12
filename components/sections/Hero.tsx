"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { scrollToId } from "@/components/layout/SmoothScroll";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

/**
 * HERO — Enter the world.
 * Title lockup floats over the 3D island; the CTA dives the camera into the
 * scene, then hands off to the World Explorer below.
 */
export default function Hero() {
  const [entering, setEntering] = useState(false);
  const [entered, setEntered] = useState(false);

  const enter = useCallback(() => {
    if (entering) return;
    setEntering(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        setEntered(true);
        scrollToId("#worlds");
      },
      reduce ? 200 : 1150,
    );
  }, [entering]);

  return (
    <section id="home" className="relative h-[100svh] min-h-[640px] w-full overflow-hidden">
      <HeroScene entering={entering} />

      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_65%,#142b1b_0%,#0a100c_55%,#080c09_100%)]" />
      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_60%_45%,transparent_38%,rgba(5,9,7,0.6)_100%)]" />
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[62%] bg-gradient-to-r from-obsidian-deep/85 via-obsidian-deep/35 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-obsidian-deep/80 to-transparent" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-[var(--gutter)] pb-7">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="flex items-center gap-3"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-grass opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-grass" />
          </span>
          <span className="font-ui text-[10px] uppercase tracking-[0.24em] text-white/55">
            Live world · seed 0xB10CK
          </span>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.7, duration: 1 }}
          className="hidden text-right md:block"
        >
          <p className="font-ui text-[10px] uppercase tracking-[0.24em] text-white/40">
            Move to shift perspective · Scroll to dive
          </p>
          <p className="mt-1 font-display text-[10px] tracking-[0.18em] text-white/25">X 0 · Y 4.2 · Z 13</p>
        </motion.div>
      </div>

      <AnimatePresence>
        {!entered && (
          <motion.div
            className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-center px-[var(--gutter)]"
            animate={entering ? { opacity: 0, y: -60, filter: "blur(8px)" } : {}}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="max-w-[1100px]">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.15, duration: 0.9 }}
                className="mb-6 flex items-center gap-4"
              >
                <span className="h-px w-12 bg-grass" />
                <span className="eyebrow">An interactive world · 2026</span>
              </motion.div>

              <h1 className="display text-[clamp(56px,11.2vw,168px)] leading-[0.86]">
                <span className="block overflow-hidden">
                  <motion.span
                    className="block"
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    transition={{ delay: 1.05, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                  >
                    BEYOND
                  </motion.span>
                </span>
                <span className="block overflow-hidden">
                  <motion.span
                    className="block text-grass"
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    transition={{ delay: 1.16, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                  >
                    THE BLOCK<span className="text-bone">.</span>
                  </motion.span>
                </span>
              </h1>

              <div className="mt-8 flex flex-col gap-8 md:mt-10 md:flex-row md:items-end md:justify-between md:gap-16">
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.45, duration: 0.9 }}
                  className="pointer-events-auto max-w-[430px]"
                >
                  <p className="font-body text-[15px] leading-relaxed text-white/65 md:text-[17px]">
                    A world without limits. Your imagination is the only boundary.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button onClick={enter} className="btn-primary group" data-cursor="link" data-cursor-label="Enter">
                      <span>Explore the world</span>
                      <span className="btn-arrow">→</span>
                    </button>
                    <a href="#worlds" className="btn-ghost" data-cursor="link">
                      Skip intro
                    </a>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.8, duration: 1 }}
                  className="hidden flex-col items-end gap-3 md:flex"
                >
                  <div className="flex items-center gap-2">
                    {[
                      ["grass", "#7AC943"],
                      ["diamond", "#43D9D0"],
                      ["lava", "#FF6B35"],
                      ["sand", "#F2D6A2"],
                      ["obsidian", "#2a2438"],
                    ].map(([n, c]) => (
                      <span
                        key={n}
                        className="block h-6 w-6 border border-white/10 transition-transform duration-300 hover:-translate-y-1.5"
                        style={{ background: c }}
                      />
                    ))}
                  </div>
                  <p className="font-ui text-[9px] uppercase tracking-[0.26em] text-white/35">
                    Material palette — 05 of 12
                  </p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!entered && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.1 }}
          className="pointer-events-none absolute bottom-24 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex"
        >
          <span className="font-ui text-[9px] uppercase tracking-[0.3em] text-white/35">Scroll</span>
          <span className="relative block h-12 w-px overflow-hidden bg-white/15">
            <span className="absolute inset-x-0 top-0 h-4 animate-[scan_2.2s_ease-in-out_infinite] bg-grass" />
          </span>
        </motion.div>
      )}
    </section>
  );
}
