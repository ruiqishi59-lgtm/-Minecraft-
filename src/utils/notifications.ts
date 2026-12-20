import { translateText } from '../i18nContext';

const NOTIF_PROMPTED_KEY = 'rickie2015_notifications_prompted_v1';

export type GameNotificationStatus = 'granted' | 'denied' | 'default' | 'unsupported';

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermissionStatus(): GameNotificationStatus {
  if (!isNotificationSupported()) return 'unsupported';
  return window.Notification.permission;
}

export function hasPromptedNotifications(): boolean {
  if (typeof window === 'undefined') return false;
  if (isNotificationSupported() && window.Notification.permission === 'granted') {
    return true;
  }
  try {
    return localStorage.getItem(NOTIF_PROMPTED_KEY) !== null;
  } catch {
    return false;
  }
}

export function markNotificationsPrompted(status: GameNotificationStatus): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(NOTIF_PROMPTED_KEY, status);
  } catch {}
}

export async function requestGameNotificationPermission(): Promise<GameNotificationStatus> {
  if (!isNotificationSupported()) {
    markNotificationsPrompted('unsupported');
    return 'unsupported';
  }

  try {
    const result = await window.Notification.requestPermission();
    markNotificationsPrompted(result);
    if (result === 'granted') {
      sendGameNotification(
        translateText('盜版Rickie-2015 通知功能已開啟'),
        translateText('世界存檔完成、節日活動獎勵與信箱通知將即時提醒您！')
      );
    }
    return result;
  } catch {
    markNotificationsPrompted('denied');
    return 'denied';
  }
}

export function sendGameNotification(title: string, body: string): boolean {
  if (!isNotificationSupported() || window.Notification.permission !== 'granted') {
    return false;
  }
  try {
    new window.Notification(title, {
      body,
      icon: '/assets/aistudio/1794704025036_94eb1249.jpg'
    });
    return true;
  } catch {
    return false;
  }
}
