"use client";

import { useEffect, useState } from "react";

/**
 * MINECRAFT WORDMARK
 * ------------------
 * The name is the identity, so it is drawn as type rather than borrowed as an
 * image: each glyph is a small bitmap pushed through a nearest-neighbour canvas
 * at 2×2 per source pixel — the weight the real lockup has — then given a hard
 * block extrusion and the chunky drop shadow.
 *
 * Built in code on purpose — the site is an independent concept piece and
 * doesn't redistribute the trademark artwork, but it should still read
 * unmistakably as Minecraft.
 */

const GLYPHS: Record<string, string[]> = {
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  I: ["111", "010", "010", "010", "010", "010", "111"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  " ": ["000", "000", "000", "000", "000", "000", "000"],
};

const FACE = "#d8d8d8";
const SHADE = "#a0a0a0";
const DEPTH = "#5a5a5a";
const SHADOW = "rgba(0,0,0,0.72)";

type WordMarkProps = {
  text?: string;
  /** output pixel size — larger means a bigger lockup */
  scale?: number;
  className?: string;
  /** extrusion depth in native pixels (0 = flat) */
  depth?: number;
  shadow?: boolean;
  /** stroke thickness in native pixels; 2 matches the logo's weight */
  weight?: number;
  /** fill the parent's width instead of using the intrinsic size */
  fluid?: boolean;
};

type Art = { url: string; width: number; height: number };

export default function WordMark({
  text = "MINECRAFT",
  scale = 6,
  className = "",
  depth = 4,
  shadow = true,
  weight = 2,
  fluid = false,
}: WordMarkProps) {
  // Drawn on a canvas, so it only exists on the client. The server renders a
  // box of exactly the same size, which keeps hydration pristine.
  const [art, setArt] = useState<Art>(() => blank(text, scale, depth, shadow, weight));

  useEffect(() => {
    setArt(draw(text, scale, depth, shadow, weight));
  }, [text, scale, depth, shadow, weight]);

  return (
    <span
      role="img"
      aria-label={text}
      className={`inline-block select-none ${className}`}
      style={{
        // the art is a single PNG; `fluid` lets it scale to its container
        // without ever distorting, while `width` fixes the canvas size
        width: fluid ? "100%" : art.width,
        height: fluid ? "auto" : art.height,
        aspectRatio: fluid ? `${art.width} / ${art.height}` : undefined,
        display: "block",
        backgroundImage: art.url ? `url(${art.url})` : undefined,
        backgroundSize: "100% 100%",
        imageRendering: "pixelated",
      }}
    />
  );
}

function metrics(text: string, scale: number, depth: number, shadow: boolean, weight: number) {
  const glyphs = [...text.toUpperCase()].map((c) => GLYPHS[c] ?? GLYPHS[" "]);
  const gap = weight;
  const cols = glyphs.reduce((n, g) => n + g[0].length * weight, 0) + gap * Math.max(0, glyphs.length - 1);
  const rows = 7 * weight;
  const padX = weight;
  const padTop = weight;
  const padBottom = depth + 2 + (shadow ? 1 : 0);
  return {
    glyphs,
    gap,
    cols,
    rows,
    padX,
    padTop,
    width: (cols + padX * 2) * scale,
    height: (rows + padTop + padBottom) * scale,
    h: (rows + padTop + padBottom) * scale,
  };
}

function blank(text: string, scale: number, depth: number, shadow: boolean, weight: number): Art {
  const m = metrics(text, scale, depth, shadow, weight);
  return { url: "", width: m.width, height: m.height };
}

function draw(text: string, scale: number, depth: number, shadow: boolean, weight: number): Art {
  if (typeof document === "undefined") return blank(text, scale, depth, shadow, weight);

  const m = metrics(text, scale, depth, shadow, weight);
  const { glyphs, gap, padX, padTop, width, height } = m;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;

  const put = (gx: number, gy: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect((gx + padX) * scale, (gy + padTop) * scale, scale, scale);
  };

  // stamp one glyph pixel as a weight×weight block
  const blk = (gx: number, gy: number, color: string) => {
    for (let wy = 0; wy < weight; wy++)
      for (let wx = 0; wx < weight; wx++) put(gx + wx, gy + wy, color);
  };

  // 1. drop shadow, offset down-right
  if (shadow) {
    let cx = 0;
    for (const g of glyphs) {
      g.forEach((row, y) =>
        [...row].forEach((bit, x) => {
          if (bit === "1") blk(cx + x * weight + 1, y * weight + 1 + depth, SHADOW);
        }),
      );
      cx += g[0].length * weight + gap;
    }
  }

  // 2. extrusion
  for (let d = depth; d >= 1; d--) {
    let cx = 0;
    for (const g of glyphs) {
      g.forEach((row, y) =>
        [...row].forEach((bit, x) => {
          if (bit === "1") blk(cx + x * weight, y * weight + d, DEPTH);
        }),
      );
      cx += g[0].length * weight + gap;
    }
  }

  // 3. face, shaded on the bottom row of each stroke so edges catch light
  let cx = 0;
  for (const g of glyphs) {
    g.forEach((row, y) =>
      [...row].forEach((bit, x) => {
        if (bit !== "1") return;
        const below = g[y + 1]?.[x] === "1";
        blk(cx + x * weight, y * weight, below ? FACE : SHADE);
      }),
    );
    cx += g[0].length * weight + gap;
  }

  return { url: canvas.toDataURL("image/png"), width, height };
}
