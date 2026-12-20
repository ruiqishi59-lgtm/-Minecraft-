import React, { useEffect, useState } from 'react';
import { Bell, BellRing, CheckCircle2, GraduationCap, ShieldAlert, ShieldCheck, ArrowRight, Globe } from 'lucide-react';
import { soundManager } from '../game/audio';
import {
  GameNotificationStatus,
  getNotificationPermissionStatus,
  isNotificationSupported,
  markNotificationsPrompted,
  requestGameNotificationPermission
} from '../utils/notifications';
import { AppLanguage } from '../types';
import { LANGUAGE_OPTIONS } from '../i18n';
import { useTr } from '../i18nContext';

export const DISCLAIMER_ORIGINAL_KEY = 'rickie2015_disclaimer_accepted_original_v1';
export const DISCLAIMER_EDUCATION_KEY = 'rickie2015_disclaimer_accepted_education_v1';

export function hasAcceptedDisclaimer(edition: 'original' | 'education'): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const key = edition === 'education' ? DISCLAIMER_EDUCATION_KEY : DISCLAIMER_ORIGINAL_KEY;
    return localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

export function markDisclaimerAccepted(edition: 'original' | 'education'): void {
  if (typeof window === 'undefined') return;
  try {
    const key = edition === 'education' ? DISCLAIMER_EDUCATION_KEY : DISCLAIMER_ORIGINAL_KEY;
    localStorage.setItem(key, 'true');
  } catch {}
}

interface PreLoginConsentModalProps {
  isOpen: boolean;
  mode: 'pre_login' | 'education_disclaimer';
  initialEdition?: 'original' | 'education';
  onComplete: () => void;
  language?: AppLanguage;
  onChangeLanguage?: (lang: AppLanguage) => void;
}

