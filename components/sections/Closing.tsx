"use client";

import Link from "next/link";
import { motion } from "motion/react";

/** Closing CTA — oversized type, one action, and an easter-egg hint. */
export default function Closing() {
  return (
    <section className="relative z-10 overflow-hidden bg-obsidian px-[var(--gutter)] py-28 md:py-40">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(122,201,67,0.16),transparent_60%)]" />
      <div className="relative text-center">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="eyebrow"
        >
          The world is waiting
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="display mx-auto mt-6 max-w-[1100px] text-[clamp(44px,9vw,140px)] leading-[0.88]"
        >
          YOUR IMAGINATION
          <br />
          IS THE ONLY <span className="text-grass">BOUNDARY.</span>
        </motion.h2>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-3"
        >
          <Link href="/block-lab" className="btn-primary group" data-cursor="link" data-cursor-label="Build">
            <span>Start building</span>
            <span className="btn-arrow">→</span>
          </Link>
          <Link href="/worlds" className="btn-ghost" data-cursor="link">
            Explore the biomes
          </Link>
        </motion.div>
        <p className="mt-16 font-display text-[9px] tracking-[0.3em] text-white/20">
          PSST — PRESS G ANYWHERE. THE WORLD LISTENS.
        </p>
      </div>
    </section>
  );
}
