import { useCallback, useEffect, useState } from 'react';

type VendorDocument = Document & {
  webkitFullscreenElement?: Element | null;
  mozFullScreenElement?: Element | null;
  msFullscreenElement?: Element | null;
  webkitFullscreenEnabled?: boolean;
  mozFullScreenEnabled?: boolean;
  msFullscreenEnabled?: boolean;
  webkitExitFullscreen?: () => Promise<void> | void;
  mozCancelFullScreen?: () => Promise<void> | void;
  msExitFullscreen?: () => Promise<void> | void;
};

type VendorElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
  mozRequestFullScreen?: () => Promise<void> | void;
  msRequestFullscreen?: () => Promise<void> | void;
};

export type FullscreenFailureReason = 'unsupported' | 'blocked';

export interface FullscreenToggleResult {
  ok: boolean;
  active: boolean;
  reason?: FullscreenFailureReason;
}

export const isFullscreenActive = (): boolean => {
  if (typeof document === 'undefined') return false;
  const doc = document as VendorDocument;
  return Boolean(
    doc.fullscreenElement ||
      doc.webkitFullscreenElement ||
      doc.mozFullScreenElement ||
      doc.msFullscreenElement
  );
};

export const isDisplayModeFullscreen = (): boolean => {
  if (typeof window === 'undefined') return false;
  return Boolean(window.matchMedia?.('(display-mode: fullscreen)')?.matches);
};

export const isRunningAsStandaloneApp = (): boolean => {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    nav.standalone === true
  );
};

export const isEmbeddedFrame = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

export const isFullscreenSupported = (): boolean => {
  if (typeof document === 'undefined') return false;
  const doc = document as VendorDocument;
  const el = document.documentElement as VendorElement | null;
  if (!el) return false;

  const hasMethod = Boolean(
    el.requestFullscreen ||
      el.webkitRequestFullscreen ||
      el.mozRequestFullScreen ||
      el.msRequestFullscreen
  );
  if (!hasMethod) return false;

  if (doc.fullscreenEnabled === false) return false;
  if (doc.webkitFullscreenEnabled === false) return false;
  if (doc.mozFullScreenEnabled === false) return false;
  if (doc.msFullscreenEnabled === false) return false;

  return true;
};

export const enterFullscreen = async (): Promise<FullscreenToggleResult> => {
  if (typeof document === 'undefined') {
    return { ok: false, active: false, reason: 'unsupported' };
  }
  if (isFullscreenActive()) {
    return { ok: true, active: true };
  }
  if (!isFullscreenSupported()) {
    return { ok: false, active: false, reason: 'unsupported' };
  }

  const el = document.documentElement as VendorElement;
  try {
    if (el.requestFullscreen) {
      try {
        await el.requestFullscreen({ navigationUI: 'hide' });
      } catch (err) {
        // Retry without options on browsers that don't support FullscreenOptions
        if (err instanceof TypeError) {
          await el.requestFullscreen();
        } else {
          throw err;
        }
      }
    } else if (el.webkitRequestFullscreen) {
      await Promise.resolve(el.webkitRequestFullscreen());
    } else if (el.mozRequestFullScreen) {
      await Promise.resolve(el.mozRequestFullScreen());
    } else if (el.msRequestFullscreen) {
      await Promise.resolve(el.msRequestFullscreen());
    }

    const active = isFullscreenActive();
    return active
      ? { ok: true, active: true }
      : { ok: false, active: false, reason: 'blocked' };
  } catch {
    return { ok: false, active: isFullscreenActive(), reason: 'blocked' };
  }
};

export const exitFullscreen = async (): Promise<FullscreenToggleResult> => {
  if (typeof document === 'undefined') {
    return { ok: false, active: false, reason: 'unsupported' };
  }
  if (!isFullscreenActive()) {
    return { ok: true, active: false };
  }

  const doc = document as VendorDocument;
  try {
    if (doc.exitFullscreen) {
      await doc.exitFullscreen();
    } else if (doc.webkitExitFullscreen) {
      await Promise.resolve(doc.webkitExitFullscreen());
    } else if (doc.mozCancelFullScreen) {
      await Promise.resolve(doc.mozCancelFullScreen());
    } else if (doc.msExitFullscreen) {
      await Promise.resolve(doc.msExitFullscreen());
    }
    return { ok: true, active: isFullscreenActive() };
  } catch {
    return { ok: false, active: isFullscreenActive(), reason: 'blocked' };
  }
};

