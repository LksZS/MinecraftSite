"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { BLOCKS, isBlockType, type BlockType } from "@/lib/data/blocks";
import { key, type VoxelMap, type VoxelPlan } from "@/lib/store/lab";
import { cn } from "@/lib/utils";

const EXAMPLES = [
  "Create a medieval castle on a floating island.",
  "A cherry-tree garden with a glass bridge.",
  "An obsidian watchtower on a lava coast.",
  "A sandstone temple half-buried in dunes.",
];

interface ApiResponse {
  title: string;
  description: string;
  style: string;
  palette: string[];
  dimensions: { width: number; height: number; depth: number };
  sequence: string[];
  blocks: { x: number; y: number; z: number; type: string }[];
  source: "ai" | "demo";
  model?: string;
  error?: string;
}

/**
 * AI BUILD ASSISTANT.
 * Prompt → structured, validated plan → rendered voxels. The API key never
 * reaches this component: only the server route talks to the provider.
 */
export default function AIAssistant({
  onClose,
  onApply,
}: {
  onClose: () => void;
  onApply: (voxels: VoxelMap, plan: VoxelPlan) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("");
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const generate = async (text?: string) => {
    const q = (text ?? prompt).trim();
    if (!q || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);
    const steps = [
      "Interpreting the request…",
      "Selecting material palette…",
      "Composing voxel geometry…",
      "Validating structure…",
    ];
    let i = 0;
    setStep(steps[0]);
    const interval = window.setInterval(() => {
      i = (i + 1) % steps.length;
      setStep(steps[i]);
    }, 460);
    try {
      const res = await fetch("/api/ai-build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: q }),
      });
      const data = (await res.json()) as ApiResponse;
      if (!res.ok) throw new Error(data.error ?? "The assistant could not respond");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      window.clearInterval(interval);
      setLoading(false);
      setStep("");
    }
  };

  const apply = () => {
    if (!result) return;
    const voxels: VoxelMap = {};
    for (const b of result.blocks) {
      if (!isBlockType(b.type)) continue;
      voxels[key(b.x, b.y, b.z)] = b.type as BlockType;
    }
    const plan: VoxelPlan = {
      title: result.title,
      description: result.description,
      palette: result.palette.filter(isBlockType) as BlockType[],
      dimensions: `${result.dimensions.width} × ${result.dimensions.height} × ${result.dimensions.depth}`,
      sequence: result.sequence,
      source: result.source,
      model: result.model,
    };
    onApply(voxels, plan);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[120] flex justify-end bg-obsidian/50 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.aside
        onClick={(e) => e.stopPropagation()}
        initial={{ x: 80, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 80, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex h-full w-full max-w-[480px] flex-col border-l border-white/10 bg-obsidian-deep"
        aria-label="AI Build Assistant"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between border-b border-white/10 px-6 py-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-grass">✦</span>
              <span className="font-display text-[11px] tracking-[0.22em]">AI BUILD ASSISTANT</span>
            </div>
            <p className="mt-1.5 font-body text-[11px] text-white/40">
              Describe a structure. Get a plan, a palette, and a buildable voxel model.
            </p>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white" aria-label="Close assistant">
            ×
          </button>
        </div>

        <div className="thin-scroll flex-1 overflow-y-auto px-6 py-5">
          <label htmlFor="ai-prompt" className="mono-label">
            Your request
          </label>
          <textarea
            id="ai-prompt"
            ref={inputRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value.slice(0, 500))}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) generate();
            }}
            placeholder="Create a medieval castle on a floating island…"
            rows={3}
            className="mt-2 w-full resize-none border border-white/15 bg-white/[0.03] px-3 py-3 font-body text-[13px] text-bone placeholder:text-white/25 focus:border-grass focus:outline-none"
          />
          <div className="mt-1 flex justify-between font-display text-[8px] tracking-[0.16em] text-white/25">
            <span>⌘ ENTER TO GENERATE</span>
            <span>{prompt.length} / 500</span>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => {
                  setPrompt(ex);
                  inputRef.current?.focus();
                }}
                className="border border-white/10 px-2.5 py-1.5 text-left font-body text-[10px] text-white/50 transition-colors hover:border-grass/50 hover:text-grass"
              >
                {ex}
              </button>
            ))}
          </div>

          <button
            onClick={() => generate()}
            disabled={loading || !prompt.trim()}
            className="mt-5 flex w-full items-center justify-center gap-3 bg-grass py-3.5 font-ui text-[11px] font-bold uppercase tracking-[0.18em] text-obsidian transition-opacity disabled:opacity-40"
          >
            {loading ? (
              <>
                <span className="h-2 w-2 animate-pulse-soft rounded-full bg-obsidian" />
                {step}
              </>
            ) : (
              <>✦ Generate structure</>
            )}
          </button>

          {error && (
            <p className="mt-4 border border-lava/40 bg-lava/10 px-3 py-2 font-body text-[11px] text-lava">{error}</p>
          )}

          {result && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-5">
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "border px-2 py-1 font-display text-[8px] tracking-[0.2em]",
                    result.source === "ai" ? "border-diamond/40 text-diamond" : "border-sand/40 text-sand",
                  )}
                >
                  {result.source === "ai" ? "AI GENERATED" : "DEMO MODE · LOCAL ENGINE"}
                </span>
                <span className="font-display text-[8px] tracking-[0.16em] text-white/30">
                  {result.blocks.length} BLOCKS
                </span>
              </div>
              {result.source === "demo" && (
                <p className="border border-sand/20 bg-sand/[0.04] px-3 py-2 font-body text-[10px] leading-relaxed text-sand/80">
                  No AI provider is configured, so this plan was produced by the local procedural
                  engine. Set <code className="text-bone">AI_API_KEY</code> on the server to enable
                  live generation.
                </p>
              )}
              <div>
                <h3 className="display text-2xl">{result.title}</h3>
                <p className="mt-1 font-display text-[9px] tracking-[0.2em] text-grass">{result.style.toUpperCase()}</p>
                <p className="mt-3 font-body text-[12px] leading-relaxed text-white/55">{result.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-y border-white/10 py-4">
                <div>
                  <p className="mono-label">Dimensions</p>
                  <p className="mt-1 font-display text-sm">
                    {result.dimensions.width}×{result.dimensions.height}×{result.dimensions.depth}
                  </p>
                </div>
                <div>
                  <p className="mono-label">Palette</p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {result.palette.filter(isBlockType).map((p) => (
                      <span
                        key={p}
                        className="flex h-5 items-center gap-1 border border-white/10 px-1.5"
                        style={{ background: `${BLOCKS[p as BlockType].top}20` }}
                      >
                        <span className="h-2.5 w-2.5" style={{ background: BLOCKS[p as BlockType].top }} />
                        <span className="font-ui text-[8px] uppercase tracking-wider text-white/60">{p}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <p className="mono-label mb-2">Build sequence</p>
                <ol className="space-y-2">
                  {result.sequence.map((s, i) => (
                    <li key={i} className="flex gap-3 font-body text-[12px] leading-relaxed text-white/55">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border border-grass/40 font-display text-[8px] text-grass">
                        {i + 1}
                      </span>
                      {s}
                    </li>
                  ))}
                </ol>
              </div>

              <button
                onClick={apply}
                className="flex w-full items-center justify-between border border-grass/50 bg-grass/10 px-4 py-3.5 font-ui text-[11px] font-semibold uppercase tracking-[0.16em] text-grass transition-colors hover:bg-grass hover:text-obsidian"
              >
                <span>Build this in the Lab</span>
                <span>→</span>
              </button>
            </motion.div>
          )}
        </div>

        <div className="border-t border-white/10 px-6 py-3">
          <p className="font-body text-[10px] leading-relaxed text-white/30">
            The assistant complements your build — you can keep editing every block it places.
          </p>
        </div>
      </motion.aside>
    </motion.div>
  );
}
