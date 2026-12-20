import { translateText } from '../i18nContext';

export interface GuestAgeProfile {
  birthYear: number;
  computedAge: number;
  isAdult: boolean;
  assignedEdition: 'education' | 'original';
  relationshipStatus: string;
  favoriteYoutubeType: string;
  lifeStage: string;
  spendingHabit: string;
  verifiedAt: string;
  mismatchProtected?: boolean;
}

export const GUEST_AGE_PROFILE_KEY = 'rickie_guest_age_verification_v1';

export interface QuizOption {
  id: string;
  label: string;
  hint?: string;
}

export const RELATIONSHIP_OPTIONS: QuizOption[] = [
  { id: 'single_none', label: '單身／目前沒有男（女）朋友' },
  { id: 'dating', label: '有男（女）朋友／穩定交往中' },
  { id: 'married', label: '已婚／與伴侶共組家庭' },
  { id: 'secret_crush', label: '暗戀中／暫時保密' }
];

export const YOUTUBE_CHANNEL_OPTIONS: QuizOption[] = [
  { id: 'gaming', label: '遊戲實況與方塊生存（如遊戲主播、沙盒建築與攻略）' },
  { id: 'anime_meme', label: '動漫解說、迷因短片或 VTuber 頻道' },
  { id: 'tech_finance', label: '科技評測、理財投資、新聞時事或職場知識' },
  { id: 'music_lifestyle', label: '音樂 MV、生活 Vlog、美食或運動頻道' }
];

export const LIFE_STAGE_OPTIONS: QuizOption[] = [
  { id: 'elementary_middle', label: '國小／國中在學中（未滿 16 歲）' },
  { id: 'highschool', label: '高中／高職在學中' },
  { id: 'college_uni', label: '大專院校／大學／研究所' },
  { id: 'working_adult', label: '已出社會上班／自由業／全職工作' }
];

export const SPENDING_HABIT_OPTIONS: QuizOption[] = [
  { id: 'allowance', label: '家人給的零用錢或壓歲錢' },
  { id: 'part_time', label: '打工兼職或獎學金自主支配' },
  { id: 'salary', label: '正職工作薪資與個人儲蓄' },
  { id: 'free_only', label: '幾乎不課金，只玩免費遊戲內容' }
];

export function getStoredGuestAgeProfile(): GuestAgeProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(GUEST_AGE_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GuestAgeProfile>;
    if (
      typeof parsed.birthYear !== 'number' ||
      typeof parsed.computedAge !== 'number' ||
      typeof parsed.isAdult !== 'boolean' ||
      (parsed.assignedEdition !== 'education' && parsed.assignedEdition !== 'original')
    ) {
      return null;
    }
    return parsed as GuestAgeProfile;
  } catch {
    return null;
  }
}

export function saveGuestAgeProfile(profile: GuestAgeProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(GUEST_AGE_PROFILE_KEY, JSON.stringify(profile));
  } catch {}
}

export function clearGuestAgeProfile(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(GUEST_AGE_PROFILE_KEY);
  } catch {}
}

export function evaluateGuestAgeVerification(input: {
  birthYear: number;
  relationshipStatus: string;
  favoriteYoutubeType: string;
  lifeStage: string;
  spendingHabit: string;
}): {
  valid: boolean;
  error?: string;
  warningNotice?: string;
  profile?: GuestAgeProfile;
} {
  const currentYear = new Date().getFullYear();
  const minYear = 1935;
  const maxYear = currentYear - 4;

  if (!Number.isInteger(input.birthYear) || input.birthYear < minYear || input.birthYear > maxYear) {
    return {
      valid: false,
      error: translateText('請輸入合理的西元出生年份（{min} ～ {max}）。', { min: minYear, max: maxYear })
    };
  }

  if (
    !input.relationshipStatus ||
    !input.favoriteYoutubeType ||
    !input.lifeStage ||
    !input.spendingHabit
  ) {
    return {
      valid: false,
      error: translateText('請完成所有年齡驗證選擇題（包含感情狀況、喜歡的 YouTube 頻道類型等）。')
    };
  }

  const computedAge = currentYear - input.birthYear;
  let isAdult = computedAge >= 18;
  let mismatchProtected = false;
  let warningNotice: string | undefined;

  // Cross-check birth year with life stage verification question
  if (computedAge >= 18) {
    if (input.lifeStage === 'elementary_middle') {
      isAdult = false;
      mismatchProtected = true;
      warningNotice = translateText(
        '您填寫的出生年份雖滿 18 歲，但生活階段選擇了「國小／國中」，依未成年保護機制自動分發至【教育版】。'
      );
    } else if (input.lifeStage === 'highschool' && computedAge >= 21) {
      isAdult = false;
      mismatchProtected = true;
      warningNotice = translateText(
        '您填寫的出生年份與「高中／高職在學」存在年齡落差，依未成年保護機制自動分發至【教育版】。'
      );
    } else if (
      input.lifeStage === 'working_adult' &&
      input.spendingHabit === 'allowance' &&
      computedAge <= 20
    ) {
      // Plausible young adult transition, still >= 18
      isAdult = true;
    }
  } else {
    isAdult = false;
  }

  const assignedEdition: 'education' | 'original' = isAdult ? 'original' : 'education';

  return {
    valid: true,
    warningNotice,
    profile: {
      birthYear: input.birthYear,
      computedAge,
      isAdult,
      assignedEdition,
      relationshipStatus: input.relationshipStatus,
      favoriteYoutubeType: input.favoriteYoutubeType,
      lifeStage: input.lifeStage,
      spendingHabit: input.spendingHabit,
      verifiedAt: new Date().toISOString(),
      mismatchProtected
    }
  };
}
