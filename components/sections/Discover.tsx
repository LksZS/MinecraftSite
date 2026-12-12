"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { CHAPTERS } from "@/lib/data/discover";
import { cn } from "@/lib/utils";

const CreativeScene = dynamic(() => import("@/components/three/CreativeScene"), { ssr: false });

const ACCENTS: Record<string, string> = {
  exploration: "#7AC943",
  construction: "#43D9D0",
  survival: "#FF6B35",
  creativity: "#F2D6A2",
  multiplayer: "#7AC943",
  community: "#43D9D0",
};

/**
 * DISCOVER — editorial chapter. Six aspects of the universe, each with a
 * different composition: split, monumental or stacked. Scroll-linked motion
 * gives the section its own pacing.
 */
export default function Discover() {
  return (
    <section id="discover" className="relative z-10 overflow-hidden bg-obsidian-deep">
      <div className="border-y border-white/[0.07] px-[var(--gutter)] py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="h-px w-8 bg-diamond" />
            <span className="eyebrow text-diamond">Discover</span>
          </div>
          <p className="font-display text-[10px] tracking-[0.28em] text-white/30">THE UNIVERSE / SIX CHAPTERS</p>
        </div>
      </div>

      {CHAPTERS.map((ch) => (
        <Chapter key={ch.id} ch={ch} />
      ))}

      <Link
        href="/about"
        className="group flex items-center justify-between border-t border-white/[0.07] px-[var(--gutter)] py-12 transition-colors hover:bg-white/[0.02]"
        data-cursor="link"
      >
        <span className="display text-[clamp(28px,4vw,56px)] transition-transform duration-500 group-hover:translate-x-3">
          Read the manifesto
        </span>
        <span className="font-display text-3xl text-grass">→</span>
      </Link>
    </section>
  );
}

function Chapter({ ch }: { ch: (typeof CHAPTERS)[number] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.85, 1], [0, 1, 1, 0.4]);
  const accent = ACCENTS[ch.id];

  if (ch.layout === "monumental") {
    return (
      <div ref={ref} className="relative border-b border-white/[0.07] px-[var(--gutter)] py-24 md:py-32">
        <motion.div style={{ y }}>
          <div className="flex items-baseline gap-6">
            <span className="font-display text-[10px] tracking-[0.3em]" style={{ color: accent }}>
              {ch.index}
            </span>
            <span className="h-px flex-1 bg-white/15" />
            <span className="font-display text-[10px] tracking-[0.3em] text-white/40">{ch.eyebrow.toUpperCase()}</span>
          </div>
          <h3 className="display mt-8 text-[clamp(52px,10vw,148px)] leading-[0.86]">
            {ch.title.split("\n").map((line, i) => (
              <span key={i} className="block">
                {i === ch.title.split("\n").length - 1 ? (
                  <>
                    <span className="text-outline">{line.replace(/\.$/, "")}</span>
                    <span style={{ color: accent }}>.</span>
                  </>
                ) : (
                  line
                )}
              </span>
            ))}
          </h3>
          <div className="mt-10 grid gap-8 md:grid-cols-[1fr_1fr_auto] md:items-end">
            <p className="max-w-[460px] font-body text-[14px] leading-relaxed text-white/60">{ch.body}</p>
            <p className="max-w-[280px] font-body text-[12px] italic leading-relaxed text-white/35">{ch.aside}</p>
            <div className="text-right">
              <p className="font-display text-[clamp(36px,5vw,64px)] leading-none" style={{ color: accent }}>
                {ch.stat.value}
              </p>
              <p className="mt-2 font-display text-[9px] tracking-[0.22em] text-white/35">{ch.stat.label.toUpperCase()}</p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (ch.layout === "split") {
    return (
      <div ref={ref} className="grid border-b border-white/[0.07] lg:grid-cols-2">
        <div className="relative order-2 h-[380px] overflow-hidden border-t border-white/[0.07] lg:order-1 lg:h-auto lg:min-h-[520px] lg:border-r lg:border-t-0">
          <CreativeScene accent={accent} className="h-full w-full" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent to-obsidian-deep/60" />
          <span className="absolute left-6 top-6 font-display text-[9px] tracking-[0.3em] text-white/35">
            LIVE MODEL / {ch.index}
          </span>
        </div>
        <motion.div style={{ opacity }} className="order-1 flex flex-col justify-center px-[var(--gutter)] py-20 lg:order-2 lg:py-28">
          <div className="flex items-center gap-4">
            <span className="font-display text-[10px] tracking-[0.3em]" style={{ color: accent }}>
              {ch.index}
            </span>
            <span className="h-px w-10 bg-white/20" />
            <span className="eyebrow" style={{ color: accent }}>
              {ch.eyebrow}
            </span>
          </div>
          <h3 className="display mt-6 text-[clamp(38px,5.6vw,80px)]">{ch.title}</h3>
          <p className="mt-6 max-w-[420px] font-body text-[14px] leading-relaxed text-white/60">{ch.body}</p>
          <p className="mt-4 max-w-[360px] font-body text-[12px] italic text-white/35">{ch.aside}</p>
          <div className="mt-10 flex items-end gap-6 border-t border-white/10 pt-6">
            <p className="font-display text-4xl" style={{ color: accent }}>
              {ch.stat.value}
            </p>
            <p className="mb-1 font-display text-[9px] tracking-[0.22em] text-white/35">{ch.stat.label.toUpperCase()}</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative overflow-hidden border-b border-white/[0.07] px-[var(--gutter)] py-24 md:py-28">
      <motion.div style={{ y }} className="pointer-events-none absolute -right-10 top-1/2 hidden -translate-y-1/2 select-none md:block">
        <span className="font-display text-[24vw] font-semibold leading-none text-white/[0.03]">{ch.index}</span>
      </motion.div>
      <div className="relative grid gap-10 md:grid-cols-[0.7fr_1.3fr]">
        <div>
          <div className="flex items-center gap-4">
            <span className="font-display text-[10px] tracking-[0.3em]" style={{ color: accent }}>
              {ch.index}
            </span>
            <span className="h-px w-10 bg-white/20" />
            <span className="eyebrow" style={{ color: accent }}>
              {ch.eyebrow}
            </span>
          </div>
          <p className="mt-8 font-display text-[clamp(40px,4.5vw,64px)] leading-none" style={{ color: accent }}>
            {ch.stat.value}
          </p>
          <p className="mt-2 max-w-[200px] font-display text-[9px] tracking-[0.22em] text-white/35">
            {ch.stat.label.toUpperCase()}
          </p>
        </div>
        <div>
          <h3 className="display whitespace-pre-line text-[clamp(34px,5vw,72px)]">{ch.title}</h3>
          <p className="mt-6 max-w-[560px] font-body text-[14px] leading-relaxed text-white/60">{ch.body}</p>
          <p className="mt-4 font-body text-[12px] italic text-white/35">{ch.aside}</p>
        </div>
      </div>
    </div>
  );
}
