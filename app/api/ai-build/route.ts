import { NextResponse } from "next/server";
import { generateDemoPlan } from "@/lib/ai/demo";
import { parseModelOutput, type BuildPlanResponse } from "@/lib/ai/schema";

/**
 * AI BUILD ASSISTANT — server route.
 * Credentials live exclusively in server env vars. If no provider is
 * configured (or the provider fails), we fall back to the local procedural
 * demo engine and mark the response `source: "demo"` so the client can label
 * it honestly. Client-supplied JSON is never trusted without zod validation.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are the AI Build Assistant for an independent Minecraft fan project — a browser-based voxel world experience. You are not an official Minecraft feature.
You turn natural-language requests into a buildable voxel structure.

Rules:
- Respond with a SINGLE JSON object only. No markdown, no commentary.
- Coordinates are integer grid cells. y=0 is ground level. x and z range -40..40.
- Blocks must form a coherent, recognizable structure with no more than 2500 blocks.
- Use only these block types: grass, dirt, stone, wood, diamond, glass, obsidian, sand, leaves, cherry, lava, snow.
- Glass and diamond should be accents, not main structure.
- Avoid filling large solid volumes: build shells, floors and details.
- "sequence" is 3-6 short imperative build steps a human could follow.
- "description" is 1-3 sentences, in the language of the user's prompt.

JSON shape:
{
  "title": string, "description": string, "style": string,
  "palette": string[1..8],
  "dimensions": { "width": int, "height": int, "depth": int },
  "sequence": string[1..12],
  "blocks": [{ "x": int, "y": int, "z": int, "type": string }]
}`;

const DEMO_DELAY_MS = 700;

export async function POST(request: Request) {
  let prompt = "";
  try {
    const body = await request.json();
    prompt = typeof body?.prompt === "string" ? body.prompt.slice(0, 500).trim() : "";
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!prompt) {
    return NextResponse.json({ error: "A prompt is required" }, { status: 400 });
  }

  const apiKey = process.env.AI_API_KEY;
  const baseUrl = (process.env.AI_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
  const model = process.env.AI_MODEL ?? "gpt-4o-mini";

  if (apiKey) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 45_000);
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          max_tokens: 6000,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: prompt },
          ],
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`Provider responded ${res.status}`);
      const data = await res.json();
      const content: string | undefined = data?.choices?.[0]?.message?.content;
      if (!content) throw new Error("Empty completion");
      const plan = parseModelOutput(content);
      const payload: BuildPlanResponse & { source: "ai"; model: string } = {
        ...plan,
        source: "ai",
        model,
      };
      return NextResponse.json(payload);
    } catch (err) {
      console.error("[ai-build] provider failure, falling back to demo:", err);
      const demo = await demoResponse(prompt, "Provider unavailable — demo model used.");
      return NextResponse.json(demo);
    }
  }

  const demo = await demoResponse(prompt);
  return NextResponse.json(demo);
}

async function demoResponse(prompt: string, note?: string) {
  await new Promise((r) => setTimeout(r, DEMO_DELAY_MS));
  const plan = generateDemoPlan(prompt);
  return {
    ...plan,
    description: note ? `${plan.description} ${note}` : plan.description,
    source: "demo" as const,
    model: "local-procedural-v1",
  };
}
