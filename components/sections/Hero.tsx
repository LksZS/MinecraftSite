"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { scrollToId } from "@/components/layout/SmoothScroll";
import WordMark from "@/components/brand/WordMark";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

/**
 * HERO — the product is the identity.
 *
 * The wordmark is the composition: it sits dead-centre over a living voxel
 * world, with a smaller line beneath it and nothing else competing. The camera
 * follows the pointer and dives into the terrain on "Enter world".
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
        scrollToId("#chapters");
      },
      reduce ? 200 : 1150,
    );
  }, [entering]);

  return (
    <section id="home" className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-[#0a1410]">
      <HeroScene entering={entering} />

      {/* sky grade: darker at the edges, a warm shaft from the upper right */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_50%_38%,transparent_30%,rgba(4,10,7,0.55)_78%,rgba(3,8,5,0.85)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-40 bg-gradient-to-b from-[#060c08]/85 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-52 bg-gradient-to-t from-[#070d09] to-transparent" />

      <AnimatePresence>
        {!entered && (
          <motion.div
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-[var(--gutter)]"
            animate={entering ? { opacity: 0, scale: 1.04, filter: "blur(10px)" } : {}}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.05, duration: 0.9 }}
              className="mb-5 flex items-center gap-3 font-ui text-[9.5px] uppercase tracking-[0.42em] text-white/45"
            >
              <span className="h-px w-8 bg-grass/70" />
              An independent interactive experience
              <span className="h-px w-8 bg-grass/70" />
            </motion.p>

            <div className="relative">
              {/* the logo itself, left to breathe */}
              <motion.div
                initial={{ opacity: 0, y: 34, filter: "blur(14px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ delay: 0.9, duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-[min(86vw,980px)]"
              >
                <WordMark text="MINECRAFT" scale={10} depth={5} fluid className="mc-wordmark w-full" />
                <span className="mc-blade" aria-hidden />
              </motion.div>

              {/* splash line, riding the wordmark's shoulder */}
              <motion.span
                initial={{ opacity: 0, scale: 0.85, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: -14 }}
                transition={{ delay: 1.8, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="absolute -right-4 top-1/2 hidden font-body text-[13px] font-extrabold italic text-[#ffff5a] [text-shadow:2px_2px_0_#3a3a00] md:block lg:-right-16 lg:text-[15px]"
              >
                Fan project!
              </motion.span>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5, duration: 0.9 }}
              className="mt-7 max-w-[540px] text-center font-body text-[14px] leading-relaxed text-white/60 md:text-[16px]"
            >
              Explore infinite worlds. Build anything. Survive the night.
              <span className="block text-white/35">A hand-built tribute to the sandbox that started it all.</span>
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.7, duration: 0.9 }}
              className="pointer-events-auto mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <button onClick={enter} className="btn-primary group" data-cursor="link" data-cursor-label="Enter">
                <span>Enter the world</span>
                <span className="btn-arrow">→</span>
              </button>
              <a href="#chapters" className="btn-ghost" data-cursor="link">
                Explore chapters
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HUD strip: coordinates left, camera hint right — the game's own furniture */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-[var(--gutter)] pb-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
          className="flex items-center gap-3"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-grass opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-grass" />
          </span>
          <span className="font-ui text-[9px] uppercase tracking-[0.28em] text-white/40">
            Live world · seed 0xB10CK
          </span>
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.2, duration: 1 }}
          className="hidden text-right font-ui text-[9px] uppercase tracking-[0.24em] text-white/30 md:block"
        >
          Move to look · Scroll to continue
        </motion.p>
      </div>
    </section>
  );
}
