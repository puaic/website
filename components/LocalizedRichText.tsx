"use client";
import { useLanguage } from "./Language";
import { RichText } from "./RichText";
export function LocalizedRichText({text}:{text:string}) {
  const {t}=useLanguage();
  return <RichText text={t(text)} />;
}
