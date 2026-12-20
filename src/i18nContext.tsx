import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { AppLanguage } from './types';
import { LocaleDict } from './locales/types';
import { toSimplifiedChinese } from './locales/s2tMap';
import { BLOCKS_AND_ITEMS_DICT } from './locales/blocksAndItems';
import { UI_AND_MENUS_DICT } from './locales/uiAndMenus';
import { UI_AND_MENUS_2_DICT } from './locales/uiAndMenus2';
import { SOCIAL_MARKET_EDU_DICT } from './locales/socialMarketEdu';
import { CATALOG_AND_FESTIVALS_DICT } from './locales/catalogAndFestivals';
import { ACCOUNT_AND_EDU_DICT } from './locales/accountAndEdu';
import { EDU_STRINGS_DICT } from './locales/eduStrings';

export const LOCALE_DICT: LocaleDict = {
  ...BLOCKS_AND_ITEMS_DICT,
  ...UI_AND_MENUS_DICT,
  ...UI_AND_MENUS_2_DICT,
  ...SOCIAL_MARKET_EDU_DICT,
  ...CATALOG_AND_FESTIVALS_DICT,
  ...ACCOUNT_AND_EDU_DICT,
  ...EDU_STRINGS_DICT
};

const VALID_LANGUAGES: ReadonlySet<AppLanguage> = new Set([
  'zh-TW',
  'zh-CN',
  'en',
  'ja',
  'ko',
  'es',
  'fr',
  'de'
]);

function readInitialLanguage(): AppLanguage {
  try {
    const raw = localStorage.getItem('minecraft_settings');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.language === 'string' && VALID_LANGUAGES.has(parsed.language as AppLanguage)) {
        return parsed.language as AppLanguage;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return 'zh-TW';
}

let currentAppLanguage: AppLanguage = typeof window !== 'undefined' ? readInitialLanguage() : 'zh-TW';

export function setCurrentAppLanguage(lang: AppLanguage): void {
  if (VALID_LANGUAGES.has(lang)) {
    currentAppLanguage = lang;
  }
}

export function getCurrentAppLanguage(): AppLanguage {
  return currentAppLanguage;
}

export function getDateLocaleCode(lang: AppLanguage = currentAppLanguage): string {
  switch (lang) {
    case 'zh-TW':
      return 'zh-TW';
    case 'zh-CN':
      return 'zh-CN';
    case 'en':
      return 'en-US';
    case 'ja':
      return 'ja-JP';
    case 'ko':
      return 'ko-KR';
    case 'es':
      return 'es-ES';
    case 'fr':
      return 'fr-FR';
    case 'de':
      return 'de-DE';
    default:
      return 'zh-TW';
  }
}

function substituteVars(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) => {
    if (Object.prototype.hasOwnProperty.call(vars, key)) {
      return String(vars[key]);
    }
    return match;
  });
}

export function translateText(
  text: string,
  vars?: Record<string, string | number>,
  langOverride?: AppLanguage
): string {
  if (!text) return '';
  const lang = langOverride || currentAppLanguage;

  if (lang === 'zh-TW') {
    return substituteVars(text, vars);
  }

  const entry = LOCALE_DICT[text];

  if (lang === 'zh-CN') {
    if (entry && entry['zh-CN']) {
      return substituteVars(entry['zh-CN'], vars);
    }
    return toSimplifiedChinese(substituteVars(text, vars));
  }

  if (entry) {
    const translated = entry[lang];
    if (translated) {
      return substituteVars(translated, vars);
    }
  }

  return substituteVars(text, vars);
}

interface LanguageContextValue {
  lang: AppLanguage;
  tr: (text: string, vars?: Record<string, string | number>) => string;
  localeCode: string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: currentAppLanguage,
  tr: (text, vars) => translateText(text, vars),
  localeCode: getDateLocaleCode(currentAppLanguage)
});

interface LanguageProviderProps {
  language: AppLanguage;
  children: React.ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ language, children }) => {
  setCurrentAppLanguage(language);

  useEffect(() => {
    setCurrentAppLanguage(language);
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => {
    return {
      lang: language,
      tr: (text: string, vars?: Record<string, string | number>) =>
        translateText(text, vars, language),
      localeCode: getDateLocaleCode(language)
    };
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useAppLanguage(): AppLanguage {
  return useContext(LanguageContext).lang;
}

export function useTr(): LanguageContextValue {
  return useContext(LanguageContext);
}
