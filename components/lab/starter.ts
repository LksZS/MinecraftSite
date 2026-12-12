import type { VoxelMap } from "@/lib/store/lab";
import { key } from "@/lib/store/lab";

/** A small floating islet with a tree and two crystals — the lab's opening state. */
export const STARTER: VoxelMap = (() => {
  const v: VoxelMap = {};
  const r = 3;
  for (let x = -r; x <= r; x++) {
    for (let z = -r; z <= r; z++) {
      const d = Math.hypot(x, z);
      if (d > r - 0.2) continue;
      v[key(x, 0, z)] = "grass";
      v[key(x, -1, z)] = "dirt";
      if (d > 1.6) v[key(x, -2, z)] = "stone";
    }
  }
  v[key(0, 1, 0)] = "wood";
  v[key(0, 2, 0)] = "wood";
  v[key(0, 3, 0)] = "leaves";
  v[key(1, 3, 0)] = "leaves";
  v[key(-1, 3, 0)] = "leaves";
  v[key(0, 3, 1)] = "leaves";
  v[key(0, 3, -1)] = "leaves";
  v[key(0, 4, 0)] = "leaves";
  v[key(-2, 1, 1)] = "diamond";
  v[key(2, 1, -1)] = "diamond";
  return v;
})();
