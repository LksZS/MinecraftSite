"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { INGREDIENTS, itemById, matchRecipe, RECIPES, RESULT_META, type ResultId } from "@/lib/data/recipes";
import { cn } from "@/lib/utils";
import { blockIconDataUrl, itemIconDataUrl, type ItemIcon } from "@/lib/voxel/textures";
import type { BlockType } from "@/lib/data/blocks";
import SectionHeading from "@/components/ui/SectionHeading";

const CraftingScene = dynamic(() => import("@/components/three/CraftingScene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-obsidian-deep" />,
});

const GRID = 9;

/**
 * CRAFTING EXPERIENCE
 * A real 3x3 recipe engine: drag ingredients from the shelf into the grid,
 * combinations are matched against the recipe book. The 3D table reacts to
 * every valid craft with a transformation burst.
 */
export default function CraftingExperience({ embedded = false }: { embedded?: boolean }) {
  const [grid, setGrid] = useState<(string | null)[]>(Array(GRID).fill(null));
  const [picked, setPicked] = useState<string | null>("wood");
  const [version, setVersion] = useState(0);
  const [lastResult, setLastResult] = useState<ResultId | null>(null);
  const [recent, setRecent] = useState<ResultId[]>([]);
  const [flash, setFlash] = useState(false);
  const dragItem = useRef<string | null>(null);

  const result = useMemo(() => matchRecipe(grid), [grid]);
  const [sprites, setSprites] = useState<Record<string, string>>({});
  useEffect(() => {
    const sprites: Record<string, ItemIcon> = {
      stick: "stick",
      coal: "coal",
      iron: "iron",
      diamond: "diamond",
      emerald: "emerald",
      glowstone: "glowstone",
      string: "string",
      wool: "wool",
    };
    const blocks: Record<string, BlockType> = {
      plank: "wood",
      wood: "wood",
      stone: "stone",
      sand: "sand",
    };
    const out: Record<string, string> = {};
    for (const [id, sprite] of Object.entries(sprites)) out[id] = itemIconDataUrl(sprite);
    for (const [id, block] of Object.entries(blocks)) out[id] = blockIconDataUrl(block);
    setSprites(out);
  }, []);
  const filled = grid.filter(Boolean).length;

  const place = useCallback((index: number) => {
    const item = picked;
    if (!item) return;
    setGrid((g) => {
      const next = [...g];
      next[index] = item;
      const rec = matchRecipe(next);
      if (rec) {
        setLastResult(rec.result);
        setVersion((v) => v + 1);
        setRecent((r) => [rec.result, ...r].slice(0, 4));
        setFlash(true);
        setTimeout(() => setFlash(false), 700);
      }
      return next;
    });
  }, [picked]);

  const removeAt = useCallback((index: number) => {
    setGrid((g) => {
      const next = [...g];
      next[index] = null;
      return next;
    });
  }, []);

  const clearGrid = () => {
    setGrid(Array(GRID).fill(null));
    setLastResult(null);
  };

  const autoFill = (recipeId: string) => {
    const r = RECIPES.find((x) => x.id === recipeId);
    if (!r) return;
    const next: (string | null)[] = Array(GRID).fill(null);
    const ph = r.pattern.length;
    const pw = Math.max(...r.pattern.map((p) => p.length));
    const offR = Math.floor((3 - ph) / 2);
    const offC = Math.floor((3 - pw) / 2);
    r.pattern.forEach((row, ri) => {
      row.split("").forEach((ch, ci) => {
        if (ch === ".") return;
        const item = r.key[ch];
        next[(ri + offR) * 3 + ci + offC] = item;
      });
    });
    setGrid(next);
    setLastResult(r.result);
    setVersion((v) => v + 1);
    setRecent((prev) => [r.result, ...prev].slice(0, 4));
    setFlash(true);
    setTimeout(() => setFlash(false), 700);
  };

  const board = (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr_1fr]">
      {/* ── ingredient shelf ─────────────────────── */}
      <div>
        <div className="flex items-center justify-between">
          <p className="eyebrow">Materials</p>
          <span className="font-display text-[9px] tracking-[0.18em] text-white/30">DRAG OR TAP</span>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-1.5">
          {INGREDIENTS.map((item) => {
            const active = picked === item.id;
            return (
              <button
                key={item.id}
                draggable
                onDragStart={() => (dragItem.current = item.id)}
                onClick={() => setPicked(item.id)}
                data-cursor="drag"
                data-cursor-label={item.name}
                className={cn(
                  "group relative flex aspect-square flex-col items-center justify-center border transition-all duration-300",
                  active ? "border-grass bg-grass/10" : "border-white/10 hover:border-white/30",
                )}
                aria-pressed={active}
                aria-label={item.name}
              >
                <span className="grid h-8 w-8 place-items-center transition-transform duration-300 group-hover:-translate-y-0.5">
                  {sprites[item.id] ? (
                    <img
                      src={sprites[item.id]}
                      alt=""
                      aria-hidden
                      className="h-full w-full object-contain"
                      style={{ imageRendering: "pixelated" }}
                    />
                  ) : (
                    <span className="block h-6 w-6 border border-white/20" style={{ background: item.color }} />
                  )}
                </span>
                <span className="mt-1.5 font-ui text-[8px] uppercase tracking-[0.1em] text-white/45">{item.name}</span>
                {active && <span className="absolute right-1 top-1 h-1.5 w-1.5 bg-grass" />}
              </button>
            );
          })}
        </div>
        <p className="mt-3 font-body text-[11px] leading-relaxed text-white/35">
          Pick a material, then place it in the grid. Patterns are matched against six real recipes.
        </p>
      </div>

      {/* ── crafting grid ────────────────────────── */}
      <div className="flex flex-col items-center">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="grid grid-cols-3 gap-1.5 bg-[#1b140d] p-2.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)]">
              {grid.map((cell, i) => {
                const item = cell ? itemById(cell) : null;
                return (
                  <div
                    key={i}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (dragItem.current) {
                        setPicked(dragItem.current);
                        setTimeout(() => place(i), 0);
                        dragItem.current = null;
                      }
                    }}
                    onClick={() => (item ? removeAt(i) : place(i))}
                    data-cursor="drag"
                    data-cursor-label={item ? "Remove" : "Place"}
                    className={cn(
                      "relative flex h-16 w-16 items-center justify-center border transition-colors md:h-[72px] md:w-[72px]",
                      item ? "border-white/20 bg-white/[0.04]" : "border-white/[0.08] bg-black/20 hover:border-grass/40",
                    )}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        item ? removeAt(i) : place(i);
                      }
                    }}
                    aria-label={item ? `${item.name} in slot ${i + 1}` : `Empty slot ${i + 1}`}
                  >
                    {item && (
                      <motion.span
                        initial={{ scale: 0, rotate: -20 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 400, damping: 22 }}
                        className="grid h-9 w-9 place-items-center"
                      >
                        {sprites[item.id] ? (
                          <img
                            src={sprites[item.id]}
                            alt=""
                            aria-hidden
                            className="h-full w-full object-contain drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]"
                            style={{ imageRendering: "pixelated" }}
                          />
                        ) : (
                          <span className="block h-6 w-6 border border-white/25" style={{ background: item.color }} />
                        )}
                      </motion.span>
                    )}
                    <span className="absolute bottom-0.5 right-1 font-display text-[7px] text-white/20">{i + 1}</span>
                  </div>
                );
              })}
            </div>
            <AnimatePresence>
              {flash && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1.15 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute inset-0 border-2 border-grass"
                />
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-col items-center">
            <motion.span
              animate={result ? { x: [0, -4, 4, 0], color: "#7AC943" } : { x: 0, color: "rgba(255,255,255,0.2)" }}
              transition={{ duration: 0.6 }}
              className="font-display text-2xl"
            >
              →
            </motion.span>
          </div>

          {/* output slot */}
          <div className="relative">
            <div
              className={cn(
                "flex h-24 w-24 flex-col items-center justify-center border-2 transition-colors duration-500",
                result ? "border-grass bg-grass/10" : "border-white/10 bg-black/20",
              )}
            >
              <AnimatePresence mode="wait">
                {result ? (
                  <motion.div
                    key={result.id}
                    initial={{ scale: 0, rotate: 40, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 320, damping: 20 }}
                    className="flex flex-col items-center"
                  >
                    <span
                      className="block h-8 w-8 rotate-12 border border-white/40"
                      style={{
                        background: `linear-gradient(150deg, ${RESULT_META[result.result].color} 0 55%, rgba(0,0,0,0.4) 55%)`,
                        boxShadow: `0 0 24px ${RESULT_META[result.result].color}70`,
                      }}
                    />
                    <span className="mt-2 font-display text-[8px] tracking-[0.14em] text-grass">
                      {RESULT_META[result.result].rarity.toUpperCase()}
                    </span>
                  </motion.div>
                ) : (
                  <motion.span key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-display text-[9px] tracking-[0.2em] text-white/25">
                    OUTPUT
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
            {result && (
              <span className="absolute -bottom-6 left-0 right-0 text-center font-display text-[10px] text-white/70">
                {result.name}
              </span>
            )}
          </div>
        </div>

        <div className="mt-9 flex w-full items-center justify-between gap-3">
          <span className="font-display text-[9px] tracking-[0.2em] text-white/30">
            {filled}/9 SLOTS · {result ? "MATCH" : "NO MATCH"}
          </span>
          <button
            onClick={clearGrid}
            className="font-ui text-[9px] uppercase tracking-[0.16em] text-white/45 underline-offset-4 transition-colors hover:text-lava hover:underline"
          >
            Clear grid
          </button>
        </div>

        <p className="mt-6 max-w-[340px] text-center font-body text-[11px] leading-relaxed text-white/35">
          Combination rule discovered: {recent.length ? "recent crafts appear in the ledger" : "every recipe is spatial — try a 3-block row"}
        </p>
      </div>

      {/* ── recipe book ──────────────────────────── */}
      <div>
        <div className="flex items-center justify-between">
          <p className="eyebrow text-sand">Recipe book</p>
          <span className="font-display text-[9px] tracking-[0.18em] text-white/30">{RECIPES.length} KNOWN</span>
        </div>
        <div className="mt-4 space-y-1.5">
          {RECIPES.map((r) => {
            const ph = r.pattern.length;
            const pw = Math.max(...r.pattern.map((p) => p.length));
            return (
              <button
                key={r.id}
                onClick={() => autoFill(r.id)}
                className="group flex w-full items-center gap-4 border border-white/[0.08] px-3 py-2.5 text-left transition-colors hover:border-sand/40"
                data-cursor="link"
              >
                <span className="grid shrink-0 gap-[2px]" style={{ gridTemplateColumns: `repeat(${pw}, 10px)` }}>
                  {r.pattern.map((row, ri) =>
                    Array.from({ length: pw }).map((_, ci) => {
                      const ch = row[ci];
                      const item = ch && ch !== "." ? itemById(r.key[ch]) : null;
                      return (
                        <span
                          key={`${ri}-${ci}`}
                          className={cn("block h-[10px] w-[10px]", !item && "bg-white/[0.04]")}
                          style={item ? { background: item.color } : undefined}
                        />
                      );
                    }),
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[11px] text-white/80">{r.name}</span>
                  <span className="block truncate font-body text-[10px] text-white/35">{r.note}</span>
                </span>
                <span className="font-display text-[8px] tracking-[0.14em] text-sand opacity-0 transition-opacity group-hover:opacity-100">
                  CRAFT →
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 font-body text-[10px] leading-relaxed text-white/30">
          Tap a recipe to auto-fill the grid, or discover the pattern yourself. The 3D table reacts
          whenever a combination is valid.
        </p>
      </div>
    </div>
  );

  const stage = (
    <div className="relative h-[60svh] min-h-[440px] w-full overflow-hidden border-y border-white/[0.08] bg-[#080d09]">
      <CraftingScene result={lastResult} version={version} />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(5,9,7,0.75)_100%)]" />
      <div className="pointer-events-none absolute left-[var(--gutter)] top-5 z-10">
        <span className="font-display text-[9px] tracking-[0.28em] text-white/35">WORKBENCH / LIVE CANVAS</span>
      </div>
      <AnimatePresence>
        {result && (
          <motion.div
            key={result.id + version}
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute bottom-5 right-[var(--gutter)] z-10 border border-grass/40 bg-obsidian/80 px-4 py-3 backdrop-blur"
          >
            <p className="font-display text-[8px] tracking-[0.2em] text-grass">CRAFT COMPLETE</p>
            <p className="mt-1 font-display text-lg">{result.name}</p>
            <p className="font-body text-[10px] text-white/40">{result.note}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  if (embedded) {
    return (
      <div>
        {stage}
        <div className="px-[var(--gutter)] py-12">{board}</div>
      </div>
    );
  }

  return (
    <section id="crafting" className="relative z-10 bg-obsidian">
      <div className="px-[var(--gutter)] pb-12 pt-24 md:pt-32">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            index="04.b"
            eyebrow="Crafting"
            title={
              <>
                Nine slots.
                <br />
                <span className="text-sand">One outcome.</span>
              </>
            }
            accent="sand"
          />
          <p className="max-w-[360px] font-body text-[14px] leading-relaxed text-white/50">
            Drag materials into the 3×3 grid and complete a real pattern — planks become a
            pickaxe, iron and sticks become a sword. Stick with it and the workbench reacts.
          </p>
        </div>
      </div>
      {stage}
      <div className="px-[var(--gutter)] py-14">{board}</div>
    </section>
  );
}
