"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { CREATURES, DANGER_SLOTS, type CreatureId } from "@/lib/data/creatures";
import { cn } from "@/lib/utils";
import SectionHeading from "@/components/ui/SectionHeading";

const BestiaryScene = dynamic(() => import("@/components/three/BestiaryScene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-obsidian-deep" />,
});

const GROUP_COLORS: Record<string, string> = {
  hostile: "#FF6B35",
  neutral: "#F2D6A2",
  passive: "#43D9D0",
};

/**
 * MOB CREATURES — interactive bestiary.
 * Original 3D specimens on a voxel plinth; selecting one dollies the camera
 * in and reveals a field dossier.
 */
export default function Bestiary({ embedded = false }: { embedded?: boolean }) {
  const [selected, setSelected] = useState<CreatureId>("creeper");
  const creature = useMemo(() => CREATURES.find((c) => c.id === selected)!, [selected]);

  const stage = (
    <div className="relative h-full w-full overflow-hidden">
      <BestiaryScene selected={selected} onSelect={setSelected} />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(5,9,7,0.8)_100%)]" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[62%] bg-[linear-gradient(to_top,#050907_18%,rgba(5,9,7,0.92)_46%,rgba(5,9,7,0)_100%)]" />

      <div className="absolute inset-x-0 bottom-0 z-20 px-[var(--gutter)] pb-6">
        <div className="grid gap-6 md:grid-cols-[1.1fr_1fr_auto] md:items-end">
          <AnimatePresence mode="wait">
            <motion.div
              key={creature.id + "title"}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45 }}
            >
              <div className="mb-2 flex items-center gap-3">
                <span className="h-1.5 w-1.5 rotate-45" style={{ background: GROUP_COLORS[creature.group] }} />
                <span className="font-display text-[9px] tracking-[0.28em] text-white/45">
                  SPECIMEN {String(CREATURES.indexOf(creature) + 1).padStart(2, "0")} / 07 · {creature.category.toUpperCase()}
                </span>
              </div>
              <h3 className="display text-[clamp(40px,6.4vw,88px)] leading-[0.9]">{creature.name}</h3>
              <p className="mt-1 font-ui text-[11px] uppercase tracking-[0.22em] text-grass">{creature.designation}</p>
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={creature.id + "facts"}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
            >
              <div className="hidden border-t border-white/10 pt-4 sm:block">
                {/* vanilla values: hitbox, health, attack, xp */}
                <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
                  <div>
                    <p className="font-ui text-[8px] uppercase tracking-[0.2em] text-white/30">Health</p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="font-display text-[11px] text-white/80">
                        {creature.stats.health / 2} <span className="text-white/35">hearts</span>
                      </span>
                      <div className="flex gap-[2px]">
                        {Array.from({ length: Math.min(10, creature.stats.health / 2) }).map((_, i) => (
                          <span key={i} className="hp-pip" style={{ background: GROUP_COLORS[creature.group] }} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="font-ui text-[8px] uppercase tracking-[0.2em] text-white/30">Attack</p>
                    <p className="mt-1 font-display text-[11px] text-white/80">
                      {creature.stats.attack ? `${creature.stats.attack / 2} hearts` : "None"}
                    </p>
                  </div>
                  <div>
                    <p className="font-ui text-[8px] uppercase tracking-[0.2em] text-white/30">Hitbox</p>
                    <p className="mt-1 font-display text-[11px] text-white/80">
                      {creature.stats.hitbox[0]} × {creature.stats.hitbox[1]} <span className="text-white/35">blocks</span>
                    </p>
                  </div>
                  <div>
                    <p className="font-ui text-[8px] uppercase tracking-[0.2em] text-white/30">XP / Threat</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="font-display text-[11px] text-white/80">{creature.stats.xp}</span>
                      <div className="flex gap-1">
                        {Array.from({ length: DANGER_SLOTS }).map((_, i) => (
                          <span
                            key={i}
                            className="h-1.5 w-3"
                            style={{
                              background: i < creature.danger ? GROUP_COLORS[creature.group] : "rgba(255,255,255,0.1)",
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 border-t border-white/5 pt-3">
                  <Meta label="Spawn" value={creature.stats.spawn} />
                  <Meta label="Habitat" value={creature.habitat} />
                </div>
                {creature.stats.drops.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="font-ui text-[8px] uppercase tracking-[0.2em] text-white/30">Drops</span>
                    {creature.stats.drops.map((d) => (
                      <span
                        key={d}
                        className="border border-white/10 bg-white/[0.03] px-1.5 py-0.5 font-body text-[10px] text-white/55"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <ul className="mt-4 hidden space-y-1.5 lg:block">
                {creature.facts.slice(0, 2).map((f, i) => (
                  <li key={i} className="flex gap-2 font-body text-[12px] leading-relaxed text-white/50">
                    <span className="mt-1.5 h-1 w-1 shrink-0 bg-grass" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>

          <div className="flex gap-2">
            <button
              onClick={() => {
                const i = CREATURES.findIndex((c) => c.id === selected);
                setSelected(CREATURES[(i - 1 + CREATURES.length) % CREATURES.length].id);
              }}
              className="flex h-12 w-12 items-center justify-center border border-white/15 transition-colors hover:border-grass hover:text-grass"
              aria-label="Previous creature"
            >
              ←
            </button>
            <button
              onClick={() => {
                const i = CREATURES.findIndex((c) => c.id === selected);
                setSelected(CREATURES[(i + 1) % CREATURES.length].id);
              }}
              className="flex h-12 w-12 items-center justify-center border border-white/15 transition-colors hover:border-grass hover:text-grass"
              aria-label="Next creature"
            >
              →
            </button>
          </div>
        </div>

        <div className="thin-scroll mt-5 flex gap-2 overflow-x-auto border-t border-white/[0.08] pt-4">
          {CREATURES.map((c, i) => (
            <button
              key={c.id}
              onClick={() => setSelected(c.id)}
              data-cursor="link"
              data-cursor-label={c.name}
              className={cn(
                "group flex shrink-0 items-center gap-3 border px-3 py-2.5 transition-all duration-300",
                c.id === selected ? "border-grass bg-grass/10" : "border-white/10 hover:border-white/30",
              )}
            >
              <span
                className="h-6 w-6 border border-white/20"
                style={{ background: `linear-gradient(160deg, ${c.colors.primary} 0 55%, ${c.colors.secondary} 55%)` }}
              />
              <span className="text-left">
                <span className={cn("block font-display text-[10px] tracking-[0.14em]", c.id === selected ? "text-grass" : "text-white/70")}>
                  {c.name.toUpperCase()}
                </span>
                <span className="block font-display text-[8px] tracking-[0.18em] text-white/30">
                  {String(i + 1).padStart(2, "0")} · {c.category.toUpperCase()}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  if (embedded) {
    return <div className="relative h-[70svh] min-h-[600px]">{stage}</div>;
  }

  return (
    <section id="creatures" className="relative z-10 bg-obsidian">
      <div className="px-[var(--gutter)] pb-12 pt-24 md:pt-32">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            index="03"
            eyebrow="Mob Creatures"
            title={
              <>
                Seven specimens.
                <br />
                One <span className="text-diamond">ecosystem.</span>
              </>
            }
            accent="diamond"
          />
          <p className="max-w-[360px] font-body text-[14px] leading-relaxed text-white/50">
            Each model is original geometry authored in code — proportions, palette and idle
            behaviour reconstructed from the creature&apos;s archetype, not imported from the game.
          </p>
        </div>
      </div>

      <div className="relative h-[84svh] min-h-[640px] border-y border-white/[0.08]">{stage}</div>
    </section>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-ui text-[8px] uppercase tracking-[0.2em] text-white/30">{label}</p>
      <p className="mt-0.5 font-display text-[11px] leading-snug text-white/75">{value}</p>
    </div>
  );
}
