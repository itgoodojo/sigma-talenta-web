import en from "./dictionaries/en.json";
import id from "./dictionaries/id.json";
import { DEFAULT_LOCALE, isLocale, type Locale } from "./config";

export type Dictionary = typeof en;

const DICTIONARIES: Record<Locale, Dictionary> = { en, id };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export function resolveLocale(value: string): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
