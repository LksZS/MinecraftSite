import type { VoxelMap } from "@/lib/store/lab";

export interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  w: number;
  h: number;
  d: number;
  cx: number;
  cy: number;
  cz: number;
}

/** Bounding box of a sparse voxel map — used to frame camera targets. */
export function buildBounds(voxels: VoxelMap): Bounds | null {
  const keys = Object.keys(voxels);
  if (!keys.length) return null;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const k of keys) {
    const [x, y, z] = k.split(",").map(Number);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    w: maxX - minX + 1,
    h: maxY - minY + 1,
    d: maxZ - minZ + 1,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    cz: (minZ + maxZ) / 2,
  };
}
