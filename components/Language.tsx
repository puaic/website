"use client";
import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { translateCopy, type Locale } from "@/lib/bangla";

const key = "puaic-language";
const event = "puaic-language-change";
const dictionary = createContext<Record<string,string>>({});
let fallbackLocale: Locale = "en";
const read = (): Locale => {
  try { return localStorage.getItem(key) === "bn" ? "bn" : "en"; }
  catch { return fallbackLocale; }
};
const subscribe = (notify: () => void) => {
  window.addEventListener(event, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(event, notify);
    window.removeEventListener("storage", notify);
  };
};
const server = (): Locale => "en";
const langContext = createContext<Locale>("en");
export function useLanguage() {
  const lang = useContext(langContext);
  const custom = useContext(dictionary);
  function t(text: string): string {
    return lang === "bn" ? translateCopy(text,custom) : text;
  }
  return {lang,t};
}
export function LanguageProvider({children, custom = {}}: {children: ReactNode; custom?:Record<string,string>}) {
  const lang = useSyncExternalStore(subscribe, read, server);
  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = lang;
    return () => { document.documentElement.lang = previous; };
  },[lang]);
  return <langContext.Provider value={lang}><dictionary.Provider value={custom}>{children}</dictionary.Provider></langContext.Provider>;
}
export function T({children}: {children: ReactNode}) {
  const {t} = useLanguage();
  const localize = (value: ReactNode): ReactNode => typeof value === "string" ? t(value) : Array.isArray(value) ? value.map(localize) : value;
  return <>{localize(children)}</>;
}
export function LanguageSwitch({className = ""}: {className?: string}) {
  const {lang} = useLanguage();
  const target = lang === "en" ? "bn" : "en";
  return <button type="button" className={"languageSwitch " + className} lang={target} aria-label={target === "bn" ? "বাংলায় দেখুন" : "View in English"} onClick={() => {
    fallbackLocale = target;
    try { localStorage.setItem(key,target); }
    catch { /* Retain the language for this session even if storage is disabled. */ }
    window.dispatchEvent(new Event(event));
  }}>{target === "bn" ? "বাংলা" : "EN"}</button>;
}
