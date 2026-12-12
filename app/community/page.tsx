import type { Metadata } from "next";
import Link from "next/link";
import ChapterHeader from "@/components/sections/ChapterHeader";
import { COMMUNITY_STATS, COMMUNITY_STRANDS } from "@/lib/data/chapters";

export const metadata: Metadata = {
  title: "Community",
  description: "Servers, builds, redstone and modding — what the Minecraft community makes and shares.",
};

export default function CommunityPage() {
  return (
    <main className="pt-[var(--nav-h)]">
      <ChapterHeader
        index="06"
        eyebrow="Community"
        title={
          <>
            One game.
            <br />
            <span className="text-grass">Millions of worlds.</span>
          </>
        }
        copy="The sandbox is a starting point, not a product. What players publish — servers, mega-builds, contraptions, mods — is arguably the largest body of work in games."
        accent="grass"
      />

      <section className="px-[var(--gutter)] pb-10">
        <div className="grid gap-px overflow-hidden border border-white/10 bg-white/[0.06] sm:grid-cols-3">
          {COMMUNITY_STATS.map((s) => (
            <div key={s.label} className="bg-obsidian px-6 py-8">
              <p className="display text-[clamp(32px,4.6vw,56px)] leading-none text-grass">{s.value}</p>
              <p className="mt-3 font-ui text-[10px] uppercase tracking-[0.24em] text-white/55">{s.label}</p>
              <p className="mt-2 font-body text-[12px] leading-relaxed text-white/35">{s.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-[var(--gutter)] py-10">
        <div className="grid gap-4 md:grid-cols-2">
          {COMMUNITY_STRANDS.map((s, i) => (
            <article
              key={s.title}
              className="group relative overflow-hidden border border-white/10 p-6 transition-colors duration-500 hover:border-grass/40 md:p-8"
            >
              <span className="absolute right-5 top-4 font-display text-[10px] tracking-[0.2em] text-white/20">
                0{i + 1}
              </span>
              <p className="font-display text-2xl text-bone">{s.title}</p>
              <p className="mt-3 max-w-[420px] font-body text-[13px] leading-relaxed text-white/45">{s.body}</p>
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-16 -right-16 h-40 w-40 rounded-full bg-grass/[0.07] blur-2xl transition-opacity duration-700 group-hover:bg-grass/[0.14]"
              />
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-white/10 px-[var(--gutter)] py-16">
        <div className="mx-auto max-w-[760px] text-center">
          <p className="display text-[clamp(26px,4vw,46px)] leading-tight">
            Put something in the world.
          </p>
          <p className="mx-auto mt-4 max-w-[520px] font-body text-[13.5px] leading-relaxed text-white/45">
            Start with a single block in the Create chapter, or take a plan from the build assistant and
            finish it yourself.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/create" className="btn-primary">
              Open the editor <span className="btn-arrow">→</span>
            </Link>
            <Link href="/explore" className="btn-ghost">
              Explore first
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
