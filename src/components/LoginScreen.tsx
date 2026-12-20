import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  Cloud,
  ShieldCheck,
  Lock,
  Sparkles,
  AlertCircle,
  UserCheck,
  ArrowRight,
  GraduationCap,
  ArrowLeft,
  Crown,
  Calendar,
  Heart,
  Youtube,
  CheckCircle2,
  Globe
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  ADMIN_EMAIL,
  canAccessEducationEdition,
  canAccessOriginalEdition,
  ensureUserSecurityProfile,
  getMoeInstitutionLabel,
  isAdminUser,
  isVerifiedMoeEduUser,
  logSecurityEvent,
  signInWithGoogleFirebase,
  signInWithMoeEducationFirebase
} from '../firebase';
import { loginWithGoogleAccount } from '../utils/googleAuth';
import { getDeviceCategory } from '../utils/device';
import { soundManager } from '../game/audio';
import {
  GuestAgeProfile,
  LIFE_STAGE_OPTIONS,
  RELATIONSHIP_OPTIONS,
  SPENDING_HABIT_OPTIONS,
  YOUTUBE_CHANNEL_OPTIONS,
  evaluateGuestAgeVerification,
  saveGuestAgeProfile
} from '../utils/guestVerification';
import { AppLanguage } from '../types';
import { LANGUAGE_OPTIONS } from '../i18n';
import { useTr } from '../i18nContext';

export type LoginPortalMode = 'default' | 'education_portal' | 'original_portal';

