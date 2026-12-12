"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "motion/react";
import { LAB_BLOCKS, BLOCKS, type BlockType } from "@/lib/data/blocks";
import { buildStats, useLabStore } from "@/lib/store/lab";
import { STARTER } from "./starter";
import type { CameraPreset, EditorHandle } from "./EditorScene";
import { cn, downloadDataUrl } from "@/lib/utils";
import { blockIconDataUrl } from "@/lib/voxel/textures";
import { useTexturePackVersion } from "@/lib/voxel/useTexturePack";
import AIAssistant from "./AIAssistant";

const EditorScene = dynamic(() => import("./EditorScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#0d1410]">
      <span className="font-display text-[10px] tracking-[0.35em] text-grass/60">BUILDING GRID…</span>
    </div>
  ),
});

/**
 * BLOCK LAB — construction experience.
 * Sparse voxel store with time-travel history, a real 3D editor, PNG export,
 * and a bridge to the AI Build Assistant's structured plans.
 */
export default function BlockLab() {
  const voxels = useLabStore((s) => s.voxels);
  const selected = useLabStore((s) => s.selected);
  const mode = useLabStore((s) => s.mode);
  const history = useLabStore((s) => s.history);
  const future = useLabStore((s) => s.future);
  const plan = useLabStore((s) => s.plan);
  const hydrated = useLabStore((s) => s.hydrated);
  const [icons, setIcons] = useState<Record<string, string>>({});
  const packVersion = useTexturePackVersion();
  const setSelected = useLabStore((s) => s.setSelected);
  const setMode = useLabStore((s) => s.setMode);
  const undo = useLabStore((s) => s.undo);
  const redo = useLabStore((s) => s.redo);
  const clear = useLabStore((s) => s.clear);
  const placeVoxels = useLabStore((s) => s.placeVoxels);

  // textures are canvas-generated on the client only
  useEffect(() => {
    const next: Record<string, string> = {};
    for (const b of LAB_BLOCKS) next[b.id] = blockIconDataUrl(b.id);
    setIcons(next);
  }, [packVersion]);

  const [layer, setLayer] = useState(1);
  const [preset, setPreset] = useState<CameraPreset>("iso");
  const [showPlan, setShowPlan] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const editorRef = useRef<EditorHandle | null>(null);
  const captureRef = useRef<(() => string | null) | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const starterLoaded = useRef(false);
  useEffect(() => {
    const load = () => {
      if (starterLoaded.current) return;
      starterLoaded.current = true;
      if (Object.keys(useLabStore.getState().voxels).length === 0) {
        useLabStore.setState({ voxels: STARTER, hydrated: true });
      }
    };
    if (hydrated) load();
    const unsub = useLabStore.persist.onFinishHydration(load);
    const t = setTimeout(load, 60);
    return () => {
      unsub();
      clearTimeout(t);
    };
  }, [hydrated]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
      if (e.key === "1") setMode("build");
      if (e.key === "2") setMode("erase");
      if (e.key === "3") setMode("orbit");
      if (e.key === "[") setLayer((l) => Math.max(-4, l - 1));
      if (e.key === "]") setLayer((l) => Math.min(16, l + 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo, setMode]);

  const stats = useMemo(() => buildStats(voxels), [voxels]);

  const exportPNG = useCallback(async () => {
    if (!captureRef.current) {
      setToast("Renderer not ready — try again in a second");
      return;
    }
    await new Promise((r) => setTimeout(r, 80));
    const data = captureRef.current();
    if (!data) {
      setToast("Could not capture the canvas");
      return;
    }
    downloadDataUrl(data, `beyond-the-block-${Date.now()}.png`);
    setToast("Image exported");
  }, []);

  const share = useCallback(async () => {
    const data = captureRef.current?.();
    const text = `I built ${stats.total} blocks in this Minecraft fan project — an interactive voxel world.`;
    try {
      if (navigator.share && data) {
        const blob = await (await fetch(data)).blob();
        const file = new File([blob], "beyond-the-block.png", { type: "image/png" });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ title: "Minecraft · independent concept", text, files: [file] });
          setToast("Shared");
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({ title: "Minecraft · independent concept", text, url: window.location.href });
        setToast("Shared");
        return;
      }
      await navigator.clipboard.writeText(`${text} ${window.location.href}`);
      setToast("Link copied to clipboard");
    } catch {
      setToast("Share cancelled");
    }
  }, [stats.total]);

  return (
    <div className="relative">
      <div className="flex flex-col lg:flex-row">
        {/* ─── controls ─────────────────────────────── */}
        <aside className="order-2 w-full border-t border-white/[0.07] bg-obsidian lg:order-1 lg:w-[292px] lg:shrink-0 lg:border-r lg:border-t-0">
          <div className="thin-scroll flex h-full flex-col gap-6 p-5">
            <div>
              <div className="flex items-center justify-between">
                <p className="mono-label">Material</p>
                <span className="font-display text-[9px] tracking-[0.18em] text-white/30">
                  {LAB_BLOCKS.length} TYPES
                </span>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-1.5">
                {LAB_BLOCKS.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      setSelected(b.id);
                      setMode("build");
                      setLayer((l) => (l < 0 ? 0 : l));
                    }}
                    data-cursor="link"
                    data-cursor-label={b.label}
                    className={cn(
                      "group relative aspect-square overflow-hidden border transition-all duration-300",
                      selected === b.id ? "scale-[0.96] border-grass" : "border-white/10 hover:border-white/30",
                    )}
                    aria-label={b.label}
                    aria-pressed={selected === b.id}
                  >
                    <span
                      className="absolute inset-0 grid place-items-center bg-[#0f1712] transition-transform duration-300 group-hover:scale-[1.06]"
                    >
                      {icons[b.id] ? (
                        <img
                          src={icons[b.id]}
                          alt=""
                          aria-hidden
                          className="h-[86%] w-[86%] object-contain"
                          style={{ imageRendering: "pixelated" }}
                        />
                      ) : null}
                    </span>
                    {selected === b.id && <span className="absolute right-1 top-1 h-1.5 w-1.5 bg-obsidian" />}
                  </button>
                ))}
              </div>
              <p className="mt-3 font-body text-[11px] text-white/40">
                <span className="text-grass">{BLOCKS[selected].label}</span> — {BLOCKS[selected].note}
              </p>
            </div>

            <div className="h-px bg-white/[0.07]" />

            <div>
              <p className="mono-label">Tool</p>
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {(
                  [
                    ["build", "Place", "▣"],
                    ["erase", "Erase", "▨"],
                    ["orbit", "View", "◎"],
                  ] as const
                ).map(([m, label, glyph]) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={cn(
                      "flex flex-col items-center gap-1.5 border py-2.5 font-ui text-[9px] uppercase tracking-[0.14em] transition-colors",
                      mode === m ? "border-grass bg-grass/10 text-grass" : "border-white/10 text-white/45 hover:text-white",
                    )}
                  >
                    <span className="font-display text-sm">{glyph}</span>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <p className="mono-label">Build layer</p>
                <span className="font-display text-[11px] tabular-nums text-grass">Y {layer}</span>
              </div>
              <input
                type="range"
                min={-4}
                max={16}
                step={1}
                value={layer}
                onChange={(e) => setLayer(Number(e.target.value))}
                className="mt-3 w-full accent-[#7AC943]"
                aria-label="Build layer height"
              />
              <div className="mt-1 flex justify-between font-display text-[8px] tracking-[0.16em] text-white/25">
                <span>Y -4</span>
                <span>Y 16</span>
              </div>
            </div>

            <div className="h-px bg-white/[0.07]" />

            <div>
              <p className="mono-label">History</p>
              <div className="mt-3 grid grid-cols-2 gap-1.5">
                <button
                  onClick={undo}
                  disabled={!history.length}
                  className="flex items-center justify-center gap-2 border border-white/10 py-2.5 font-ui text-[9px] uppercase tracking-[0.14em] text-white/60 transition-colors hover:border-white/30 hover:text-white disabled:opacity-25"
                >
                  ← Undo
                </button>
                <button
                  onClick={redo}
                  disabled={!future.length}
                  className="flex items-center justify-center gap-2 border border-white/10 py-2.5 font-ui text-[9px] uppercase tracking-[0.14em] text-white/60 transition-colors hover:border-white/30 hover:text-white disabled:opacity-25"
                >
                  Redo →
                </button>
                <button
                  onClick={() => {
                    if (window.confirm("Clear the entire build?")) {
                      clear();
                      setToast("Grid cleared — undo if that was a mistake");
                    }
                  }}
                  className="flex items-center justify-center border border-white/10 py-2.5 font-ui text-[9px] uppercase tracking-[0.14em] text-white/60 transition-colors hover:border-lava/60 hover:text-lava"
                >
                  Clear
                </button>
                <button
                  onClick={() => {
                    placeVoxels(STARTER, "reset");
                    setToast("Back to the starter islet");
                  }}
                  className="flex items-center justify-center border border-white/10 py-2.5 font-ui text-[9px] uppercase tracking-[0.14em] text-white/60 transition-colors hover:border-white/30 hover:text-white"
                >
                  Reset
                </button>
              </div>
              <p className="mt-2 font-display text-[8px] tracking-[0.14em] text-white/25">
                ⌘Z UNDO · 1/2/3 TOOL · [ ] LAYER
              </p>
            </div>

            <div className="h-px bg-white/[0.07]" />

            <div>
              <p className="mono-label">Perspective</p>
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {(["iso", "front", "top"] as CameraPreset[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      setPreset(p);
                      editorRef.current?.resetCamera(p);
                    }}
                    className={cn(
                      "border py-2 font-ui text-[9px] uppercase tracking-[0.14em] transition-colors",
                      preset === p ? "border-diamond text-diamond" : "border-white/10 text-white/45 hover:text-white",
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-auto space-y-1.5 pt-4">
              <button
                onClick={() => setShowAI(true)}
                className="flex w-full items-center justify-between border border-grass/40 bg-grass/10 px-3 py-3 font-ui text-[10px] font-semibold uppercase tracking-[0.16em] text-grass transition-colors hover:bg-grass hover:text-obsidian"
              >
                <span>✦ AI Build Assistant</span>
                <span>→</span>
              </button>
              <button
                onClick={exportPNG}
                className="flex w-full items-center justify-between border border-white/10 px-3 py-3 font-ui text-[10px] uppercase tracking-[0.16em] text-white/60 transition-colors hover:border-white/30 hover:text-white"
              >
                <span>Export PNG</span>
                <span>↓</span>
              </button>
              <button
                onClick={share}
                className="flex w-full items-center justify-between border border-white/10 px-3 py-3 font-ui text-[10px] uppercase tracking-[0.16em] text-white/60 transition-colors hover:border-white/30 hover:text-white"
              >
                <span>Share creation</span>
                <span>↗</span>
              </button>
            </div>
          </div>
        </aside>

        {/* ─── viewport ─────────────────────────────── */}
        <div className="relative order-1 h-[64svh] min-h-[420px] w-full lg:order-2 lg:h-[calc(100svh-var(--nav-h)-84px)] lg:min-h-[560px]">
          {mounted && (
            <EditorScene
              ref={editorRef}
              preset={preset}
              layer={layer}
              mode={mode}
              onCapture={(fn) => {
                captureRef.current = fn;
              }}
            />
          )}

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4 md:p-5">
            <div className="glass pointer-events-auto flex items-center gap-3 px-3 py-2">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute h-full w-full animate-ping rounded-full bg-grass opacity-60" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-grass" />
              </span>
              <span className="font-display text-[9px] tracking-[0.22em] text-white/70">BLOCK LAB / EDITOR</span>
            </div>
            <div className="glass pointer-events-auto flex items-center gap-4 px-3 py-2 font-display text-[9px] tracking-[0.16em] text-white/55">
              <span>{stats.total} BLOCKS</span>
              <span className="h-3 w-px bg-white/15" />
              <span>
                {stats.bounds.w}×{stats.bounds.h}×{stats.bounds.d}
              </span>
            </div>
          </div>

          {plan && (
            <button
              onClick={() => setShowPlan(true)}
              className="glass absolute bottom-20 left-4 z-10 flex items-center gap-3 px-3 py-2 text-left md:bottom-4"
              data-cursor="link"
            >
              <span className="flex h-7 w-7 items-center justify-center border border-grass/50 text-grass">✦</span>
              <span>
                <span className="block font-ui text-[8px] uppercase tracking-[0.18em] text-white/40">
                  {plan.source === "ai" ? "AI plan" : "Demo plan"}
                </span>
                <span className="block font-display text-[11px] text-white/85">{plan.title}</span>
              </span>
            </button>
          )}

          <div className="pointer-events-none absolute bottom-4 right-4 hidden text-right md:block">
            <p className="font-display text-[8px] leading-relaxed tracking-[0.18em] text-white/30">
              LEFT CLICK — {mode === "erase" ? "REMOVE" : mode === "orbit" ? "ORBIT" : "PLACE"}
              <br />
              DRAG — ORBIT · SCROLL — ZOOM
              <br />
              RIGHT DRAG — PAN
            </p>
          </div>

          <div className="absolute inset-x-0 bottom-0 flex justify-center p-3 lg:hidden">
            <div className="glass flex items-center gap-1 p-1">
              {(
                [
                  ["build", "Place"],
                  ["erase", "Erase"],
                  ["orbit", "View"],
                ] as const
              ).map(([m, label]) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={cn(
                    "px-3 py-2 font-ui text-[9px] uppercase tracking-[0.14em]",
                    mode === m ? "bg-grass text-obsidian" : "text-white/60",
                  )}
                >
                  {label}
                </button>
              ))}
              <button
                onClick={exportPNG}
                className="px-3 py-2 font-ui text-[9px] uppercase tracking-[0.14em] text-white/60"
              >
                PNG
              </button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showAI && (
          <AIAssistant
            onClose={() => setShowAI(false)}
            onApply={(nextVoxels, appliedPlan) => {
              // set the plan first: the editor frames it from the store on the
              // next frame, then we jump to iso framing for the whole structure
              useLabStore.getState().setPlan(appliedPlan);
              placeVoxels(nextVoxels, `ai:${appliedPlan.title}`);
              setShowAI(false);
              // the editor auto-frames applied plans; no manual reset here
              setPreset("iso");
              setToast(`"${appliedPlan.title}" placed in the grid`);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPlan && plan && (
          <motion.div
            className="fixed inset-0 z-[120] flex items-end justify-center bg-obsidian/60 backdrop-blur-sm md:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPlan(false)}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="glass relative w-full max-w-[620px] p-6 md:p-8"
            >
              <div className="flex items-start justify-between gap-6">
                <div>
                  <span
                    className={cn(
                      "font-display text-[9px] tracking-[0.24em]",
                      plan.source === "ai" ? "text-diamond" : "text-sand",
                    )}
                  >
                    {plan.source === "ai" ? `AI GENERATED · ${plan.model ?? "llm"}` : "DEMO MODE · LOCAL ENGINE"}
                  </span>
                  <h3 className="display mt-2 text-3xl">{plan.title}</h3>
                </div>
                <button onClick={() => setShowPlan(false)} className="text-white/40 hover:text-white" aria-label="Close">
                  ×
                </button>
              </div>
              <p className="mt-4 font-body text-[13px] leading-relaxed text-white/60">{plan.description}</p>
              <div className="mt-5 grid grid-cols-2 gap-4 border-y border-white/10 py-4">
                <div>
                  <p className="mono-label">Dimensions</p>
                  <p className="mt-1 font-display text-sm">{plan.dimensions}</p>
                </div>
                <div>
                  <p className="mono-label">Palette</p>
                  <div className="mt-1.5 flex gap-1">
                    {plan.palette.map((p) =>
                      icons[p] ? (
                        <img
                          key={p}
                          src={icons[p]}
                          alt={BLOCKS[p].label}
                          title={BLOCKS[p].label}
                          className="h-5 w-5"
                          style={{ imageRendering: "pixelated" }}
                        />
                      ) : (
                        <span key={p} className="h-5 w-5 border border-white/10" style={{ background: BLOCKS[p].top }} />
                      ),
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <p className="mono-label mb-2">Construction sequence</p>
                <ol className="space-y-1.5">
                  {plan.sequence.map((s, i) => (
                    <li key={i} className="flex gap-3 font-body text-[12px] text-white/55">
                      <span className="font-display text-[10px] text-grass">{String(i + 1).padStart(2, "0")}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <button onClick={() => setShowPlan(false)} className="btn-primary !py-3 !text-[10px]">
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowPlan(false);
                    setShowAI(true);
                  }}
                  className="btn-ghost !py-3 !text-[10px]"
                >
                  Generate another
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="fixed bottom-6 left-1/2 z-[130] -translate-x-1/2 border border-grass/40 bg-obsidian-deep/95 px-4 py-2.5 font-ui text-[10px] uppercase tracking-[0.16em] text-grass backdrop-blur"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
