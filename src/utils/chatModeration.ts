export type ChatReportReason = 'profanity' | 'harassment' | 'spam' | 'other';

export interface ChatReportReasonOption {
  id: ChatReportReason;
  icon: string;
  label: string;
  description: string;
}

export const CHAT_REPORT_REASONS: ChatReportReasonOption[] = [
  {
    id: 'profanity',
    icon: '🤬',
    label: '髒話辱罵 / 不雅詞彙',
    description: '使用粗俗字眼、辱罵或惡意髒話'
  },
  {
    id: 'harassment',
    icon: '😠',
    label: '惡意騷擾 / 人身攻擊',
    description: '針對玩家進行人身攻擊、霸凌或威脅'
  },
  {
    id: 'spam',
    icon: '📢',
    label: '洗頻廣告 / 亂發訊息',
    description: '重複刷屏、發送垃圾訊息或可疑連結'
  },
  {
    id: 'other',
    icon: '⚠️',
    label: '其他違規行為',
    description: '其他影響聊天室安全與秩序之行為'
  }
];

export interface LocalChatReportRecord {
  id: string;
  reportedPlayerId: string;
  reportedUid: string;
  reportedName: string;
  roomId: string;
  mode: 'multiplayer' | 'singleplayer';
  reason: ChatReportReason;
  messageSnippet: string;
  details: string;
  createdAtIso: string;
  syncedToCloud: boolean;
}

const MUTED_PLAYERS_STORAGE_KEY = 'minecraft_muted_chat_players_v1';
const LOCAL_CHAT_REPORTS_KEY = 'minecraft_chat_reports_v1';

// Chinese, Japanese, Korean offensive words / phrases (carefully curated to avoid normal game text false positives)
const CJK_PROFANITY_PATTERNS: RegExp[] = [
  /幹你[娘母媽爸妹弟姐老師]?/gi,
  /操你[媽馬麻母爸妹]?/gi,
  /[他她它]媽的/gi,
  /你媽[的逼比]?/gi,
  /靠[北杯夭腰]/gi,
  /機掰|雞掰|龜兒子|王八蛋|王八羔子|臭婊子?|賤人|賤貨|死全家|去死[吧啦]?|智障|白癡|腦殘|廢物|垃圾人|雜碎|狗娘養|畜生|色情|援交/gi,
  /傻[逼屄B]|煞筆|沙比|草泥馬|滾蛋|媽[的逼]|尼瑪|cnm|nmsl|tmd|rnmd/gi,
  /死ね|くそったれ|クソ野郎|ファック|きちがい|死ねよ/gi,
  /씨발|시발|병신|개새끼|존나|미친놈|지랄/gi
];

// English profanity patterns with word boundaries (supports common obfuscation in normalized pass)
const ENGLISH_WORD_PROFANITY_PATTERNS: RegExp[] = [
  /\bf+[\W_]*u+[\W_]*c+[\W_]*k+(?:ing|er|ed|s)?\b/gi,
  /\bs+[\W_]*h+[\W_]*i+[\W_]*t+(?:ty|s|ting|ted)?\b/gi,
  /\bb+[\W_]*i+[\W_]*t+[\W_]*c+[\W_]*h+(?:es|ing|y)?\b/gi,
  /\ba+[\W_]*s+[\W_]*s+[\W_]*h+[\W_]*o+[\W_]*l+[\W_]*e+s?\b/gi,
  /\bd+[\W_]*i+[\W_]*c+[\W_]*k+(?:head|s)?\b/gi,
  /\bc+[\W_]*u+[\W_]*n+[\W_]*t+s?\b/gi,
  /\bb+[\W_]*a+[\W_]*s+[\W_]*t+[\W_]*a+[\W_]*r+[\W_]*d+s?\b/gi,
  /\bm+o+t+h+e+r+[\W_]*f+u+c+k+(?:er|ing)?\b/gi,
  /\bw+h+o+r+e+s?\b/gi,
  /\bs+l+u+t+s?\b/gi,
  /\bf+a+g+(?:got|s)?\b/gi,
  /\br+e+t+a+r+d+(?:ed|s)?\b/gi,
  /\bstfu\b/gi,
  /\bwtf\b/gi,
  /\bkys\b/gi
];

