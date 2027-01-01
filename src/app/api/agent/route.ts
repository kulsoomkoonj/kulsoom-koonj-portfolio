import { answerPortfolio, type AgentTurn } from "@/lib/agent";
import { askModelWithUsage } from "@/lib/agent-model";
import {
  canUseModel,
  clipInput,
  getMaxInputLength,
  isOverMaxInput,
  recordModelTokens,
  reserveModelRequest,
} from "@/lib/agent-limits";

const hits = new Map<string, number[]>();

function allow(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 24) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  return true;
}

export async function POST(request: Request) {
  let payload: { message?: unknown; topic?: unknown; history?: unknown };
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Send a short question." }, { status: 400 });
  }

  const rawMessage = String(payload.message ?? "");
  if (isOverMaxInput(rawMessage)) {
    return Response.json({ error: "Please ask a shorter question." }, { status: 400 });
  }

  const maxLength = getMaxInputLength();
  const message = clipInput(rawMessage, maxLength);
  if (message.length < 2 && !["1", "2", "3"].includes(message)) {
    return Response.json({ error: "Ask a short question about the portfolio." }, { status: 400 });
  }

  const history = Array.isArray(payload.history)
    ? payload.history
        .slice(-8)
        .map((turn) => {
          const item = turn as Partial<AgentTurn>;
          return {
            role: item.role === "assistant" ? "assistant" : "user",
            text: clipInput(String(item.text ?? ""), maxLength),
          } satisfies AgentTurn;
        })
        .filter((turn) => turn.text)
    : [];

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allow(ip)) {
    return Response.json({
      text: "I need a short pause. Ask me again in a minute.",
      links: [],
      suggestions: ["See projects", "Contact her"],
      topic: "chat",
    });
  }

  const topic = String(payload.topic ?? "");
  const modelKey = process.env.OPENAI_API_KEY?.trim();
  if (!modelKey || !canUseModel() || !reserveModelRequest()) {
    return Response.json(answerPortfolio(message, history, topic));
  }

  const modeled = await askModelWithUsage(message, history);
  if (modeled.tokens > 0) recordModelTokens(modeled.tokens);
  return Response.json(modeled.reply ?? answerPortfolio(message, history, topic));
}
