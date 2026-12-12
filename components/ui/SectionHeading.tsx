"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export default function SectionHeading({
  eyebrow,
  title,
  align = "left",
  aside,
  index,
  className,
  accent = "grass",
}: {
  eyebrow: string;
  title: React.ReactNode;
  align?: "left" | "center";
  aside?: React.ReactNode;
  index?: string;
  className?: string;
  accent?: "grass" | "diamond" | "lava" | "sand";
}) {
  const accentMap = {
    grass: "text-grass",
    diamond: "text-diamond",
    lava: "text-lava",
    sand: "text-sand",
  };
  return (
    <div className={cn("relative", align === "center" && "text-center", className)}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className={cn("flex items-center gap-4", align === "center" && "justify-center")}
      >
        {index && <span className="font-display text-[10px] tracking-[0.24em] text-white/30">{index}</span>}
        <span
          className={cn(
            "h-px w-8",
            accent === "grass" && "bg-grass",
            accent === "diamond" && "bg-diamond",
            accent === "lava" && "bg-lava",
            accent === "sand" && "bg-sand",
          )}
        />
        <span className={cn("eyebrow", accentMap[accent])}>{eyebrow}</span>
      </motion.div>
      <motion.h2
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.85, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="display mt-5 text-[clamp(34px,4.6vw,68px)]"
      >
        {title}
      </motion.h2>
      {aside && (
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className={cn(
            "mt-6 max-w-[420px] font-body text-[14px] leading-relaxed text-white/50",
            align === "center" && "mx-auto",
          )}
        >
          {aside}
        </motion.div>
      )}
    </div>
  );
}
