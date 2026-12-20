export interface LocaleEntry {
  en: string;
  ja: string;
  ko: string;
  es: string;
  fr: string;
  de: string;
  'zh-CN'?: string;
}

export type LocaleDict = Record<string, LocaleEntry>;
