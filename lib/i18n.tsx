"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { L, Lang } from "@/content/site";

type Value = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Inline text: t("Hello", "Hallo"). */
  t: (en: string, de: string) => string;
  /** Text from content/site.ts. */
  pick: (text: L) => string;
};

const Context = createContext<Value | null>(null);
const KEY = "niharika-lang";

export function LangProvider({ initial, children }: { initial: Lang | null; children: ReactNode }) {
  const [lang, setState] = useState<Lang>(initial ?? "en");

  // A language in the link wins; otherwise use the visitor's last choice.
  useEffect(() => {
    if (initial) return;
    const saved = window.localStorage.getItem(KEY);
    if (saved === "de" || saved === "en") setState(saved);
  }, [initial]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setState(next);
    window.localStorage.setItem(KEY, next);
    const url = new URL(window.location.href);
    url.searchParams.set("lang", next);
    window.history.replaceState(window.history.state, "", url);
  }, []);

  const value = useMemo<Value>(
    () => ({
      lang,
      setLang,
      t: (en, de) => (lang === "de" ? de : en),
      pick: (text) => text[lang],
    }),
    [lang, setLang],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useLang() {
  const value = useContext(Context);
  if (!value) throw new Error("useLang needs a LangProvider above it");
  return value;
}
