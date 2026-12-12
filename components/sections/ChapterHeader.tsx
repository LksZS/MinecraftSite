"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const ACCENTS = {
  grass: { line: "bg-grass", text: "text-grass" },
  diamond: { line: "bg-diamond", text: "text-diamond" },
  lava: { line: "bg-lava", text: "text-lava" },
  sand: { line: "bg-sand", text: "text-sand" },
  bone: { line: "bg-bone", text: "text-bone" },
} as const;

/**
 * CHAPTER HEADER — the same skeleton every route opens with, so the seven
 * chapters feel like one publication rather than seven pages.
 */
export default function ChapterHeader({
  index,
  eyebrow,
  title,
  copy,
  accent = "grass",
  children,
}: {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  copy?: string;
  accent?: keyof typeof ACCENTS;
  children?: React.ReactNode;
}) {
  const a = ACCENTS[accent];
  return (
    <section className="relative overflow-hidden px-[var(--gutter)] pb-14 pt-14 md:pb-20 md:pt-20">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.18]" />
      <div
        className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full blur-[160px]"
        style={{ background: "rgba(122,201,67,0.07)" }}
      />

      <div className="relative flex flex-wrap items-end justify-between gap-8">
        <div className="max-w-[820px]">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3"
          >
            <span className={cn("h-px w-10", a.line)} />
            <span className="font-ui text-[10px] uppercase tracking-[0.32em] text-white/40">
              {index} — {eyebrow}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="display mt-5 text-[clamp(38px,7vw,92px)] leading-[0.9]"
          >
            {title}
          </motion.h1>
        </div>

        {copy && (
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-[380px] font-body text-[13.5px] leading-relaxed text-white/50"
          >
            {copy}
          </motion.p>
        )}
        {children}
      </div>
    </section>
  );
}
