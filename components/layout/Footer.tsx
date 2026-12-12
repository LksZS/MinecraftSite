"use client";

import Link from "next/link";
import { NAV_ITEMS } from "@/lib/data/nav";
import WordMark from "@/components/brand/WordMark";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-obsidian-deep">
      <div className="relative overflow-hidden border-b border-white/[0.06] py-6">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex items-center gap-8">
              {Array.from({ length: 8 }).map((_, i) => (
                <span
                  key={i}
                  className="flex items-center gap-8 font-display text-[11px] uppercase tracking-[0.32em] text-white/25"
                >
                  Explore
                  <span className="inline-block h-1.5 w-1.5 rotate-45 bg-grass" />
                  Create
                  <span className="inline-block h-1.5 w-1.5 rotate-45 bg-diamond" />
                  Discover
                  <span className="inline-block h-1.5 w-1.5 rotate-45 bg-lava" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="px-[var(--gutter)] pb-8 pt-16">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <WordMark text="MINECRAFT" scale={5} depth={3} />
            <p className="mt-5 max-w-[330px] font-body text-[13px] leading-relaxed text-white/45">
              An independent, non-commercial interactive study of Minecraft — the worlds, the
              building, the creatures and the community. Built in the browser.
            </p>
          </div>

          <nav aria-label="Chapters" className="space-y-3">
            <p className="mono-label mb-4">Chapters</p>
            {NAV_ITEMS.map((item) => (
              <div key={item.id}>
                <Link href={item.href} className="link-reveal font-ui text-[13px] text-white/65 hover:text-grass" data-cursor="link">
                  {item.label}
                </Link>
              </div>
            ))}
          </nav>

          <div className="space-y-3">
            <p className="mono-label mb-4">Official</p>
            {[
              { label: "minecraft.net", href: "https://www.minecraft.net/" },
              { label: "Marketplace", href: "https://www.minecraft.net/en-us/marketplace" },
              { label: "Education", href: "https://education.minecraft.net/" },
              { label: "Help & support", href: "https://help.minecraft.net/" },
              { label: "Bug tracker", href: "https://bugs.mojang.com/" },
            ].map((l) => (
              <p key={l.label}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-ui text-[13px] text-white/65 hover:text-grass"
                  data-cursor="link"
                >
                  {l.label} ↗
                </a>
              </p>
            ))}
          </div>

          <div>
            <p className="mono-label mb-4">Metadata</p>
            <dl className="space-y-3 font-ui text-[12px]">
              <div className="flex justify-between border-b border-white/[0.06] pb-2">
                <dt className="text-white/35">Released</dt>
                <dd className="text-white/75">2009</dd>
              </div>
              <div className="flex justify-between border-b border-white/[0.06] pb-2">
                <dt className="text-white/35">Studio</dt>
                <dd className="text-white/75">Mojang Studios</dd>
              </div>
              <div className="flex justify-between border-b border-white/[0.06] pb-2">
                <dt className="text-white/35">Stack</dt>
                <dd className="text-white/75">Next · R3F · GSAP</dd>
              </div>
              <div className="flex justify-between border-b border-white/[0.06] pb-2">
                <dt className="text-white/35">Status</dt>
                <dd className="flex items-center gap-2 text-grass">
                  <span className="inline-block h-1.5 w-1.5 animate-pulse-soft rounded-full bg-grass" />
                  Live
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/[0.08] pt-6 md:flex-row md:items-center md:justify-between">
          <p className="font-ui text-[10px] uppercase tracking-[0.18em] text-white/30">
            Independent concept project · not affiliated with Mojang or Microsoft · Minecraft is a trademark of Mojang Synergies AB
          </p>
          <p className="font-display text-[10px] tracking-[0.22em] text-white/25">BUILT BY HAND · ONE BLOCK AT A TIME</p>
        </div>
      </div>
    </footer>
  );
}