interface LoginScreenProps {
  authReady: boolean;
  portalMode?: LoginPortalMode;
  onLoginSuccess: (user: User, targetEdition: 'original' | 'education') => void;
  onEducationLoginSuccess?: (user: User) => void;
  onContinueGuest: (guestProfile: GuestAgeProfile) => void;
  onCancelPortal?: () => void;
  language?: AppLanguage;
  onChangeLanguage?: (lang: AppLanguage) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  authReady,
  portalMode = 'default',
  onLoginSuccess,
  onEducationLoginSuccess,
  onContinueGuest,
  onCancelPortal,
  language,
  onChangeLanguage
}) => {
  const { lang, tr } = useTr();
  const activeLang = language || lang;
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [moeHintEmail, setMoeHintEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Guest Mode birth year & age verification quiz state
  const [guestVerifyStep, setGuestVerifyStep] = useState(false);
  const [birthYearInput, setBirthYearInput] = useState('');
  const [relationshipStatus, setRelationshipStatus] = useState('');
  const [favoriteYoutubeType, setFavoriteYoutubeType] = useState('');
  const [lifeStage, setLifeStage] = useState('');
  const [spendingHabit, setSpendingHabit] = useState('');
  const [guestError, setGuestError] = useState<string | null>(null);

  const isEduPortal = portalMode === 'education_portal';
  const isOriginalPortal = portalMode === 'original_portal';
  const currentYear = new Date().getFullYear();
  const parsedBirthYear = Number.parseInt(birthYearInput.trim(), 10);
  const hasValidYearFormat =
    Number.isInteger(parsedBirthYear) &&
    parsedBirthYear >= 1935 &&
    parsedBirthYear <= currentYear - 4;
  const previewAge = hasValidYearFormat ? currentYear - parsedBirthYear : null;

  const handleGoogleLogin = async (useMoeEducation: boolean = false) => {
    setIsSigningIn(true);
    setErrorMessage(null);
    soundManager.playButtonClick();

    try {
      const { user } = useMoeEducation
        ? await signInWithMoeEducationFirebase(moeHintEmail)
        : await signInWithGoogleFirebase();
      const deviceType = getDeviceCategory();

      const userIsAdmin = isAdminUser(user);
      const userIsMoe = isVerifiedMoeEduUser(user);

      // In Education Portal: only MOE Education accounts or ruiqishi59@gmail.com may enter Education Edition
      if (isEduPortal && !canAccessEducationEdition(user)) {
        loginWithGoogleAccount({
          id: user.uid,
          email: user.email || '',
          name: user.displayName || user.email?.split('@')[0] || tr('冒險家'),
          avatar: user.photoURL || undefined
        });
        await ensureUserSecurityProfile(user, deviceType);
        await logSecurityEvent(
          user,
          'sign_in',
          deviceType,
          tr('登入一般 Google 帳號，教育版已隱藏並自動導回原版')
        );
        // Adult account goes to Original Edition automatically
        onLoginSuccess(user, 'original');
        return;
      }

      // In Original Portal: MOE student accounts remain in Education Edition unless ruiqishi59@gmail.com or adult Google
      if (isOriginalPortal && !canAccessOriginalEdition(user)) {
        setErrorMessage(
          tr('您目前登入的 ({email}) 為教育部帳號，僅可進入教育版！請改選一般成人 Google 帳號（或 {admin}）登入原版。', {
            email: user.email || tr('未知'),
            admin: ADMIN_EMAIL
          })
        );
        setIsSigningIn(false);
        return;
      }

      loginWithGoogleAccount({
        id: user.uid,
        email: user.email || '',
        name: user.displayName || user.email?.split('@')[0] || tr('冒險家'),
        avatar: user.photoURL || undefined
      });

      await ensureUserSecurityProfile(user, deviceType);
      await logSecurityEvent(
        user,
        'sign_in',
        deviceType,
        useMoeEducation || userIsMoe
          ? tr('透過登入畫面完成{inst}驗證登入', { inst: getMoeInstitutionLabel(user.email) })
          : userIsAdmin
          ? tr('透過登入畫面完成管理員 Google OAuth 驗證')
          : tr('透過登入畫面完成 Google OAuth 安全登入')
      );

      confetti({ particleCount: 45, spread: 60 });
      soundManager.playCraftSuccess();

      // Determine target edition automatically by account type (ruiqishi59@gmail.com can access either)
      if (userIsMoe || (isEduPortal && userIsAdmin)) {
        if (onEducationLoginSuccess) {
          onEducationLoginSuccess(user);
        } else {
          onLoginSuccess(user, 'education');
        }
      } else {
        onLoginSuccess(user, 'original');
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMessage(tr('已取消 Google 登入視窗，請重新點擊按鈕或選擇返回。'));
      } else if (code === 'auth/popup-blocked') {
        setErrorMessage(tr('瀏覽器封鎖了彈出登入視窗，請允許彈出視窗後再試。'));
      } else {
        setErrorMessage(
          err instanceof Error
            ? tr(err.message)
            : tr('Google OAuth 驗證失敗，請稍後再試。')
        );
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSubmitGuestVerify = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playButtonClick();
    const res = evaluateGuestAgeVerification({
      birthYear: parsedBirthYear,
      relationshipStatus,
      favoriteYoutubeType,
      lifeStage,
      spendingHabit
    });
    if (!res.valid || !res.profile) {
      setGuestError(res.error ? tr(res.error) : tr('請完成出生年份與所有年齡驗證選擇題。'));
      return;
    }
    setGuestError(null);
    saveGuestAgeProfile(res.profile);
    soundManager.playCraftSuccess();
    onContinueGuest(res.profile);
  };

  return (
    <div
      id="firebase-auth-login-screen"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pt-safe pb-safe bg-black/75 backdrop-blur-sm font-mono text-white select-none overflow-y-auto"
    >
      <div
        className={`relative my-auto w-full ${
          guestVerifyStep ? 'max-w-2xl' : 'max-w-lg'
        } rounded-none border-4 border-black shadow-[inset_2px_2px_0_#5a5a5a,inset_-3px_-4px_0_#0e0e0e,0_20px_50px_rgba(0,0,0,0.85)] overflow-hidden ${
          isEduPortal ? 'bg-[#0f1d2e]/95' : 'bg-[#1c1c1c]/95'
        }`}
      >
        {/* Header Banner */}
        <div
          className={`relative border-b-4 border-black px-5 sm:px-6 py-4 sm:py-5 text-center ${
            guestVerifyStep
              ? 'bg-gradient-to-b from-[#2f3b4a] to-[#1d242e]'
              : isEduPortal
              ? 'bg-gradient-to-b from-[#174670] to-[#0e2a45]'
              : 'bg-gradient-to-b from-[#2f2f2f] to-[#212121]'
          }`}
        >
          {onChangeLanguage && (
            <div className="mb-2 flex justify-end">
              <div className="inline-flex items-center gap-1 border-2 border-black bg-black/50 px-2 py-1 text-[11px]">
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
            </div>
          )}

          {isEduPortal && !guestVerifyStep && (
            <div className="mx-auto mb-3 h-16 w-16 rounded-full border-2 border-cyan-300 bg-white overflow-hidden shadow-lg">
              <img
                src="/assets/aistudio/1794704025036_94eb1249.jpg"
                alt={tr('教育版徽章')}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div
            className={`inline-flex items-center gap-1.5 border-2 px-3 py-1 text-[11px] font-bold mb-2 ${
              guestVerifyStep
                ? 'bg-amber-950/90 border-amber-400/70 text-amber-200'
                : isEduPortal
                ? 'bg-sky-950/90 border-sky-400/70 text-sky-200'
                : 'bg-emerald-950/90 border-emerald-500/60 text-emerald-300'
            }`}
          >
            {guestVerifyStep ? (
              <UserCheck className="h-3.5 w-3.5 text-amber-300" />
            ) : isEduPortal ? (
              <GraduationCap className="h-3.5 w-3.5 text-sky-300" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            )}
            <span>
              {guestVerifyStep
                ? tr('訪客模式年齡驗證 • Guest Age Verification')
                : isEduPortal
                ? tr('教育版專屬帳號認證 • Education Portal')
                : isOriginalPortal
                ? tr('原版帳號認證 • Original Edition Portal')
                : 'Firebase Authentication • Google OAuth 2.0'}
            </span>
          </div>

          <h1
            className="text-xl sm:text-3xl font-black tracking-wider text-[#e6e6e6]"
            style={{
              textShadow: '0 3px 0 #444444, 0 5px 0 #111111'
            }}
          >
            {guestVerifyStep
              ? tr('訪客出生年份與年齡驗證')
              : isEduPortal
              ? tr('盜版Rickie -2015 教育版')
              : tr('盜版Rickie -2015')}
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-stone-200 font-bold leading-relaxed">
            {guestVerifyStep
              ? tr('未滿 18 歲將自動分配至【教育版】；滿 18 歲分配至【原版】。訪客模式將鎖定市集與多人連線。')
              : isEduPortal
              ? tr('請登入教育部帳號 (@mail.edu.tw / *.edu.tw) 解鎖教育版；原版與教育版分開隔離，一般帳號將自動回到原版')
              : isOriginalPortal
              ? tr('目前教育部帳號僅限使用教育版；請改用一般 Google 成人帳號登入以解鎖原版世界與市集')
              : tr('依登入帳號自動切換版本：一般大人帳號 → 原版 ｜ 教育部帳號 → 教育版（各自隱藏隔離）')}
          </p>
        </div>

        {/* Body */}
        {guestVerifyStep ? (
          <form
            onSubmit={handleSubmitGuestVerify}
            className="p-4 sm:p-6 space-y-4 max-h-[72vh] overflow-y-auto"
          >
            {/* Guest Mode Lock Reminder */}
            <div className="flex items-start gap-2.5 border-2 border-amber-500/60 bg-amber-950/35 p-3 text-xs text-amber-100">
              <Lock className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-black text-amber-300">{tr('訪客模式分級與功能鎖定說明：')}</span>
                {tr('未滿 18 歲者會自動分發至教育版，滿 18 歲者分發至原版；訪客身分無法使用方塊市集與多人連線，登入帳號即可全面解鎖。')}
              </div>
            </div>

            {guestError && (
              <div className="flex items-start gap-2 border-2 border-rose-500/70 bg-rose-950/90 px-3.5 py-2.5 text-xs font-bold text-rose-200">
                <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{guestError}</span>
              </div>
            )}

            {/* 1. Birth Year Input */}
            <div className="border-2 border-stone-700 bg-stone-900/90 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="guest-birth-year-input"
                  className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-white"
                >
                  <Calendar className="h-4 w-4 text-emerald-400" />
                  <span>{tr('1. 請填寫您的西元出生年份 *')}</span>
                </label>
                {previewAge !== null && (
                  <span
                    className={`px-2 py-0.5 text-[11px] font-black border ${
                      previewAge >= 18
                        ? 'border-emerald-400/70 bg-emerald-950 text-emerald-200'
                        : 'border-sky-400/70 bg-sky-950 text-sky-200'
                    }`}
                  >
                    {tr('目前 {age} 歲 → {edition}', {
                      age: previewAge,
                      edition: previewAge >= 18 ? tr('滿 18 歲 (原版)') : tr('未滿 18 歲 (教育版)')
                    })}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="guest-birth-year-input"
                  type="number"
                  min={1935}
                  max={currentYear - 4}
                  step={1}
                  value={birthYearInput}
                  onChange={(e) => {
                    setBirthYearInput(e.target.value);
                    setGuestError(null);
                  }}
                  placeholder={tr('請輸入西元年 (例如 {y1} 或 {y2})', {
                    y1: currentYear - 20,
                    y2: currentYear - 14
                  })}
                  className="flex-1 min-w-[180px] min-h-[42px] border-2 border-stone-600 bg-black px-3 py-2 text-sm font-bold text-white placeholder:text-stone-500 focus:border-emerald-400 focus:outline-none"
                />
                <span className="text-xs text-stone-400 font-bold">
                  {tr('年出生（今年 {year} 年）', { year: currentYear })}
                </span>
              </div>
            </div>

            {/* 2. Relationship Status */}
            <div className="border-2 border-stone-700 bg-stone-900/90 p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-white">
                <Heart className="h-4 w-4 text-rose-400" />
                <span>{tr('2. 【年齡驗證選擇題】請問您目前有沒有男／女朋友？ *')}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {RELATIONSHIP_OPTIONS.map((opt) => {
                  const selected = relationshipStatus === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        setRelationshipStatus(opt.id);
                        setGuestError(null);
                      }}
                      className={`text-left px-3 py-2.5 border-2 text-xs font-bold transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        selected
                          ? 'border-emerald-400 bg-emerald-950/70 text-emerald-100'
                          : 'border-stone-700 bg-stone-950/80 text-stone-300 hover:border-stone-500'
                      }`}
                    >
                      <span>{tr(opt.label)}</span>
                      {selected && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Favorite YouTube Channel Type */}
            <div className="border-2 border-stone-700 bg-stone-900/90 p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-white">
                <Youtube className="h-4 w-4 text-rose-500" />
                <span>{tr('3. 【年齡驗證選擇題】您最喜歡看什麼類型的 YouTube 頻道？ *')}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {YOUTUBE_CHANNEL_OPTIONS.map((opt) => {
                  const selected = favoriteYoutubeType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        setFavoriteYoutubeType(opt.id);
                        setGuestError(null);
                      }}
                      className={`text-left px-3 py-2.5 border-2 text-xs font-bold transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        selected
                          ? 'border-emerald-400 bg-emerald-950/70 text-emerald-100'
                          : 'border-stone-700 bg-stone-950/80 text-stone-300 hover:border-stone-500'
                      }`}
                    >
                      <span>{tr(opt.label)}</span>
                      {selected && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Life / School Stage */}
            <div className="border-2 border-stone-700 bg-stone-900/90 p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-white">
                <GraduationCap className="h-4 w-4 text-sky-400" />
                <span>{tr('4. 【年齡驗證選擇題】您目前的就學或生活階段？ *')}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {LIFE_STAGE_OPTIONS.map((opt) => {
                  const selected = lifeStage === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        setLifeStage(opt.id);
                        setGuestError(null);
                      }}
                      className={`text-left px-3 py-2.5 border-2 text-xs font-bold transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        selected
                          ? 'border-emerald-400 bg-emerald-950/70 text-emerald-100'
                          : 'border-stone-700 bg-stone-950/80 text-stone-300 hover:border-stone-500'
                      }`}
                    >
                      <span>{tr(opt.label)}</span>
                      {selected && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Spending / Pocket Money Source */}
            <div className="border-2 border-stone-700 bg-stone-900/90 p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-white">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span>{tr('5. 【年齡驗證選擇題】平時遊戲或零用花費的主要來源？ *')}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SPENDING_HABIT_OPTIONS.map((opt) => {
                  const selected = spendingHabit === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        setSpendingHabit(opt.id);
                        setGuestError(null);
                      }}
                      className={`text-left px-3 py-2.5 border-2 text-xs font-bold transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        selected
                          ? 'border-emerald-400 bg-emerald-950/70 text-emerald-100'
                          : 'border-stone-700 bg-stone-950/80 text-stone-300 hover:border-stone-500'
                      }`}
                    >
                      <span>{tr(opt.label)}</span>
                      {selected && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  setGuestVerifyStep(false);
                  setGuestError(null);
                }}
                className="sm:w-40 min-h-[46px] flex items-center justify-center gap-1.5 rounded-none border-2 border-black bg-[#4d4d4d] hover:bg-[#5f5f5f] py-2.5 px-4 text-xs font-bold text-stone-200 shadow-[inset_2px_2px_0_#7c7c7c,inset_-2px_-3px_0_#2b2b2b] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{tr('返回帳號登入')}</span>
              </button>

              <button
                id="guest-verify-submit-btn"
                type="submit"
                className="flex-1 min-h-[46px] flex items-center justify-center gap-2 rounded-none border-2 border-black bg-[#3c8527] hover:bg-[#499e30] active:bg-[#2f6b1e] py-2.5 px-4 text-xs sm:text-sm font-black text-white shadow-[inset_2px_2px_0_#6bc349,inset_-2px_-3px_0_#1e4d12] cursor-pointer"
              >
                <UserCheck className="h-4 w-4" />
                <span>{tr('完成年齡驗證並進入訪客模式')}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        ) : (
        <div className="p-5 sm:p-6 space-y-4">
          {!authReady ? (
            <div className="py-10 flex flex-col items-center justify-center gap-3 text-stone-300">
              <div className="h-8 w-8 rounded-none border-4 border-emerald-400 border-t-transparent animate-spin" />
              <p className="text-xs sm:text-sm font-bold tracking-wider">
                {tr('正在向 Firebase 確認驗證狀態...')}
              </p>
            </div>
          ) : (
            <>
              {/* Security & Edition Isolation Info */}
              <div className="grid grid-cols-1 gap-2.5 text-xs">
                <div className="flex items-start gap-3 border-2 border-stone-700 bg-stone-900/90 p-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-sky-950 border border-sky-500/50 text-sky-300">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-bold text-sky-300">{tr('雙版本分開隱藏・帳號專屬通行')}</div>
                    <p className="mt-0.5 text-[11px] text-stone-300 leading-relaxed">
                      {tr('一般成人帳號自動進入原版（隱藏教育版）；教育部帳號自動跳轉教育版（隱藏原版）。僅透過真實帳號驗證可切換。')}
                    </p>
                  </div>
                </div>

                {!isEduPortal && (
                  <div className="flex items-start gap-3 border-2 border-stone-700 bg-stone-900/90 p-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-emerald-950 border border-emerald-500/50 text-emerald-300">
                      <Cloud className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-bold text-emerald-300">{tr('安全雲端世界存檔')}</div>
                      <p className="mt-0.5 text-[11px] text-stone-400 leading-relaxed">
                        {tr('即時同步世界地形修改、種子碼、座標與 36 格背包至個人專屬 Firestore 雲端空間。')}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {errorMessage && (
                <div className="flex items-start gap-2 border-2 border-rose-500/70 bg-rose-950/90 px-3.5 py-2.5 text-xs font-bold text-rose-200">
                  <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Ministry of Education (教育部教育版) OAuth Login Box */}
              {!isOriginalPortal && (
                <div className="border-2 border-sky-500/70 bg-[#10263d]/95 p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-sky-200 font-bold">
                    <span>{tr('🎓 教育版專屬通道（自動跳轉教育版）')}</span>
                    <span className="text-sky-400">@mail.edu.tw / *.edu.tw</span>
                  </div>
                  <input
                    type="email"
                    value={moeHintEmail}
                    onChange={(e) => setMoeHintEmail(e.target.value)}
                    placeholder={tr('選填教育部信箱預填 (例: stu@mail.edu.tw / @go.edu.tw)')}
                    className="w-full min-h-[38px] border border-sky-700/70 bg-slate-950/90 px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
                  />
                  <button
                    id="login-screen-moe-btn"
                    type="button"
                    disabled={isSigningIn}
                    onClick={() => handleGoogleLogin(true)}
                    className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-none border-2 border-black bg-[#17558c] hover:bg-[#1e6aad] active:translate-y-[2px] py-2.5 px-4 font-bold text-xs sm:text-sm text-white shadow-[inset_2px_2px_0_#4ca1eb,inset_-2px_-3px_0_#0d3254,0_4px_0_rgba(0,0,0,0.65)] transition-all cursor-pointer disabled:opacity-60"
                  >
                    <GraduationCap className="h-5 w-5 text-sky-200 shrink-0" />
                    <span>
                      {isSigningIn ? tr('正在驗證教育部帳號...') : tr('🎓 教育部教育版帳號登入 (@mail.edu.tw / *.edu.tw)')}
                    </span>
                  </button>
                </div>
              )}

              {/* Standard / Adult Google OAuth (or Admin Exception in Education Portal) */}
              <button
                id="login-screen-google-btn"
                type="button"
                disabled={isSigningIn}
                onClick={() => handleGoogleLogin(false)}
                className="w-full min-h-[50px] flex items-center justify-center gap-3 rounded-none border-2 border-black bg-white hover:bg-stone-100 active:translate-y-[2px] py-3 px-4 font-bold text-sm text-[#1f1f1f] shadow-[inset_2px_2px_0_#ffffff,inset_-2px_-3px_0_#cbd5e1,0_4px_0_rgba(0,0,0,0.65)] transition-all cursor-pointer disabled:opacity-60"
              >
                {isEduPortal ? (
                  <Crown className="h-5 w-5 text-amber-500 shrink-0" />
                ) : (
                  <svg className="h-5 w-5 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                )}
                <span>
                  {isSigningIn
                    ? tr('正在開啟 Google 安全驗證...')
                    : isEduPortal
                    ? tr('管理員專屬通道登入 ({email})', { email: ADMIN_EMAIL })
                    : tr('使用一般 Google 大人帳號登入 (自動進入原版)')}
                </span>
              </button>

              {/* Secondary Return / Guest Option */}
              {portalMode === 'default' ? (
                <button
                  id="login-screen-guest-btn"
                  type="button"
                  disabled={isSigningIn}
                  onClick={() => {
                    soundManager.playButtonClick();
                    setGuestVerifyStep(true);
                    setGuestError(null);
                    setErrorMessage(null);
                  }}
                  className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-none border-2 border-black bg-[#4d4d4d] hover:bg-[#5f5f5f] active:bg-[#3a3a3a] py-2.5 px-4 text-xs sm:text-sm font-bold text-stone-200 shadow-[inset_2px_2px_0_#7c7c7c,inset_-2px_-3px_0_#2b2b2b,0_3px_0_rgba(0,0,0,0.55)] transition-all cursor-pointer disabled:opacity-50"
                >
                  <UserCheck className="h-4 w-4 text-amber-300" />
                  <span>{tr('先以訪客模式遊玩（須年齡驗證・市集／多人鎖定）')}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-stone-400" />
                </button>
              ) : (
                onCancelPortal && (
                  <button
                    id="login-screen-cancel-portal-btn"
                    type="button"
                    disabled={isSigningIn}
                    onClick={() => {
                      soundManager.playButtonClick();
                      onCancelPortal();
                    }}
                    className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-none border-2 border-black bg-[#4d4d4d] hover:bg-[#5f5f5f] active:bg-[#3a3a3a] py-2.5 px-4 text-xs sm:text-sm font-bold text-stone-200 shadow-[inset_2px_2px_0_#7c7c7c,inset_-2px_-3px_0_#2b2b2b,0_3px_0_rgba(0,0,0,0.55)] transition-all cursor-pointer disabled:opacity-50"
                  >
                    <ArrowLeft className="h-4 w-4 text-stone-300" />
                    <span>{isEduPortal ? tr('取消並返回原版') : tr('取消並留在使用教育版')}</span>
                  </button>
                )
              )}
            </>
          )}
        </div>
        )}

        {/* Footer */}
        <div className="border-t-2 border-black bg-[#121212] px-5 py-3 flex items-center justify-between text-[11px] text-stone-400">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>{tr('支援桌機與平板觸控操作')}</span>
          </span>
          <span>Encrypted Firestore Sync</span>
        </div>
      </div>
    </div>
  );
};