export const toggleFullscreen = async (): Promise<FullscreenToggleResult> => {
  if (isFullscreenActive()) {
    return exitFullscreen();
  }
  return enterFullscreen();
};

export const getFullscreenBlockedMessageKey = (
  reason?: FullscreenFailureReason
): string => {
  if (reason === 'unsupported') {
    return '此瀏覽器不支援網頁全螢幕，請改從設定中「下載 App」以全螢幕軟體開啟。';
  }
  if (isEmbeddedFrame()) {
    return '目前預覽視窗限制全螢幕權限，請在新分頁開啟遊戲或按 F11 進入全螢幕軟體模式。';
  }
  return '無法自動切換全螢幕，請按鍵盤 F11 或點擊瀏覽器全螢幕按鈕。';
};

export const UI_SCALE_UPDATED_EVENT = 'minecraft_ui_scale_changed';

export const clampUiButtonScale = (val: unknown): number => {
  const num = Number(val);
  if (!Number.isFinite(num)) return 100;
  return Math.max(80, Math.min(150, Math.round(num)));
};

export const getStoredUiButtonScale = (): number => {
  if (typeof window === 'undefined') return 100;
  try {
    const raw = window.localStorage.getItem('minecraft_settings');
    if (!raw) return 100;
    const parsed = JSON.parse(raw) as { uiButtonScale?: unknown };
    return clampUiButtonScale(parsed?.uiButtonScale);
  } catch {
    return 100;
  }
};

export const broadcastUiButtonScale = (scalePercent: number): void => {
  if (typeof window === 'undefined') return;
  const clamped = clampUiButtonScale(scalePercent);
  window.dispatchEvent(new CustomEvent<number>(UI_SCALE_UPDATED_EVENT, { detail: clamped }));
};

export const computeFullscreenUiScale = (
  active: boolean,
  viewportWidth: number,
  viewportHeight: number
): number => {
  if (!active) return 1;
  const w = Math.max(320, viewportWidth || 1280);
  const h = Math.max(320, viewportHeight || 720);

  if (w >= 900 && h >= 580) {
    const ratio = Math.min(w / 1160, h / 660);
    return Number(Math.max(1.14, Math.min(1.38, ratio)).toFixed(3));
  }

  const compactRatio = Math.min(w / 720, h / 420);
  return Number(Math.max(1.08, Math.min(1.22, compactRatio)).toFixed(3));
};

export const fitScaleToViewport = (
  desiredScale: number,
  viewportWidth: number,
  viewportHeight: number,
  baseContentWidth: number,
  baseContentHeight: number,
  padX = 48,
  padY = 140
): number => {
  if (desiredScale <= 1) return Number(Math.max(0.75, desiredScale).toFixed(3));
  const maxW = Math.max(0.85, (viewportWidth - padX) / Math.max(1, baseContentWidth));
  const maxH = Math.max(0.85, (viewportHeight - padY) / Math.max(1, baseContentHeight));
  return Number(Math.max(1, Math.min(desiredScale, maxW, maxH)).toFixed(3));
};

