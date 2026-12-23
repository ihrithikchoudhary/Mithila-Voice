import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";
const schema = z.object({ language: z.enum(["auto", "mai", "hi", "en", "bho"]), voice: z.enum(["alloy", "ash", "ballad", "coral", "echo", "sage", "shimmer", "verse"]).optional() });
const recent = new Map<string, number[]>();
const labels: Record<string, string> = { mai: "Maithili", hi: "Hindi", en: "English", bho: "Bhojpuri", auto: "the language the user speaks" };

export async function POST(request: NextRequest) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return NextResponse.json({ error: "Voice service is not configured yet. Add OPENAI_API_KEY on the server." }, { status: 503 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid voice session settings." }, { status: 400 });
  // Per-instance emergency throttle. Use a shared store and authenticated identity before multi-instance production deployment.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now(); const attempts = (recent.get(ip) ?? []).filter(t => now - t < 60_000);
  if (attempts.length >= 8) return NextResponse.json({ error: "Too many connection attempts. Please wait a moment and try again." }, { status: 429 });
  attempts.push(now); recent.set(ip, attempts);
  try {
    const upstream = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ expires_after: { anchor: "created_at", seconds: 600 }, session: {
        type: "realtime", model: process.env.OPENAI_REALTIME_MODEL || "gpt-realtime-2.1",
        instructions: `You are Mithila Voice, a warm, thoughtful voice companion. Speak naturally and concisely in ${labels[parsed.data.language]}. Follow the user's language and do not switch languages unless asked. For Maithili, use natural Maithili and Devanagari when appropriate. Let the user finish, answer follow-up questions in context, and ask for clarification when needed.`,
        // Maithili and Bhojpuri are not advertised as transcription-language hints: let the model detect them.
        audio: { input: { transcription: { model: "gpt-4o-mini-transcribe", language: parsed.data.language === "en" || parsed.data.language === "hi" ? parsed.data.language : undefined }, turn_detection: { type: "semantic_vad", eagerness: "medium", create_response: true, interrupt_response: true }, noise_reduction: { type: "near_field" } }, output: { voice: parsed.data.voice || process.env.OPENAI_REALTIME_VOICE || "alloy" } }
      } })
    });
    if (!upstream.ok) {
      const status = upstream.status;
      return NextResponse.json({ error: status === 401 ? "The voice service credentials were rejected." : status === 429 ? "Voice service is busy. Please try again shortly." : "Could not start a voice session. Please try again." }, { status: status === 401 ? 502 : status === 429 ? 503 : 502 });
    }
    const data = await upstream.json();
    if (!data.value || typeof data.value !== "string") return NextResponse.json({ error: "Voice service returned an invalid session credential." }, { status: 502 });
    return NextResponse.json({ clientSecret: data.value, expiresAt: data.expires_at }, { headers: { "Cache-Control": "no-store" } });
  } catch { return NextResponse.json({ error: "Voice service is temporarily unreachable." }, { status: 502 }); }
}