const LEET_CHAR_MAP: Record<string, string> = {
  '0': 'o',
  '1': 'i',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '7': 't',
  '@': 'a',
  '$': 's',
  '!': 'i'
};

function normalizeLeetspeakToken(token: string): string {
  return token
    .toLowerCase()
    .split('')
    .map((ch) => LEET_CHAR_MAP[ch] || ch)
    .join('');
}

const NORMALIZED_ENGLISH_BAD_WORDS = new Set([
  'fuck',
  'fucking',
  'fucker',
  'fuk',
  'fck',
  'shit',
  'shitty',
  'bitch',
  'bitches',
  'asshole',
  'dick',
  'dickhead',
  'cunt',
  'bastard',
  'motherfucker',
  'whore',
  'slut',
  'faggot',
  'retard',
  'retarded',
  'stfu',
  'kys'
]);

export function sanitizeChatText(text: string): { cleanText: string; hadProfanity: boolean } {
  if (!text) return { cleanText: '', hadProfanity: false };

  let cleanText = text;
  let hadProfanity = false;

  for (const pattern of CJK_PROFANITY_PATTERNS) {
    pattern.lastIndex = 0;
    if (pattern.test(cleanText)) {
      hadProfanity = true;
      pattern.lastIndex = 0;
      cleanText = cleanText.replace(pattern, '***');
    }
  }

  for (const pattern of ENGLISH_WORD_PROFANITY_PATTERNS) {
    pattern.lastIndex = 0;
    if (pattern.test(cleanText)) {
      hadProfanity = true;
      pattern.lastIndex = 0;
      cleanText = cleanText.replace(pattern, '***');
    }
  }

  // Catch leetspeak tokens like b1tch, f4ck, sh1t without breaking normal words
  const tokens = cleanText.split(/(\s+)/);
  let modifiedByLeet = false;
  for (let i = 0; i < tokens.length; i++) {
    const raw = tokens[i];
    if (!raw || /^\s+$/.test(raw)) continue;
    const stripped = raw.replace(/[^a-zA-Z0-9@$!]/g, '');
    if (!stripped) continue;
    const normalized = normalizeLeetspeakToken(stripped);
    if (NORMALIZED_ENGLISH_BAD_WORDS.has(normalized)) {
      tokens[i] = '***';
      hadProfanity = true;
      modifiedByLeet = true;
    }
  }
  if (modifiedByLeet) {
    cleanText = tokens.join('');
  }

  return { cleanText, hadProfanity };
}

export function containsProfanity(text: string): boolean {
  return sanitizeChatText(text).hadProfanity;
}

export function getMutedSenders(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(MUTED_PLAYERS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((v): v is string => typeof v === 'string' && v.length > 0));
  } catch {
    return new Set();
  }
}

function saveMutedSenders(set: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(MUTED_PLAYERS_STORAGE_KEY, JSON.stringify(Array.from(set).slice(-100)));
  } catch {}
}

export function muteSender(senderKey: string): Set<string> {
  const next = getMutedSenders();
  if (senderKey.trim()) {
    next.add(senderKey.trim());
    saveMutedSenders(next);
  }
  return next;
}

export function unmuteSender(senderKey: string): Set<string> {
  const next = getMutedSenders();
  next.delete(senderKey.trim());
  saveMutedSenders(next);
  return next;
}

export function clearMutedSenders(): Set<string> {
  const empty = new Set<string>();
  saveMutedSenders(empty);
  return empty;
}

export function saveLocalChatReport(record: LocalChatReportRecord) {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(LOCAL_CHAT_REPORTS_KEY);
    const prev: LocalChatReportRecord[] = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(prev) ? prev : [];
    list.unshift(record);
    localStorage.setItem(LOCAL_CHAT_REPORTS_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {}
}

export function getLocalChatReports(): LocalChatReportRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LOCAL_CHAT_REPORTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
