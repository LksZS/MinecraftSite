"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { NAV_ITEMS } from "@/lib/data/nav";

/**
 * CHAPTERS — the spine of the site.
 *
 * Seven doors, each one a different material and a different world. Hovering a
 * row slides its colour in from the left and lifts the arrow; the whole list is
 * a single grid so it reads as a table of contents rather than seven cards.
 */

const MATERIALS: Record<string, { top: string; side: string; note: string }> = {
  explore: { top: "#79c05a", side: "#8b6547", note: "Overworld · Nether · End" },
  create: { top: "#43d9d0", side: "#3f5a58", note: "Build, break, repeat" },
  survive: { top: "#ff6b35", side: "#7a2e14", note: "Mobs, crafting, nightfall" },
  marketplace: { top: "#f2d6a2", side: "#8a6a3e", note: "Community-made content" },
  community: { top: "#7ac943", side: "#2f5d3a", note: "Servers, builds, culture" },
  get: { top: "#c9c9c9", side: "#555555", note: "Editions and platforms" },
};

export default function Chapters() {
  const items = NAV_ITEMS.filter((n) => n.id !== "home");

  return (
    <section id="chapters" className="relative z-10 overflow-hidden bg-[#080d09] px-[var(--gutter)] py-20 md:py-28">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.25]" />

      <div className="relative mb-12 flex flex-wrap items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div>
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-10 bg-grass/60" />
            Contents
          </p>
          <h2 className="display mt-4 text-[clamp(32px,5.2vw,68px)] leading-[0.94]">
            Seven ways in.
          </h2>
        </div>
        <p className="max-w-[330px] font-body text-[13px] leading-relaxed text-white/45">
          Each chapter is its own scene, its own palette, its own set of things you can actually do.
        </p>
      </div>

      <ul className="relative border-t border-white/10">
        {items.map((item, i) => {
          const m = MATERIALS[item.id] ?? MATERIALS.explore;
          return (
            <motion.li
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="group relative border-b border-white/10"
            >
              <Link
                href={item.href}
                data-cursor="link"
                data-cursor-label={item.label}
                className="relative flex items-center gap-4 py-5 md:gap-8 md:py-6"
              >
                {/* material swatch slides under the row on hover */}
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 -z-10 w-0 transition-all duration-500 ease-[cubic-bezier(.76,0,.24,1)] group-hover:w-full"
                  style={{ background: `linear-gradient(90deg, ${m.top}22, transparent 70%)` }}
                />

                <span className="w-6 shrink-0 font-display text-[10px] tracking-[0.2em] text-white/25 md:w-10">
                  {item.index}
                </span>

                {/* a single voxel face, coloured per chapter */}
                <span className="relative hidden h-9 w-9 shrink-0 md:block" aria-hidden>
                  <span
                    className="absolute inset-0 transition-transform duration-500 group-hover:-translate-y-1"
                    style={{
                      background: `linear-gradient(160deg, ${m.top} 0 52%, ${m.side} 52% 100%)`,
                      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14), 0 6px 16px rgba(0,0,0,0.5)",
                    }}
                  />
                </span>

                <span className="flex min-w-0 flex-1 flex-col gap-0.5 md:flex-row md:items-baseline md:gap-6">
                  <span className="display text-[clamp(24px,4.4vw,52px)] leading-none text-bone transition-colors duration-300 group-hover:text-white">
                    {item.label}
                  </span>
                  <span className="truncate font-ui text-[10px] uppercase tracking-[0.22em] text-white/30">
                    {m.note}
                  </span>
                </span>

                <span className="shrink-0 font-display text-sm text-white/20 transition-all duration-300 group-hover:translate-x-1 group-hover:text-white">
                  →
                </span>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}
