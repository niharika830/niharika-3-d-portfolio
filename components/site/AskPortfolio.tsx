"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import Answer from "@/components/site/Answer";
import { emit, listen } from "@/lib/bus";
import { streamAnswer, type ChatError, type Part } from "@/lib/chat-client";
import { useLang } from "@/lib/i18n";
import { localAnswer, searchSections, sections } from "@/lib/knowledge";

type Message = { role: "user"; text: string } | { role: "assistant"; parts: Part[]; local?: boolean };

const PRESETS = [
  { en: "What’s your strongest RAG project?", de: "Was ist dein stärkstes RAG-Projekt?" },
  { en: "Have you shipped agents?", de: "Hast du schon Agenten gebaut?" },
  { en: "Are you available, and where?", de: "Bist du verfügbar, und wo?" },
  { en: "How do you work in a team?", de: "Wie arbeitest du im Team?" },
  { en: "What’s your thesis about?", de: "Worum geht es in deiner Masterarbeit?" },
];

const plain = (parts: Part[]) => parts.map((part) => part.text).join("");

/**
 * The chat. Answers come from /api/chat. If that has no API key or is down,
 * the built-in keyword search answers instead, so the section always works.
 */
export default function AskPortfolio() {
  const { lang, t, pick } = useLang();
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);

  const last = messages[messages.length - 1];
  const waiting = busy && last?.role === "user";
  const question = useMemo(() => {
    const asked = messages.filter((message) => message.role === "user");
    return asked.length ? asked[asked.length - 1].text : "";
  }, [messages]);
  const scores = useMemo(() => new Map(searchSections(question).map((hit) => [hit.section.id, hit.score])), [question]);
  const cited = new Set(last?.role === "assistant" ? last.parts.flatMap((part) => part.cites.map((cite) => cite.id)) : []);

  useEffect(() => () => abort.current?.abort(), []);

  // Keep the newest text in view inside the chat box.
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages, busy]);

  const ask = useCallback(
    async (text: string) => {
      const asked = text.trim().slice(0, 600);
      if (!asked || busy) return;
      const history: Message[] = [...messages, { role: "user", text: asked }];
      setMessages(history);
      setQuery("");
      setNotice(null);
      setBusy(true);
      emit("thinking", true);

      const controller = new AbortController();
      abort.current = controller;
      let latest: Part[] = [];
      const error = await streamAnswer(
        {
          lang,
          messages: history
            .map((message) =>
              message.role === "user"
                ? { role: message.role, content: message.text }
                : { role: message.role, content: plain(message.parts) },
            )
            .filter((message) => message.content.trim()),
        },
        (parts) => {
          latest = parts;
          if (plain(parts)) setMessages([...history, { role: "assistant", parts }]);
        },
        controller.signal,
      );
      emit("thinking", false);
      if (controller.signal.aborted) return;

      const notices: Record<ChatError, string> = {
        not_configured: "",
        rate_limited: t("That’s a lot of questions! Try again in a few minutes.", "Das waren viele Fragen! Versuch es in ein paar Minuten noch mal."),
        refused: t("I can’t answer that one. Ask me about my work instead.", "Das kann ich nicht beantworten. Frag mich lieber nach meiner Arbeit."),
        unavailable: "",
      };
      if (error && !plain(latest) && error !== "refused") {
        setMessages([
          ...history,
          {
            role: "assistant",
            local: true,
            parts: localAnswer(asked, lang).map(({ text: say, section }) => ({
              text: say,
              cites: section ? [{ id: section.id, quote: "" }] : [],
            })),
          },
        ]);
      } else if (error === "unavailable") {
        setNotice(t("The connection dropped before I finished.", "Die Verbindung ist abgebrochen, bevor ich fertig war."));
      }
      if (error && notices[error]) setNotice(notices[error]);
      setBusy(false);
    },
    [busy, lang, messages, t],
  );

  // Other parts of the page (the terminal) can ask too.
  useEffect(() => listen("ask", ask), [ask]);

  const reset = () => {
    abort.current?.abort();
    emit("thinking", false);
    setMessages([]);
    setNotice(null);
    setBusy(false);
  };

  return (
    <div className="ask">
      <div className="ask-input">
        <label htmlFor="ask-q">{t("Your question", "Deine Frage")}</label>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            ask(query);
          }}
        >
          <input
            id="ask-q"
            value={query}
            maxLength={600}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("Type a question…", "Deine Frage…")}
            autoComplete="off"
          />
          <button type="submit" disabled={busy} data-cursor={t("Ask", "Fragen")}>
            {t("Ask", "Fragen")}
          </button>
        </form>
        <div className="ask-presets">
          {PRESETS.map((preset) => (
            <button key={preset.en} type="button" disabled={busy} onClick={() => ask(pick(preset))}>
              {pick(preset)}
            </button>
          ))}
        </div>
        <p className="ask-privacy">
          {t(
            "This is an AI trained on my CV, not me. Questions go to an open AI model at Groq, a US company, so please leave out private details.",
            "Hier antwortet eine KI auf Basis meines Lebenslaufs, nicht ich. Fragen gehen an ein offenes KI-Modell bei Groq, einem US-Anbieter, also bitte nichts Privates eingeben.",
          )}
        </p>
      </div>

      <div className="ask-index">
        <label>{t("What I answer from", "Meine Quellen")}</label>
        <div className={`ask-chunks${waiting ? " scanning" : ""}`}>
          {sections.map((section) => {
            const hit = cited.has(section.id);
            const dim = messages.length > 0 && !waiting && !hit;
            const score = hit ? 1 : question ? (scores.get(section.id) ?? 0) : 0;
            return (
              <a
                key={section.id}
                href={`#${section.anchor}`}
                className={`ask-chunk${hit ? " hit" : ""}${dim ? " dim" : ""}`}
                aria-label={`${pick(section.source)}: ${pick(section.label)}`}
              >
                <small>{pick(section.source)}</small>
                <strong>{pick(section.label)}</strong>
                <motion.i initial={false} animate={{ scaleX: score }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} />
              </a>
            );
          })}
        </div>
      </div>

      <div className="ask-answer">
        <label>{t("The conversation", "Das Gespräch")}</label>
        <div className="ask-log" ref={log} aria-live="polite" aria-busy={busy} tabIndex={0}>
          {!messages.length && (
            <p className="ask-wait">
              {t("Ask me something.", "Frag mich etwas.")}
              <br />
              {t("I’ll show my sources.", "Ich zeige meine Quellen.")}
            </p>
          )}
          {messages.map((message, index) =>
            message.role === "user" ? (
              <p key={index} className="ask-q">
                {message.text}
              </p>
            ) : (
              <div key={index}>
                <Answer parts={message.parts} busy={busy && index === messages.length - 1} />
                {message.local && (
                  <small className="ask-local">{t("Answered by the built-in search", "Beantwortet von der eingebauten Suche")}</small>
                )}
              </div>
            ),
          )}
          {waiting && (
            <p className="ask-thinking">
              {t("Thinking", "Ich denke nach")}
              <span className="dots" />
            </p>
          )}
          {notice && <p className="ask-notice">{notice}</p>}
        </div>
        {messages.length > 0 && (
          <button type="button" className="ask-reset" onClick={reset}>
            {t("Start over", "Neu starten")}
          </button>
        )}
      </div>
    </div>
  );
}
