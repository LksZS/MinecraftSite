import { z } from "zod";
import { BLOCKS } from "@/lib/data/blocks";

export const BLOCK_NAMES = Object.keys(BLOCKS) as [string, ...string[]];

export const voxelSchema = z.object({
  x: z.number().int().min(-48).max(48),
  y: z.number().int().min(-8).max(64),
  z: z.number().int().min(-48).max(48),
  type: z.enum(BLOCK_NAMES),
});

export const buildPlanSchema = z.object({
  title: z.string().min(1).max(64),
  description: z.string().min(1).max(400),
  style: z.string().min(1).max(64),
  palette: z.array(z.enum(BLOCK_NAMES)).min(1).max(8),
  dimensions: z.object({
    width: z.number().int().min(1).max(48),
    height: z.number().int().min(1).max(64),
    depth: z.number().int().min(1).max(48),
  }),
  sequence: z.array(z.string().min(1).max(160)).min(1).max(12),
  blocks: z.array(voxelSchema).max(6000),
});

export type BuildPlanResponse = z.infer<typeof buildPlanSchema>;

/** Format an LLM reply into a validated plan. Accepts fenced JSON. */
export function parseModelOutput(raw: string): BuildPlanResponse {
  const cleaned = raw
    .replace(/^\s*```(?:json)?/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Model returned no JSON object");
  const obj = JSON.parse(cleaned.slice(start, end + 1));
  return buildPlanSchema.parse(obj);
}
