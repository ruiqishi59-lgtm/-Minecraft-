import { getStoredUser } from './googleAuth';
import { translateText } from '../i18nContext';

export const CUSTOM_PLAYER_NAME_KEY = 'rickie_custom_player_name';
export const GUEST_NAME_KEY = 'rickie_mp_guest_name';
export const PLAYER_NAME_UPDATED_EVENT = 'player_name_updated';

export function sanitizePlayerName(raw: string): string {
  return raw.replace(/[\r\n\t<>]/g, '').trim().slice(0, 20);
}

export function getCustomPlayerName(): string {
  if (typeof window === 'undefined') return '';
  try {
    const saved = localStorage.getItem(CUSTOM_PLAYER_NAME_KEY);
    return saved ? sanitizePlayerName(saved) : '';
  } catch {
    return '';
  }
}

export function setCustomPlayerName(rawName: string): string {
  const cleaned = sanitizePlayerName(rawName);
  if (typeof window !== 'undefined') {
    try {
      if (cleaned) {
        localStorage.setItem(CUSTOM_PLAYER_NAME_KEY, cleaned);
        localStorage.setItem(GUEST_NAME_KEY, cleaned);
      } else {
        localStorage.removeItem(CUSTOM_PLAYER_NAME_KEY);
      }
      window.dispatchEvent(new CustomEvent(PLAYER_NAME_UPDATED_EVENT, { detail: cleaned }));
    } catch {
      // Ignore storage errors
    }
  }
  return cleaned;
}

export function resolveEffectivePlayerName(
  authUser?: { displayName?: string | null; email?: string | null } | null,
  fallbackName?: string
): string {
  const custom = getCustomPlayerName();
  if (custom) return custom;

  if (authUser?.displayName && authUser.displayName.trim()) {
    return sanitizePlayerName(authUser.displayName);
  }

  const stored = getStoredUser();
  if (stored?.name && stored.name.trim()) {
    return sanitizePlayerName(stored.name);
  }

  if (authUser?.email && authUser.email.includes('@')) {
    return sanitizePlayerName(authUser.email.split('@')[0]);
  }

  if (typeof window !== 'undefined') {
    try {
      const mpGuest = localStorage.getItem(GUEST_NAME_KEY);
      if (mpGuest && mpGuest.trim()) {
        return sanitizePlayerName(mpGuest);
      }
    } catch {
      // Ignore storage errors
    }
  }

  return fallbackName || translateText('冒險家');
}
