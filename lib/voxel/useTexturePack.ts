"use client";

import { useEffect, useState } from "react";
import { getPackVersion, loadTexturePack, subscribeTexturePack } from "./textures";

/**
 * Texture-pack bootstrap. Mounted once, it asks for an optional user-supplied
 * pack in /public/textures/blocks and bumps a version counter when faces are
 * swapped, so voxel meshes rebuild with the new art.
 */
export function useTexturePackVersion() {
  const [version, setVersion] = useState(() => getPackVersion());
  useEffect(() => {
    const off = subscribeTexturePack(() => setVersion(getPackVersion()));
    void loadTexturePack();
    return off;
  }, []);
  return version;
}