export const PreLoginConsentModal: React.FC<PreLoginConsentModalProps> = ({
  isOpen,
  mode,
  initialEdition = 'original',
  onComplete,
  language,
  onChangeLanguage
}) => {
  const { lang, tr } = useTr();
  const activeLang = language || lang;
  const [step, setStep] = useState<'disclaimer' | 'notifications'>('disclaimer');
  const [viewEdition, setViewEdition] = useState<'original' | 'education'>(initialEdition);
  const [agreedChecked, setAgreedChecked] = useState(false);
  const [notifStatus, setNotifStatus] = useState<GameNotificationStatus>(() =>
    getNotificationPermissionStatus()
  );
  const [isRequestingNotif, setIsRequestingNotif] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setViewEdition(mode === 'education_disclaimer' ? 'education' : initialEdition);
    setAgreedChecked(false);
    setNotifStatus(getNotificationPermissionStatus());

    if (mode === 'pre_login' && hasAcceptedDisclaimer(initialEdition)) {
      setStep('notifications');
    } else {
      setStep('disclaimer');
    }
  }, [isOpen, mode, initialEdition]);

  if (!isOpen) return null;

  const isEdu = viewEdition === 'education';

  const handleConfirmDisclaimer = () => {
    if (!agreedChecked) return;
    soundManager.playCraftSuccess();
    markDisclaimerAccepted(viewEdition);
    if (mode === 'education_disclaimer') {
      onComplete();
    } else {
      markDisclaimerAccepted('original');
      setStep('notifications');
    }
  };

  const handleRequestNotifications = async () => {
    setIsRequestingNotif(true);
    soundManager.playButtonClick();
    const status = await requestGameNotificationPermission();
    setNotifStatus(status);
    setIsRequestingNotif(false);
    if (status === 'granted') {
      soundManager.playCraftSuccess();
      window.setTimeout(() => {
        onComplete();
      }, 450);
    }
  };

  const handleContinueAfterNotif = () => {
    soundManager.playButtonClick();
    markNotificationsPrompted(notifStatus);
    onComplete();
  };

  return (
    <div
      id="pre-login-consent-modal"
      className="fixed inset-0 z-[105] flex items-center justify-center p-4 pt-safe pb-safe bg-black/85 backdrop-blur-md font-mono text-white select-none overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={step === 'disclaimer' ? tr('免責協議') : tr('開啟遊戲通知功能')}
    >
      <div
        className={`relative w-full max-w-xl border-4 border-black shadow-[inset_2px_2px_0_#5a5a5a,inset_-3px_-4px_0_#0e0e0e,0_24px_60px_rgba(0,0,0,0.9)] overflow-hidden ${
          isEdu ? 'bg-[#0f1d2e]' : 'bg-[#1c1c1c]'
        }`}
      >
        {step === 'disclaimer' ? (
          <>
            {/* Disclaimer Header */}
            <div
              className={`border-b-4 border-black px-5 py-4 ${
                isEdu
                  ? 'bg-gradient-to-b from-[#174670] to-[#0e2a45]'
                  : 'bg-gradient-to-b from-[#323232] to-[#202020]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {isEdu ? (
                    <GraduationCap className="h-5 w-5 text-sky-300" />
                  ) : (
                    <ShieldAlert className="h-5 w-5 text-amber-400" />
                  )}
                  <h2 className="text-lg sm:text-xl font-black tracking-wider text-white">
                    {isEdu ? tr('盜版Rickie-2015 教育版 · 免責協議') : tr('盜版Rickie-2015 · 免責協議')}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {onChangeLanguage && (
                    <div className="flex items-center gap-1 border-2 border-black bg-black/50 px-2 py-1 text-[11px]">
                      <Globe className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                      <select
                        value={activeLang}
                        onChange={(e) => {
                          soundManager.playButtonClick();
                          onChangeLanguage(e.target.value as AppLanguage);
                        }}
                        aria-label="Language"
                        className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
                      >
                        {LANGUAGE_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id} className="bg-stone-900 text-white">
                            {opt.flag} {opt.nativeName}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {mode === 'pre_login' && (
                    <div className="flex items-center border-2 border-black bg-black/40 p-0.5 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          setViewEdition('original');
                        }}
                        className={`px-2.5 py-1 cursor-pointer transition-colors ${
                          !isEdu ? 'bg-emerald-600 text-white' : 'text-stone-300 hover:text-white'
                        }`}
                      >
                        {tr('原版協議')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          setViewEdition('education');
                        }}
                        className={`px-2.5 py-1 cursor-pointer transition-colors ${
                          isEdu ? 'bg-sky-600 text-white' : 'text-stone-300 hover:text-white'
                        }`}
                      >
                        {tr('教育版協議')}
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <p className="mt-1 text-xs text-stone-300">
                {isEdu
                  ? tr('進入校園教學環境與課堂互動前，請詳閱並同意教育版專屬免責條款。')
                  : tr('進入登入畫面與方塊沙盒世界前，請先詳細閱讀並同意本免責協議。')}
              </p>
            </div>

            {/* Disclaimer Body */}
            <div className="p-5 space-y-3">
              <div className="max-h-64 overflow-y-auto border-2 border-black bg-black/45 p-4 text-xs sm:text-[13px] leading-relaxed text-stone-200 space-y-2.5">
                {isEdu ? (
                  <>
                    <p className="font-black text-sky-300">
                      {tr('【盜版Rickie-2015 教育版（Education Edition）專屬免責聲明】')}
                    </p>
                    <p>
                      {tr('1. 獨立教學作品聲明：本「盜版Rickie-2015 教育版」為獨立開發之網頁端 3D 沙盒教學輔助體驗，與 Mojang AB、Microsoft 及任何原廠教育軟體無任何從屬、贊助或官方授權關係。')}
                    </p>
                    <p>
                      {tr('2. 帳號與版本隔離保護：教育版僅限受授權之教育部網域帳號（如 @mail.edu.tw / *.edu.tw）或指定教學管理員登入使用，並已全面關閉商業市集與付費 VIP 功能，確保純淨的校園學習環境。')}
                    </p>
                    <p>
                      {tr('3. 化學與科學實驗安全警語：教育版內建之化學合成台、元素知識、黑板/白板教材與生態觀察僅作為數位模擬輔助參考，絕不代表現實世界之化學操作安全規範；切勿在現實生活中模仿或進行未受專業指導的化學實驗。')}
                    </p>
                    <p>
                      {tr('4. 課堂存檔與網路限制：世界作品與黑板筆記主要儲存於個人裝置或授權雲端空間，開發團隊不對學校防火牆管制、瀏覽器清除快取或教學檔案誤刪負任何資料回復或賠償責任，請師生定期匯出備份。')}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-black text-amber-300">
                      {tr('【盜版Rickie-2015 原版（Original Edition）免責聲明】')}
                    </p>
                    <p>
                      {tr('1. 獨立創作聲明：本作品《盜版Rickie-2015》為獨立製作之 3D 方塊沙盒網頁遊戲，非官方商業發行版本，亦與 Mojang AB 或 Microsoft 無任何官方隸屬、合作或授權關係。')}
                    </p>
                    <p>
                      {tr('2. 虛擬點數與市集內容：遊戲內之「方塊幣（點數）、創世 VIP、市集外觀造型與節日方塊包」皆為本網頁應用程式內建之虛擬體驗機制，不具現實貨幣價值亦不可兌換現金或跨平台轉移。')}
                    </p>
                    <p>
                      {tr('3. 存檔與瀏覽器風險：世界地圖、背包道具與解鎖造型多數保存於瀏覽器本地儲存空間或您的登入雲端紀錄；若因清除瀏覽器資料、無痕模式關閉、裝置故障或網路中斷導致進度遺失，開發者恕不負賠償責任，建議定期使用存檔匯出備份。')}
                    </p>
                    <p>
                      {tr('4. 健康遊玩提醒：請適度安排遊玩時間、注意視力保健；若在遊玩過程中因裝置效能限制出現畫面延遲，可於設定中調低視野距離或關閉部分特效。')}
                    </p>
                  </>
                )}
              </div>

              <label className="flex items-start gap-2.5 p-3 border-2 border-black bg-black/35 cursor-pointer hover:bg-black/50 transition-colors">
                <input
                  type="checkbox"
                  checked={agreedChecked}
                  onChange={(e) => setAgreedChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-emerald-500 cursor-pointer shrink-0"
                />
                <span className="text-xs font-bold text-stone-100 leading-snug">
                  {isEdu
                    ? tr('我已詳細閱讀並完全同意《盜版Rickie-2015 教育版免責協議》之所有條款')
                    : tr('我已詳細閱讀並完全同意《盜版Rickie-2015 免責協議》之所有條款')}
                </span>
              </label>

              <button
                type="button"
                disabled={!agreedChecked}
                onClick={handleConfirmDisclaimer}
                className={`w-full min-h-[48px] flex items-center justify-center gap-2 border-2 border-black px-5 py-3 text-sm font-black tracking-wider transition-all ${
                  agreedChecked
                    ? isEdu
                      ? 'bg-[#1d6fa5] hover:bg-[#2382bf] text-white shadow-[inset_2px_2px_0_#60a5fa,inset_-2px_-3px_0_#0f3b5c] cursor-pointer active:translate-y-0.5'
                      : 'bg-[#3c8527] hover:bg-[#499e30] text-white shadow-[inset_2px_2px_0_#65b849,inset_-2px_-3px_0_#245516] cursor-pointer active:translate-y-0.5'
                    : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                <span>
                  {mode === 'education_disclaimer'
                    ? tr('同意教育版免責協議並進入')
                    : tr('同意免責協議，下一步：開啟通知')}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-1 text-[11px] text-stone-400">
                <a
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-sky-300"
                >
                  {tr('隱私權政策')}
                </a>
                <a
                  href="/delete-account"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-rose-300"
                >
                  {tr('帳號與資料刪除說明')}
                </a>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Notification Permission Step */}
            <div className="border-b-4 border-black px-5 py-4 bg-gradient-to-b from-[#2f3545] to-[#1e222e]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <BellRing className="h-5 w-5 text-amber-300 animate-bounce" />
                  <h2 className="text-lg sm:text-xl font-black tracking-wider text-white">
                    {tr('開啟遊戲通知功能')}
                  </h2>
                </div>
                {onChangeLanguage && (
                  <div className="flex items-center gap-1 border-2 border-black bg-black/50 px-2 py-1 text-[11px]">
                    <Globe className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
                    <select
                      value={activeLang}
                      onChange={(e) => {
                        soundManager.playButtonClick();
                        onChangeLanguage(e.target.value as AppLanguage);
                      }}
                      aria-label="Language"
                      className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
                    >
                      {LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id} className="bg-stone-900 text-white">
                          {opt.flag} {opt.nativeName}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <p className="mt-1 text-xs text-stone-300">
                {tr('在前往登入畫面之前，請開啟瀏覽器通知功能，即時接收遊戲重要提醒。')}
              </p>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="border-2 border-black bg-black/40 p-4 space-y-2.5 text-xs text-stone-200">
                <div className="flex items-center gap-2 font-bold text-emerald-300">
                  <Bell className="h-4 w-4 shrink-0" />
                  <span>{tr('開啟通知後您將獲得以下即時提醒：')}</span>
                </div>
                <ul className="space-y-1.5 pl-6 list-disc text-stone-300">
                  <li>{tr('世界儲存完成與雲端備份狀態通知')}</li>
                  <li>{tr('限定節日免費領取點數與方塊活動提醒')}</li>
                  <li>{tr('玩家信箱官方回覆與好友互動提示')}</li>
                </ul>
              </div>

              <div className="flex items-center justify-between border-2 border-black bg-black/30 px-3.5 py-2.5 text-xs">
                <span className="text-stone-300 font-bold">{tr('目前瀏覽器通知狀態：')}</span>
                <span
                  className={`font-black ${
                    notifStatus === 'granted'
                      ? 'text-emerald-400'
                      : notifStatus === 'denied'
                      ? 'text-amber-300'
                      : 'text-sky-300'
                  }`}
                >
                  {notifStatus === 'granted'
                    ? tr('✅ 已開啟通知')
                    : notifStatus === 'denied'
                    ? tr('⚠️ 瀏覽器已封鎖或目前視窗不允許')
                    : !isNotificationSupported()
                    ? tr('⚠️ 此環境不支援原生通知（已啟用遊戲內提醒）')
                    : tr('🔔 等待開啟授權')}
                </span>
              </div>

              {notifStatus !== 'granted' && isNotificationSupported() && notifStatus !== 'denied' ? (
                <button
                  type="button"
                  disabled={isRequestingNotif}
                  onClick={handleRequestNotifications}
                  className="w-full min-h-[48px] flex items-center justify-center gap-2 border-2 border-black bg-[#3c8527] hover:bg-[#499e30] px-5 py-3 text-sm font-black text-white shadow-[inset_2px_2px_0_#65b849,inset_-2px_-3px_0_#245516] cursor-pointer active:translate-y-0.5 disabled:opacity-60"
                >
                  <BellRing className="h-4 w-4" />
                  <span>{isRequestingNotif ? tr('正在請求瀏覽器通知授權...') : tr('🔔 立即開啟遊戲通知功能')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleContinueAfterNotif}
                  className="w-full min-h-[48px] flex items-center justify-center gap-2 border-2 border-black bg-[#2e6f40] hover:bg-[#38864e] px-5 py-3 text-sm font-black text-white shadow-[inset_2px_2px_0_#5cc976,inset_-2px_-3px_0_#1a4526] cursor-pointer active:translate-y-0.5"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{tr('前往登入畫面')}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              {notifStatus !== 'granted' && isNotificationSupported() && notifStatus !== 'denied' && (
                <button
                  type="button"
                  onClick={handleContinueAfterNotif}
                  className="w-full py-2 text-[11px] font-bold text-stone-400 hover:text-stone-200 underline cursor-pointer"
                >
                  {tr('暫不開啟原生通知，改用遊戲內提醒並前往登入畫面')}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

