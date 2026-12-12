"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BlockType } from "@/lib/data/blocks";
import { BLOCKS } from "@/lib/data/blocks";

/**
 * Block Lab state.
 * Voxel data is a sparse map keyed by "x,y,z" in grid coordinates.
 * History stores compact snapshots (a build is normally < 2k blocks).
 */

export type VoxelMap = Record<string, BlockType>;

export interface LabHistoryEntry {
  voxels: VoxelMap;
  label: string;
}

export interface VoxelPlan {
  title: string;
  description: string;
  palette: BlockType[];
  dimensions: string;
  sequence: string[];
  source: "ai" | "demo";
  model?: string;
}

interface LabState {
  voxels: VoxelMap;
  selected: BlockType;
  mode: "build" | "erase" | "orbit";
  history: LabHistoryEntry[];
  future: LabHistoryEntry[];
  plan: VoxelPlan | null;
  hydrated: boolean;
  setHydrated: () => void;
  setSelected: (b: BlockType) => void;
  setMode: (m: "build" | "erase" | "orbit") => void;
  setPlan: (p: VoxelPlan | null) => void;
  addBlock: (x: number, y: number, z: number, type?: BlockType) => void;
  removeBlock: (x: number, y: number, z: number) => void;
  placeVoxels: (next: VoxelMap, label: string) => void;
  clear: () => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
}

export const key = (x: number, y: number, z: number) => `${x},${y},${z}`;

export const parseKey = (k: string): [number, number, number] => {
  const [x, y, z] = k.split(",").map(Number);
  return [x, y, z];
};

const EMPTY: VoxelMap = {};

function snapshot(state: { voxels: VoxelMap; history: LabHistoryEntry[] }, label: string) {
  return {
    history: [...state.history.slice(-79), { voxels: state.voxels, label }],
    future: [],
  };
}

export const useLabStore = create<LabState>()(
  persist(
    (set) => ({
      voxels: EMPTY,
      selected: "grass",
      mode: "build",
      history: [],
      future: [],
      plan: null,
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),

      setSelected: (b) => set({ selected: b }),
      setMode: (m) => set({ mode: m }),
      setPlan: (p) => set({ plan: p }),

      addBlock: (x, y, z, type) =>
        set((s) => {
          const k = key(x, y, z);
          if (s.voxels[k]) return s;
          if (y < -6 || y > 40 || Math.abs(x) > 25 || Math.abs(z) > 25) return s;
          return {
            ...snapshot(s, "place"),
            voxels: { ...s.voxels, [k]: type ?? s.selected },
          };
        }),

      removeBlock: (x, y, z) =>
        set((s) => {
          const k = key(x, y, z);
          if (!s.voxels[k]) return s;
          const next = { ...s.voxels };
          delete next[k];
          return { ...snapshot(s, "remove"), voxels: next };
        }),

      placeVoxels: (next, label) => set((s) => ({ ...snapshot(s, label), voxels: next })),

      clear: () => set((s) => ({ ...snapshot(s, "clear"), voxels: EMPTY, plan: null })),

      undo: () =>
        set((s) => {
          const prev = s.history[s.history.length - 1];
          if (!prev) return s;
          return {
            voxels: prev.voxels,
            history: s.history.slice(0, -1),
            future: [{ voxels: s.voxels, label: prev.label }, ...s.future].slice(0, 80),
          };
        }),

      redo: () =>
        set((s) => {
          const next = s.future[0];
          if (!next) return s;
          return {
            voxels: next.voxels,
            future: s.future.slice(1),
            history: [...s.history, { voxels: s.voxels, label: next.label }],
          };
        }),

      reset: () => set({ voxels: EMPTY, history: [], future: [], plan: null }),
    }),
    {
      name: "btb:lab:v1",
      partialize: (s) => ({ voxels: s.voxels, selected: s.selected }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated?.();
      },
    },
  ),
);

export function buildStats(voxels: VoxelMap) {
  const entries = Object.entries(voxels);
  const counts = new Map<BlockType, number>();
  let minY = Infinity;
  let maxY = -Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const [k, t] of entries) {
    counts.set(t, (counts.get(t) ?? 0) + 1);
    const [x, y, z] = parseKey(k);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  }
  return {
    total: entries.length,
    palette: [...counts.entries()]
      .map(([type, count]) => ({ type, count, color: BLOCKS[type].top }))
      .sort((a, b) => b.count - a.count),
    bounds: entries.length
      ? { w: maxX - minX + 1, h: maxY - minY + 1, d: maxZ - minZ + 1 }
      : { w: 0, h: 0, d: 0 },
    top: maxY,
  };
}
