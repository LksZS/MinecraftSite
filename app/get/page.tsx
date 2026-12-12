import type { Metadata } from "next";
import ChapterHeader from "@/components/sections/ChapterHeader";
import { EDITIONS, OFFICIAL_LINKS, DISCLAIMER } from "@/lib/data/chapters";

export const metadata: Metadata = {
  title: "Get Minecraft",
  description: "Editions and platforms, with links to the official stores where Minecraft is sold.",
};

/**
 * GET MINECRAFT — a directory, not a shop.
 * Every action opens the official channel; no price, SKU or stock is invented
 * here, because those change and the site is not the seller.
 */
export default function GetPage() {
  return (
    <main className="pt-[var(--nav-h)]">
      <ChapterHeader
        index="07"
        eyebrow="Get Minecraft"
        title={
          <>
            Pick your platform.
            <br />
            <span className="text-diamond">Then pick a block.</span>
          </>
        }
        copy="Minecraft runs on almost everything. This page lists the editions that exist and sends you to the official stores — the only places that sell it."
        accent="diamond"
      />

      <section className="px-[var(--gutter)] pb-12">
        <div className="grid gap-4 lg:grid-cols-3">
          {EDITIONS.map((ed) => (
            <article
              key={ed.id}
              className="group relative flex flex-col overflow-hidden border border-white/10 bg-white/[0.02] p-6 transition-colors duration-500 hover:border-white/25 md:p-7"
            >
              {/* a stack of three voxels, shaded, as the edition's badge */}
              <div className="mb-6 flex gap-1.5" aria-hidden>
                {[0.55, 0.8, 1].map((o, i) => (
                  <span
                    key={i}
                    className="block h-4 w-4"
                    style={{
                      background: `linear-gradient(160deg, ${ed.top} 0 50%, ${ed.side} 50% 100%)`,
                      opacity: o,
                      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)",
                    }}
                  />
                ))}
              </div>

              <h2 className="font-display text-2xl text-bone">{ed.name}</h2>
              <p className="mt-1 font-ui text-[9px] uppercase tracking-[0.22em] text-white/35">{ed.platform}</p>
              <p className="mt-4 font-body text-[13.5px] leading-relaxed text-white/55">{ed.tagline}</p>

              <ul className="mt-5 flex-1 space-y-2">
                {ed.points.map((p) => (
                  <li key={p} className="flex gap-2.5 font-body text-[12.5px] leading-relaxed text-white/45">
                    <span className="mt-1.5 h-1 w-1 shrink-0" style={{ background: ed.top }} />
                    {p}
                  </li>
                ))}
              </ul>

              <a
                href={ed.href}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-6 justify-center !text-[10px]"
                data-cursor="link"
              >
                {ed.cta} <span className="btn-arrow">↗</span>
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-white/10 px-[var(--gutter)] py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <p className="eyebrow">Official channels</p>
          <p className="font-body text-[12px] text-white/30">Every link opens the real storefront.</p>
        </div>
        <div className="mt-6 grid gap-px overflow-hidden border border-white/10 bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-3">
          {OFFICIAL_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 bg-obsidian px-5 py-4 transition-colors hover:bg-obsidian-soft"
              data-cursor="link"
            >
              <span>
                <span className="block font-display text-[13px] text-bone">{l.label}</span>
                <span className="block font-ui text-[9px] uppercase tracking-[0.2em] text-white/30">{l.note}</span>
              </span>
              <span className="text-white/25 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-grass">
                ↗
              </span>
            </a>
          ))}
        </div>

        <p className="mx-auto mt-12 max-w-[820px] text-center font-body text-[12px] leading-relaxed text-white/35">
          {DISCLAIMER}
        </p>
      </section>
    </main>
  );
}
