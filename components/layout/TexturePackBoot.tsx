"use client";

import { useTexturePackVersion } from "@/lib/voxel/useTexturePack";

/** Mounted once in the root layout: probes for an optional texture pack. */
export default function TexturePackBoot() {
  useTexturePackVersion();
  return null;
}
