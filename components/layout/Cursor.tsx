"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Custom cursor: a lagging ring + a precise dot, with contextual labels
 * driven by `data-cursor` / `data-cursor-label` attributes.
 */
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef({ x: 0, y: 0, rx: 0, ry: 0 });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) return;
    setEnabled(true);
    document.documentElement.classList.add("cursor-none-root");

    let raf = 0;
    const onMove = (e: PointerEvent) => {
      stateRef.current.x = e.clientX;
      stateRef.current.y = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };

    const onOver = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest?.("[data-cursor]") as HTMLElement | null;
      const ring = ringRef.current;
      if (!ring) return;
      if (target) {
        ring.dataset.state = target.dataset.cursor || "link";
        if (labelRef.current) labelRef.current.textContent = target.dataset.cursorLabel || "";
      } else {
        ring.dataset.state = "";
        if (labelRef.current) labelRef.current.textContent = "";
      }
    };

    const loop = () => {
      const s = stateRef.current;
      s.rx += (s.x - s.rx) * 0.12;
      s.ry += (s.y - s.ry) * 0.12;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${s.rx}px, ${s.ry}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.classList.remove("cursor-none-root");
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden />
      <div ref={ringRef} className="cursor-ring" aria-hidden>
        <span ref={labelRef} className="cursor-label" />
      </div>
    </>
  );
}
