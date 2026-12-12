import type { Metadata } from "next";
import Link from "next/link";
import ChapterHeader from "@/components/sections/ChapterHeader";
import { MARKETPLACE_IDEAS, DISCLAIMER } from "@/lib/data/chapters";

export const metadata: Metadata = {
  title: "Marketplace",
  description: "What the Minecraft Marketplace is: community-made adventure maps, skins, texture packs and worlds.",
};

export default function MarketplacePage() {
  return (
    <main className="pt-[var(--nav-h)]">
      <ChapterHeader
        index="05"
        eyebrow="Marketplace"
        title={
          <>
            Made by players.
            <br />
            <span className="text-sand">Bought in-game.</span>
          </>
        }
        copy="The Marketplace is where community creators publish content officially — worlds, skins and packs you can install without leaving the game. This page describes what it is; it sells nothing."
        accent="sand"
      />

      <section className="px-[var(--gutter)] pb-20">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {MARKETPLACE_IDEAS.map((idea) => (
            <article
              key={idea.title}
              className="group relative overflow-hidden border border-white/10 bg-white/[0.02] p-6 transition-colors duration-500 hover:border-white/25"
            >
              <div
                aria-hidden
                className="absolute -right-10 -top-10 h-28 w-28 rotate-12 opacity-15 transition-transform duration-700 group-hover:rotate-[24deg] group-hover:scale-110"
                style={{
                  background: `linear-gradient(160deg, ${idea.material.top} 0 50%, ${idea.material.side} 50% 100%)`,
                }}
              />
              <p className="relative font-display text-xl leading-tight text-bone">{idea.title}</p>
              <p className="relative mt-3 font-body text-[13px] leading-relaxed text-white/45">{idea.body}</p>
            </article>
          ))}
        </div>

        {/* the honest positioning: content library, transactions leave the site */}
        <div className="mt-10 grid gap-6 border border-white/10 bg-white/[0.02] p-6 md:grid-cols-[1.3fr_1fr] md:p-8">
          <div>
            <p className="eyebrow">How it works</p>
            <p className="mt-3 max-w-[560px] font-body text-[14px] leading-relaxed text-white/55">
              Marketplace content is reviewed and licensed through official Minecraft channels. Prices,
              availability and the catalogue itself live inside the game or on{" "}
              <span className="text-bone">minecraft.net</span> — this site mirrors none of them and
              processes no payments.
            </p>
          </div>
          <div className="flex flex-col justify-end gap-2">
            <a
              href="https://www.minecraft.net/en-us/marketplace"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary justify-center"
              data-cursor="link"
            >
              Visit the official Marketplace <span className="btn-arrow">↗</span>
            </a>
            <p className="text-center font-ui text-[9px] uppercase tracking-[0.22em] text-white/25">
              Opens minecraft.net
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10 px-[var(--gutter)] py-12">
        <p className="mx-auto max-w-[760px] text-center font-body text-[12px] leading-relaxed text-white/35">
          {DISCLAIMER}
        </p>
        <div className="mt-4 text-center">
          <Link href="/get" className="font-ui text-[10px] uppercase tracking-[0.24em] text-grass hover:underline">
            Get Minecraft →
          </Link>
        </div>
      </section>
    </main>
  );
}
