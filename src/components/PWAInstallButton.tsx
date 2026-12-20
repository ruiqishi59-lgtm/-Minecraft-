import React, { useState } from 'react';
import {
  Download,
  ExternalLink,
  Laptop,
  Smartphone,
  CheckCircle2,
  X,
  WifiOff,
  Copy,
  Check,
  Package
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { soundManager } from '../game/audio';
import { AppLanguage } from '../types';
import { getTranslations } from '../i18n';
import { translateText } from '../i18nContext';

const PUBLIC_APP_URL = 'https://ais-pre-4sktivaexdlfh5pjkpm4y2-858324016659.asia-east1.run.app/';

interface PWAInstallButtonProps {
  compact?: boolean;
  language?: AppLanguage;
  label?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  language,
  label
}) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const t = getTranslations(language);

  if (isInstalled) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-none border-2 border-black bg-[#166534] px-3.5 py-2 text-xs font-bold text-emerald-100 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300 shrink-0" />
        <span>{t.pwa.installed}</span>
      </span>
    );
  }

  const handleClick = async () => {
    soundManager.playButtonClick();
    if (isInstallable) {
      const ok = await install();
      if (ok) return;
    }
    setShowGuideModal(true);
  };

  const handleCopyPublicUrl = async () => {
    soundManager.playButtonClick();
    try {
      await navigator.clipboard.writeText(PUBLIC_APP_URL);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  const currentUrl = typeof window !== 'undefined' ? window.location.href : PUBLIC_APP_URL;
  const resolvedLabel = label ?? (isInstallable ? t.pwa.installOneClick : t.pwa.mobileApk);

  return (
    <>
      <button
        type="button"
        id="pwa-install-app-btn"
        onClick={handleClick}
        className={`flex items-center justify-center gap-2 rounded-none border-2 border-black bg-[#166534] hover:bg-[#15803d] active:bg-[#14532d] active:translate-y-[1px] text-emerald-50 font-bold shadow-[inset_2px_2px_0_#4ade80,inset_-2px_-3px_0_#052e16,0_3px_0_rgba(0,0,0,0.55)] cursor-pointer whitespace-nowrap transition-transform duration-150 ${
          compact ? 'min-h-[40px] px-3 py-1.5 text-xs' : 'min-h-[44px] px-4 py-2 text-xs sm:text-sm'
        }`}
        title={t.pwa.titleAttr}
      >
        <Download className="h-4 w-4 text-emerald-300 shrink-0" />
        <span>{resolvedLabel}</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 font-mono text-white"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border-4 border-emerald-500/70 bg-stone-900 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-stone-700 bg-stone-950 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Download className="h-5 w-5 text-emerald-400" />
                <h2 className="text-base font-black text-emerald-300">
                  {translateText('安裝《盜版Rickie -2015》成手機 App / APK', undefined, language)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="p-1.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 cursor-pointer"
                aria-label={translateText('關閉安裝說明', undefined, language)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs leading-relaxed text-stone-200 max-h-[75vh] overflow-y-auto">
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/35 p-3.5 text-emerald-100">
                <div className="font-black text-emerald-300 mb-1 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{translateText('本遊戲已完整支援 Android 全螢幕 WebAPK 與離線遊玩', undefined, language)}</span>
                </div>
                <p className="text-emerald-100/90">
                  {translateText(
                    'Android 手機透過 Chrome 安裝後會自動產生原生應用程式（無瀏覽器網址列、全螢幕遊玩、支援離線單人世界）；若需匯出實體 .apk 檔案，下方提供一鍵封裝網址。',
                    undefined,
                    language
                  )}
                </p>
              </div>

              {isInIframe && (
                <div className="rounded-lg border border-amber-500/50 bg-amber-950/40 p-3.5 space-y-2">
                  <div className="font-black text-amber-300">
                    {translateText('提醒：目前在預覽框內，請先在獨立分頁開啟', undefined, language)}
                  </div>
                  <p className="text-amber-100/90">
                    {translateText('瀏覽器安全限制預覽框內無法直接彈出系統安裝視窗，點擊下方按鈕在新分頁開啟即可安裝：', undefined, language)}
                  </p>
                  <a
                    href={currentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-black px-4 py-2 text-xs shadow"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>{translateText('在新分頁開啟並安裝', undefined, language)}</span>
                  </a>
                </div>
              )}

              <div className="space-y-3">
                <div className="rounded-lg border border-emerald-600/60 bg-stone-950/80 p-3.5">
                  <div className="font-black text-emerald-300 flex items-center gap-1.5 mb-1.5">
                    <Smartphone className="h-4 w-4" />
                    <span>{translateText('方式一：Android 手機直接安裝成 App（最快速，自動轉 WebAPK）', undefined, language)}</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-stone-300">
                    <li>{translateText('用手機 Chrome 開啟本遊戲公開網址。', undefined, language)}</li>
                    <li>{translateText('點右上角「⋮」選單 → 選擇「安裝應用程式」或「加到主畫面」。', undefined, language)}</li>
                    <li>{translateText('Android 系統會自動安裝並建立桌面圖示，開啟即為全螢幕獨立遊戲！', undefined, language)}</li>
                  </ol>
                </div>

                <div className="rounded-lg border border-amber-500/50 bg-stone-950/80 p-3.5 space-y-2">
                  <div className="font-black text-amber-300 flex items-center gap-1.5">
                    <Package className="h-4 w-4" />
                    <span>{translateText('方式二：打包下載實體 .APK / .AAB 上架 Google Play', undefined, language)}</span>
                  </div>
                  <p className="text-stone-300">
                    {translateText(
                      '本遊戲已完成 Google Play TWA 所需之 Web Manifest、Digital Asset Links 與 Google Play Billing。複製下方公開網址貼入 PWABuilder（pwabuilder.com）→ Android，即可匯出 .aab 上架包與 .apk 測試檔：',
                      undefined,
                      language
                    )}
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={PUBLIC_APP_URL}
                      className="flex-1 rounded border border-stone-700 bg-black px-2.5 py-1.5 text-[11px] text-amber-200 select-all"
                    />
                    <button
                      type="button"
                      onClick={handleCopyPublicUrl}
                      className="inline-flex items-center gap-1 rounded bg-amber-600 hover:bg-amber-500 px-3 py-1.5 text-[11px] font-black text-white shrink-0 cursor-pointer"
                    >
                      {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{translateText(copiedUrl ? '已複製' : '複製網址', undefined, language)}</span>
                    </button>
                  </div>
                  <div className="pt-2 border-t border-stone-800 space-y-1.5 text-[11px]">
                    <div className="font-bold text-emerald-300">
                      {translateText('Google Play Console 審核必填連結：', undefined, language)}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href="/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-stone-700 bg-stone-900 hover:bg-stone-800 px-2.5 py-1 text-sky-300"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>{translateText('隱私權政策 (/privacy)', undefined, language)}</span>
                      </a>
                      <a
                        href="/delete-account"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-stone-700 bg-stone-900 hover:bg-stone-800 px-2.5 py-1 text-rose-300"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>{translateText('帳號與資料刪除 (/delete-account)', undefined, language)}</span>
                      </a>
                      <a
                        href="/.well-known/assetlinks.json"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-stone-700 bg-stone-900 hover:bg-stone-800 px-2.5 py-1 text-amber-300"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>{translateText('網域驗證檔 (assetlinks.json)', undefined, language)}</span>
                      </a>
                    </div>
                    <p className="text-stone-400">
                      {translateText('套件名稱（Package ID）：com.rickie2015.voxelworld（上架前請於 Play Console 複製 SHA-256 指紋並設定至 assetlinks.json）。', undefined, language)}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-stone-700 bg-stone-950/70 p-3.5">
                  <div className="font-black text-sky-300 flex items-center gap-1.5 mb-1.5">
                    <Laptop className="h-4 w-4" />
                    <span>{translateText('Windows / Mac 電腦版安裝方法 (Chrome / Edge)', undefined, language)}</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-stone-300">
                    <li>{translateText('點擊瀏覽器右上角網址列旁的「安裝」圖示，即可建立電腦桌面獨立軟體。', undefined, language)}</li>
                  </ol>
                </div>

                <div className={`rounded-lg border p-3.5 ${isIOS ? 'border-rose-500/70 bg-rose-950/25' : 'border-stone-700 bg-stone-950/70'}`}>
                  <div className="font-black text-rose-300 flex items-center gap-1.5 mb-1.5">
                    <Smartphone className="h-4 w-4" />
                    <span>{translateText('iPhone / iPad (iOS Safari) 安裝方法', undefined, language)}</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-stone-300">
                    <li>{translateText('使用 Safari 開啟網址，點「分享 (□↑)」→「加入主畫面」即可。', undefined, language)}</li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-stone-700 bg-stone-950 px-5 py-3">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="px-5 py-2 rounded-lg bg-stone-700 hover:bg-stone-600 text-xs font-bold text-white cursor-pointer"
              >
                {translateText('我知道了', undefined, language)}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC<{ language?: AppLanguage }> = ({ language }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;
  const t = getTranslations(language);

  return (
    <div className="fixed bottom-3 left-3 z-[65] flex items-center gap-2 rounded-lg border border-amber-400/60 bg-amber-950/90 px-3 py-1.5 text-xs font-bold text-amber-100 shadow-lg font-mono">
      <WifiOff className="h-3.5 w-3.5 text-amber-300 shrink-0" />
      <span>{t.pwa.offlineBadge}</span>
    </div>
  );
};
