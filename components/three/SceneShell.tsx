"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, type CanvasProps } from "@react-three/fiber";
import { AdaptiveDpr, Preload } from "@react-three/drei";
import WebGLFallback from "@/components/ui/WebGLFallback";
import { isWebGLAvailable } from "@/lib/utils";
import { useDeviceQuality } from "@/lib/hooks";

/**
 * Shared Canvas wrapper.
 * - WebGL capability detection + graceful fallback
 * - DPR limiting and adaptive resolution
 * - Pauses the render loop while the canvas is offscreen (several scenes
 *   share one page — this keeps the GPU budget honest)
 */
export default function SceneShell({
  children,
  className,
  dpr,
  camera,
  fallbackLabel,
  shadows = true,
  onCreated,
  gl,
  forceActive = false,
}: {
  children: React.ReactNode;
  className?: string;
  dpr?: CanvasProps["dpr"];
  camera?: CanvasProps["camera"];
  fallbackLabel?: string;
  shadows?: boolean;
  onCreated?: CanvasProps["onCreated"];
  gl?: CanvasProps["gl"];
  forceActive?: boolean;
}) {
  const [supported] = useState(() => (typeof window === "undefined" ? true : isWebGLAvailable()));
  const { quality } = useDeviceQuality();
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [activated, setActivated] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "120px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!supported) return <WebGLFallback label={fallbackLabel} />;

  const active = forceActive || visible;

  useEffect(() => {
    if (active) setActivated(true);
  }, [active]);

  return (
    <div ref={wrap} className={className}>
      {mounted && activated && (
        <Canvas
          dpr={dpr ?? (quality === "low" ? [1, 1.5] : [1, 1.75])}
          shadows={shadows ? "soft" : false}
          camera={camera ?? { position: [0, 3, 9], fov: 42, near: 0.1, far: 200 }}
          frameloop={active ? "always" : "never"}
          onCreated={onCreated}
          gl={{
            antialias: quality !== "low",
            powerPreference: "high-performance",
            alpha: true,
            // Neutral keeps the flat, saturated look of the game;
            // ACES dulls the greens into olive.
            toneMapping: THREE.NeutralToneMapping,
            toneMappingExposure: 1.06,
            ...gl,
          }}
          style={{ touchAction: "pan-y" }}
        >
          <Suspense fallback={null}>{children}</Suspense>
          <AdaptiveDpr pixelated />
          <Preload all />
        </Canvas>
      )}
    </div>
  );
}
