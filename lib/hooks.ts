"use client";

import { useEffect, useRef, useState } from "react";

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

export type Quality = "high" | "medium" | "low";

/** Device capability heuristic — drives geometry density, particles and DPR. */
export function useDeviceQuality(): { quality: Quality; isTouch: boolean; ready: boolean } {
  const [state, setState] = useState<{ quality: Quality; isTouch: boolean; ready: boolean }>({
    quality: "medium",
    isTouch: false,
    ready: false,
  });
  useEffect(() => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const narrow = window.innerWidth < 768;
    const cores = navigator.hardwareConcurrency ?? 4;
    const quality: Quality = isTouch || narrow || cores <= 4 ? "low" : cores <= 8 ? "medium" : "high";
    setState({ quality, isTouch, ready: true });
  }, []);
  return state;
}

export function useIsMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

/** Tracks normalized pointer position (-1..1), throttled to animation frames. */
export function usePointerNorm(): React.RefObject<{ x: number; y: number }> {
  const ref = useRef({ x: 0, y: 0 });
  useEffect(() => {
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        ref.current.x = (e.clientX / window.innerWidth) * 2 - 1;
        ref.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);
  return ref;
}

/** In-view detection with a threshold, used for lazy mounting heavy 3D canvases. */
export function useInView<T extends HTMLElement>(rootMargin = "200px", once = true) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, once]);
  return { ref, inView };
}
