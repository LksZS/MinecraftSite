"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { NAV_ITEMS, PRIMARY_NAV } from "@/lib/data/nav";
import WordMark from "@/components/brand/WordMark";
import { cn } from "@/lib/utils";

/** Top navigation: fixed, minimal, with a fullscreen spatial menu. */
export default function Navigation() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = NAV_ITEMS.find((n) => n.href === pathname) ?? NAV_ITEMS[0];
  const [player, setPlayer] = useState<string>("");

  // the title screen stores a player name; show it where "Log in" sits
  useEffect(() => {
    const read = () => {
      try {
        setPlayer(window.localStorage.getItem("btb:player") ?? window.sessionStorage.getItem("btb:player") ?? "");
      } catch {
        setPlayer("");
      }
    };
    read();
    window.addEventListener("focus", read);
    return () => window.removeEventListener("focus", read);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    if (open) lenis?.stop();
    else lenis?.start();
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[100] transition-all duration-500",
          scrolled ? "border-b border-white/[0.06] bg-obsidian/70 backdrop-blur-xl" : "bg-transparent",
        )}
        style={{ height: "var(--nav-h)" }}
      >
        <div className="flex h-full items-center justify-between px-[var(--gutter)]">
          <Link href="/" className="group flex items-center gap-3" data-cursor="link" aria-label="Minecraft — home">
            <VoxelLogo />
            <div className="leading-none">
              <WordMark text="MINECRAFT" scale={3} depth={2} className="transition-transform duration-500 group-hover:-translate-y-px" />
              <span className="mt-1.5 block font-ui text-[8px] uppercase tracking-[0.3em] text-white/40">
                Independent concept · Fan project
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                data-cursor="link"
                className={cn(
                  "relative font-ui text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors duration-300",
                  pathname === item.href ? "text-grass" : "text-white/60 hover:text-white",
                )}
              >
                {item.label}
                {pathname === item.href && <span className="absolute -bottom-2 left-0 h-px w-full bg-grass" />}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden font-display text-[10px] tracking-[0.2em] text-white/35 md:block">
              {active.index} / 07 — {active.label.toUpperCase()}
            </span>
            <Link
              href="/login"
              data-cursor="link"
              data-cursor-label="Log in"
              className="hidden items-center gap-2 border border-white/15 px-3 py-2 font-ui text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60 transition-colors hover:border-grass hover:text-grass sm:flex"
            >
              <span className="h-1.5 w-1.5 bg-grass" aria-hidden />
              {player ? player : "Log in"}
            </Link>
            <button
              onClick={() => setOpen((v) => !v)}
              data-cursor="link"
              data-cursor-label={open ? "Close" : "Menu"}
              className="relative z-[102] flex h-11 w-11 flex-col items-center justify-center gap-[5px] border border-white/15 transition-colors hover:border-grass"
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              <span className={cn("block h-px w-4 bg-current transition-transform duration-500", open && "translate-y-[3px] rotate-45")} />
              <span className={cn("block h-px w-4 bg-current transition-transform duration-500", open && "-translate-y-[3px] -rotate-45")} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>{open && <SpatialMenu onClose={() => setOpen(false)} pathname={pathname} player={player} />}</AnimatePresence>
    </>
  );
}

/** A grass cube in isometric — the smallest recognisable unit of the world. */
function VoxelLogo() {
  return (
    <div className="relative h-8 w-8 shrink-0 transition-transform duration-500 group-hover:-rotate-3" aria-hidden>
      <div
        className="absolute left-1/2 top-0 h-[7px] w-6 -translate-x-1/2"
        style={{ background: "#79c05a", clipPath: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)" }}
      />
      <div className="absolute left-0 top-[7px] h-[13px] w-3" style={{ background: "#8b6547" }} />
      <div className="absolute right-0 top-[7px] h-[13px] w-3" style={{ background: "#6b4c2c" }} />
      <div className="absolute left-1/2 top-[20px] h-[3px] w-3 -translate-x-1/2" style={{ background: "#5a3f26" }} />
    </div>
  );
}

function SpatialMenu({ onClose, pathname, player }: { onClose: () => void; pathname: string; player: string }) {
  return (
    <motion.div
      className="fixed inset-0 z-[101] overflow-hidden bg-obsidian-deep/95 backdrop-blur-2xl"
      initial={{ clipPath: "circle(0% at calc(100% - 64px) 40px)" }}
      animate={{ clipPath: "circle(140% at calc(100% - 64px) 40px)" }}
      exit={{ clipPath: "circle(0% at calc(100% - 64px) 40px)" }}
      transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="pointer-events-none absolute -right-24 top-1/4 h-[520px] w-[520px] rounded-full bg-grass/10 blur-[140px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-[420px] w-[420px] rounded-full bg-diamond/[0.07] blur-[120px]" />

      <div className="relative flex h-full flex-col justify-between px-[var(--gutter)] pb-10 pt-[calc(var(--nav-h)+48px)]">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
          <ul className="space-y-1 md:space-y-2">
            {NAV_ITEMS.map((item, i) => (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="group/row border-b border-white/[0.07]"
              >
                <Link href={item.href} onClick={onClose} data-cursor="link" className="flex items-baseline gap-5 py-3 md:py-4">
                  <span className="w-8 font-display text-[10px] tracking-[0.2em] text-white/30">{item.index}</span>
                  <span
                    className={cn(
                      "display text-[clamp(34px,6vw,76px)] transition-all duration-500 group-hover/row:translate-x-3 group-hover/row:text-grass",
                      pathname === item.href ? "text-grass" : "text-bone",
                    )}
                  >
                    {item.label}
                  </span>
                  <span className="ml-auto hidden font-ui text-[10px] uppercase tracking-[0.2em] text-white/30 opacity-0 transition-opacity duration-500 group-hover/row:opacity-100 md:block">
                    Enter →
                  </span>
                </Link>
              </motion.li>
            ))}
          </ul>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.8 }}
            className="hidden flex-col justify-between lg:flex"
          >
            <div className="space-y-6">
              <div>
                <p className="eyebrow mb-3">Coordinates</p>
                <p className="font-display text-2xl leading-relaxed text-white/80">
                  X 0.000
                  <br />
                  Y 64.000
                  <br />
                  Z 0.000
                </p>
              </div>
              <div className="h-px w-full bg-white/10" />
              <p className="max-w-[240px] font-body text-[13px] leading-relaxed text-white/45">
                An independent, conceptual tribute to the most influential sandbox ever made.
              </p>
            </div>
            <div className="space-y-4">
              <Link
                href="/login"
                onClick={onClose}
                data-cursor="link"
                className="mc-button flex w-full items-center justify-center !min-h-[38px] !text-[10px]"
                style={{ fontFamily: 'Silkscreen, "Courier New", monospace' }}
              >
                {player ? `PLAYER · ${player}` : "LOG IN"}
              </Link>
              <div>
                <p className="mono-label">Seed</p>
                <p className="font-display text-sm text-diamond">MINECRAFT-0xB10CK</p>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="flex items-center justify-between border-t border-white/10 pt-5"
        >
          <span className="mono-label">© 2026 — Concept project, not affiliated with Mojang</span>
          <button className="font-ui text-[10px] uppercase tracking-[0.2em] text-white/40 hover:text-grass" onClick={onClose}>
            Close ×
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