export const useFullscreen = () => {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => isFullscreenActive());
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState<boolean>(() =>
    isDisplayModeFullscreen()
  );
  const [isStandalone, setIsStandalone] = useState<boolean>(() => isRunningAsStandaloneApp());
  const [userButtonScale, setUserButtonScale] = useState<number>(() => getStoredUiButtonScale());
  const [viewport, setViewport] = useState<{ width: number; height: number }>(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720
  }));
  const [errorNoticeKey, setErrorNoticeKey] = useState<string | null>(null);
  const supported = isFullscreenSupported();

  useEffect(() => {
    const updateViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight
      });
      setIsBrowserFullscreen(isDisplayModeFullscreen());
    };

    const handleUiScaleEvent = (e: Event) => {
      const detail = (e as CustomEvent<number>).detail;
      if (typeof detail === 'number') {
        setUserButtonScale(clampUiButtonScale(detail));
      } else {
        setUserButtonScale(getStoredUiButtonScale());
      }
    };

    const syncState = () => {
      setIsFullscreen(isFullscreenActive());
      setIsBrowserFullscreen(isDisplayModeFullscreen());
      setIsStandalone(isRunningAsStandaloneApp());
      updateViewport();
      window.dispatchEvent(new Event('resize'));
      window.setTimeout(() => {
        updateViewport();
        window.dispatchEvent(new Event('resize'));
      }, 80);
    };

    const handleError = () => {
      setIsFullscreen(isFullscreenActive());
      setErrorNoticeKey(getFullscreenBlockedMessageKey('blocked'));
    };

    document.addEventListener('fullscreenchange', syncState);
    document.addEventListener('webkitfullscreenchange', syncState);
    document.addEventListener('mozfullscreenchange', syncState);
    document.addEventListener('MSFullscreenChange', syncState);
    document.addEventListener('fullscreenerror', handleError);
    document.addEventListener('webkitfullscreenerror', handleError);
    window.addEventListener('resize', updateViewport);
    window.addEventListener(UI_SCALE_UPDATED_EVENT, handleUiScaleEvent);

    const mediaQuery = window.matchMedia?.('(display-mode: fullscreen)');
    mediaQuery?.addEventListener?.('change', syncState);

    return () => {
      document.removeEventListener('fullscreenchange', syncState);
      document.removeEventListener('webkitfullscreenchange', syncState);
      document.removeEventListener('mozfullscreenchange', syncState);
      document.removeEventListener('MSFullscreenChange', syncState);
      document.removeEventListener('fullscreenerror', handleError);
      document.removeEventListener('webkitfullscreenerror', handleError);
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener(UI_SCALE_UPDATED_EVENT, handleUiScaleEvent);
      mediaQuery?.removeEventListener?.('change', syncState);
    };
  }, []);

  useEffect(() => {
    if (!errorNoticeKey) return;
    const timer = window.setTimeout(() => setErrorNoticeKey(null), 5000);
    return () => window.clearTimeout(timer);
  }, [errorNoticeKey]);

  const enter = useCallback(async () => {
    setErrorNoticeKey(null);
    const res = await enterFullscreen();
    setIsFullscreen(res.active);
    if (!res.ok) {
      setErrorNoticeKey(getFullscreenBlockedMessageKey(res.reason));
    }
    return res;
  }, []);

  const exit = useCallback(async () => {
    setErrorNoticeKey(null);
    const res = await exitFullscreen();
    setIsFullscreen(res.active);
    return res;
  }, []);

  const toggle = useCallback(async () => {
    setErrorNoticeKey(null);
    const res = await toggleFullscreen();
    setIsFullscreen(res.active);
    if (!res.ok) {
      setErrorNoticeKey(getFullscreenBlockedMessageKey(res.reason));
    }
    return res;
  }, []);

  const clearErrorNotice = useCallback(() => {
    setErrorNoticeKey(null);
  }, []);

  const isInFullscreen = isFullscreen || isBrowserFullscreen;
  const isFullscreenLike = isInFullscreen || isStandalone;
  const fullscreenScale = computeFullscreenUiScale(
    isFullscreenLike,
    viewport.width,
    viewport.height
  );
  const userScaleFactor = userButtonScale / 100;
  const uiScale = Number((fullscreenScale * userScaleFactor).toFixed(3));

  return {
    isFullscreen,
    isInFullscreen,
    isStandalone,
    isFullscreenLike,
    userButtonScale,
    userScaleFactor,
    fullscreenScale,
    uiScale,
    viewport,
    supported,
    enter,
    exit,
    toggle,
    errorNoticeKey,
    clearErrorNotice
  };
};
