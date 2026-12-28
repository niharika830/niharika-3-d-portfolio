"use client";

import { useEffect, useRef, useState } from "react";
import Answer from "@/components/site/Answer";
import LangSwitch from "@/components/site/LangSwitch";
import { languages, profile, projects, roleFit } from "@/content/site";
import { streamAnswer, type Part } from "@/lib/chat-client";
import { useLang } from "@/lib/i18n";
import { matchJobAd, type MatchResult } from "@/lib/match";
import { trackOpen } from "@/lib/track";

const SAMPLE = {
  en: "We are looking for an AI Engineer (m/f/d) to build RAG applications with Python and LangChain. You have experience with vector databases, FastAPI, Docker and prompt engineering, and you enjoy working in agile teams. React is a plus. Kubernetes experience is nice to have. Good German skills are welcome.",
  de: "Wir suchen eine:n AI Engineer (m/w/d) für RAG-Anwendungen mit Python und LangChain. Du hast Erfahrung mit Vektordatenbanken, FastAPI, Docker und Prompt Engineering und arbeitest gern in agilen Teams. React ist ein Plus, Kubernetes-Erfahrung ebenso. Gute Deutschkenntnisse sind willkommen.",
};

/** The whole site in 30 seconds, plus a check against a pasted job ad. */
export default function Recruiter({ onExit }: { onExit: () => void }) {
  const { lang, t, pick } = useLang();
  const [ad, setAd] = useState("");
  const [result, setResult] = useState<MatchResult | null>(null);
  const [note, setNote] = useState<Part[] | null>(null);
  const [noteState, setNoteState] = useState<"idle" | "busy" | "done" | "off">("idle");
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    trackOpen("view", "recruiter");
    window.scrollTo({ top: 0, behavior: "instant" });
    return () => abort.current?.abort();
  }, []);

  const check = (text: string) => {
    abort.current?.abort();
    setNote(null);
    setNoteState("idle");
    setResult(text.trim() ? matchJobAd(text, lang) : null);
  };

  const writeNote = async () => {
    const controller = new AbortController();
    abort.current = controller;
    setNote([]);
    setNoteState("busy");
    const error = await streamAnswer({ jobAd: ad, lang }, setNote, controller.signal);
    if (!controller.signal.aborted) setNoteState(error ? "off" : "done");
  };

  const facts = [
    [t("Start", "Start"), pick(profile.availability)],
    [t("Permit", "Erlaubnis"), pick(profile.permit)],
    [t("Place", "Ort"), pick(profile.location)],
    [t("Languages", "Sprachen"), languages.map((entry) => `${pick(entry.name)} ${pick(entry.level).split(" ")[0]}`).join(" · ")],
  ];

  return (
    <div className="recruiter">
      <div className="rec-bar">
        <button type="button" onClick={onExit}>
          {t("Back to the full site", "Zur ganzen Seite")}
        </button>
        <span>{t("The 30-second view", "Die 30-Sekunden-Ansicht")}</span>
        <LangSwitch />
      </div>

      <header className="rec-head">
        <img src="/companion/hello.webp" alt="" width={500} height={400} />
        <div>
          <h1>{profile.name}</h1>
          <p className="rec-title">{profile.title}</p>
          <p>{pick(profile.summary)}</p>
          <div className="rec-actions">
            <a className="solid" href={`mailto:${profile.email}`}>
              {t("Email me", "E-Mail schreiben")}
            </a>
            <a href={`/cv.pdf?lang=${lang}`} target="_blank" rel="noreferrer" onClick={() => trackOpen("view", "cv")}>
              {t("CV as PDF", "CV als PDF")}
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </div>
        </div>
      </header>

      <dl className="rec-facts">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <section className="rec-block">
        <h2>{t("Where I fit", "Wo ich passe")}</h2>
        <ul className="rec-roles">
          {roleFit.map((fit) => (
            <li key={fit.role.en}>
              <strong>{pick(fit.role)}</strong>
              <span>{pick(fit.proof)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rec-block">
        <h2>{t("Top 3 projects", "Top-3-Projekte")}</h2>
        <ol className="rec-projects">
          {projects
            .filter((project) => project.top)
            .map((project) => (
              <li key={project.slug}>
                <b>{project.stat}</b>
                <div>
                  <strong>{project.title}</strong>
                  <span>{pick(project.description)}</span>
                  <small>{pick(project.statLabel)}</small>
                </div>
              </li>
            ))}
        </ol>
      </section>

      <section className="rec-block rec-match" id="match">
        <h2>{t("Check me against your job", "Passe ich auf deine Stelle?")}</h2>
        <p>
          {t(
            "Paste the job ad. The match runs in your browser and shows where each skill was used, and what’s missing.",
            "Stellenanzeige einfügen. Der Abgleich läuft in deinem Browser und zeigt, wo ich welchen Skill genutzt habe und was fehlt.",
          )}
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            check(ad);
          }}
        >
          <textarea
            value={ad}
            onChange={(event) => setAd(event.target.value)}
            maxLength={8000}
            rows={7}
            aria-label={t("Job ad", "Stellenanzeige")}
            placeholder={t("Paste the job ad here…", "Stellenanzeige hier einfügen…")}
          />
          <div className="rec-actions">
            <button type="submit" className="solid" disabled={!ad.trim()}>
              {t("Check the match", "Abgleichen")}
            </button>
            <button
              type="button"
              onClick={() => {
                setAd(SAMPLE[lang]);
                check(SAMPLE[lang]);
              }}
            >
              {t("Try a sample", "Beispiel testen")}
            </button>
          </div>
        </form>

        {result && (
          <div className="rec-result" aria-live="polite">
            {result.matches.length ? (
              <>
                <h3>
                  {t(
                    `${result.matches.length} of my skills are in this ad`,
                    `${result.matches.length} meiner Skills stehen in dieser Anzeige`,
                  )}
                </h3>
                <ul className="rec-hits">
                  {result.matches.map((match) => (
                    <li key={match.name}>
                      <strong>{match.name}</strong>
                      <span>
                        {match.proof.length
                          ? `${t("used in", "genutzt bei")} ${match.proof.map((section) => pick(section.label)).join(", ")}`
                          : t("in my toolkit", "in meinem Toolkit")}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <h3>{t("No overlap found with my CV", "Keine Überschneidung mit meinem CV gefunden")}</h3>
            )}
            {result.gaps.length > 0 && (
              <p className="rec-gaps">
                <b>{t("Not on my CV:", "Nicht in meinem CV:")}</b> {result.gaps.join(", ")}
              </p>
            )}
            {result.german && (
              <p className="rec-gaps">
                <b>{t("My German:", "Mein Deutsch:")}</b> {result.german}
              </p>
            )}
            <details>
              <summary>{t("See them highlighted in the ad", "In der Anzeige markiert ansehen")}</summary>
              <p className="rec-ad">
                {result.marked.map((piece, index) => (piece.hit ? <mark key={index}>{piece.text}</mark> : piece.text))}
              </p>
            </details>

            <div className="rec-note">
              {noteState === "idle" && (
                <>
                  <button type="button" onClick={writeNote}>
                    {t("Write an honest fit note with AI", "Ehrliche Einschätzung per KI")}
                  </button>
                  <small>{t("This sends the ad to an open AI model at Groq, a US company.", "Dafür geht die Anzeige an ein offenes KI-Modell bei Groq, einem US-Anbieter.")}</small>
                </>
              )}
              {noteState === "busy" && !note?.length && <p>{t("Reading the ad…", "Ich lese die Anzeige…")}</p>}
              {note && note.length > 0 && <Answer linked={false} parts={note} busy={noteState === "busy"} />}
              {noteState === "off" && (
                <p>
                  {t("The AI is resting right now. The match above still stands.", "Die KI macht gerade Pause. Der Abgleich oben gilt trotzdem.")}
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      <footer className="rec-foot">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <button type="button" onClick={onExit}>
          {t("See the full site", "Ganze Seite ansehen")}
        </button>
      </footer>
    </div>
  );
}
