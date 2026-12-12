"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

/** Route change crossfade + a diagonal "terrain gate" sweep on navigation. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [gate, setGate] = useState(false);

  useEffect(() => {
    if (!pathname) return;
    setGate(true);
    const t = setTimeout(() => setGate(false), 780);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[149] transition-all duration-700 ease-[cubic-bezier(.76,0,.24,1)]"
        style={{
          background:
            "linear-gradient(100deg, transparent 28%, rgba(10,15,11,0.9) 44%, #0a0f0b 56%, transparent 72%)",
          transform: gate ? "translateX(0%)" : "translateX(103%)",
          opacity: gate ? 1 : 0,
        }}
      />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
