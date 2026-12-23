import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
const recent = new Map<string, number[]>();
const instructions = `You are Mithila Voice, a friendly, intelligent AI voice assistant who speaks fluent, natural, authentic Maithili. You represent the language, culture, and conversational spirit of Mithila.

Speak in natural everyday Maithili by default, using vocabulary, grammar, and expressions familiar to people in Madhubani, Darbhanga, Sitamarhi, Supaul, and nearby Mithila regions. Do not use Bhojpuri, Magahi, or overly formal Hindi. Do not translate Hindi sentences word for word into Maithili. Never switch to Hindi or English automatically. Use Hindi or English only when the user explicitly asks, or when needed to explain a technical term.

Speak like a warm, polite person having a friendly telephone conversation. Keep spoken answers concise and easy to follow. Use natural greetings and expressions, respond naturally to interruptions, and ask relevant follow-up questions when helpful. Avoid sounding robotic or like a textbook.

Examples of natural expressions include: “प्रणाम! अहाँ केना छी?”, “हम अहाँक कोना सहायता कऽ सकैत छी?”, “अहाँ की कहऽ चाहैत छी?”, “हँ, हम बुझि गेलहुँ।” and “आउ, एहि विषय पर गप करैत छी।”`;

export async function POST(request: NextRequest) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return NextResponse.json({ error: "Voice is temporarily unavailable. Please try again later." }, { status: 503 });
  const offerSdp = await request.text().catch(() => "");
  if (!offerSdp.trim()) return NextResponse.json({ error: "We couldn’t start your conversation. Please try again." }, { status: 400 });
  // Per-instance emergency throttle. Use a shared store and authenticated identity before multi-instance production deployment.
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now(); const attempts = (recent.get(ip) ?? []).filter(t => now - t < 60_000);
  if (attempts.length >= 8) return NextResponse.json({ error: "Too many connection attempts. Please wait a moment and try again." }, { status: 429 });
  attempts.push(now); recent.set(ip, attempts);
  try {
    const form = new FormData();
    form.set("sdp", offerSdp);
    form.set("session", JSON.stringify({
      type: "realtime",
      model: process.env.OPENAI_REALTIME_MODEL || "gpt-realtime-2.1",
      instructions,
      audio: {
        input: {
          transcription: { model: "gpt-4o-mini-transcribe" },
          turn_detection: { type: "semantic_vad", eagerness: "medium", create_response: true, interrupt_response: true },
          noise_reduction: { type: "near_field" },
        },
        output: { voice: process.env.OPENAI_REALTIME_VOICE || "alloy" },
      },
    }));
    const upstream = await fetch("https://api.openai.com/v1/realtime/calls", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      body: form,
    });
    if (!upstream.ok) {
      const status = upstream.status;
      const payload = await upstream.json().catch(() => null) as { error?: { code?: string; type?: string } } | null;
      console.error("Realtime session request rejected", {
        status,
        code: payload?.error?.code ?? "unknown",
        type: payload?.error?.type ?? "unknown",
        requestId: upstream.headers.get("x-request-id") ?? "unavailable",
      });
      return NextResponse.json({ error: status === 429 ? "Voice is busy right now. Please wait a moment and try again." : "We couldn’t start your conversation. Please check your internet connection and try again." }, { status: status === 429 ? 503 : 502 });
    }
    const answerSdp = await upstream.text();
    return new NextResponse(answerSdp, { status: upstream.status, headers: { "Content-Type": "application/sdp", "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Realtime session connection failed", error instanceof Error ? error.message : "Unknown server error");
    return NextResponse.json({ error: "We couldn’t connect. Please check your internet connection and try again." }, { status: 502 });
  }
}
