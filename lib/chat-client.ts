import type { Lang } from "@/content/site";

export type Part = { text: string; cites: { id: string; quote: string }[] };
export type ChatError = "not_configured" | "rate_limited" | "refused" | "unavailable";
type Request = { messages: { role: "user" | "assistant"; content: string }[] } | { jobAd: string };

/**
 * Ask the chat endpoint and report the growing answer.
 * Resolves with an error code if the AI could not answer.
 */
export async function streamAnswer(
  body: Request & { lang: Lang },
  onParts: (parts: Part[]) => void,
  signal: AbortSignal,
): Promise<ChatError | null> {
  let response: Response;
  try {
    response = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch {
    return "unavailable";
  }
  if (!response.ok || !response.body) {
    if (response.status === 503) return "not_configured";
    return response.status === 429 ? "rate_limited" : "unavailable";
  }

  const parts: Part[] = [];
  let error: ChatError | null = "unavailable";
  let buffer = "";
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += value;
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const event = JSON.parse(line) as { part?: true; text?: string; cite?: string; quote?: string; done?: true; error?: ChatError };
        // Each passage carries its own citations.
        if (event.part || !parts.length) parts.push({ text: "", cites: [] });
        const last = parts[parts.length - 1];
        if (event.text) last.text += event.text;
        if (event.cite && !last.cites.some((cite) => cite.id === event.cite)) {
          last.cites.push({ id: event.cite, quote: event.quote ?? "" });
        }
        if (event.done) error = null;
        if (event.error) error = event.error;
      }
      onParts(parts.map((part) => ({ ...part, cites: [...part.cites] })));
    }
  } catch {
    return "unavailable";
  }
  return error;
}
