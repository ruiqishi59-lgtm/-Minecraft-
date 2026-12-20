import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import {
  GraduationCap,
  Lock,
  Pencil,
  Check,
  X,
  Maximize2,
  Minimize2,
  Mail,
  Music,
  VolumeX,
  Disc3,
  ChevronRight
} from 'lucide-react';
import { MUSIC_TRACKS, soundManager } from '../game/audio';
import { FestivalId, getCurrentFestivalInfo } from '../game/festivals';
import { Character3DPreview } from './Character3DPreview';
import { getMoeInstitutionLabel, isVerifiedGoogleUser, isVerifiedMoeEduUser } from '../firebase';
import { GuestAgeProfile } from '../utils/guestVerification';
import {
  PLAYER_NAME_UPDATED_EVENT,
  resolveEffectivePlayerName,
  setCustomPlayerName
} from '../utils/playerName';
import { fitScaleToViewport, useFullscreen } from '../utils/fullscreen';
import { AppLanguage, MusicTrackId } from '../types';
import { getTranslations } from '../i18n';
import { useTr } from '../i18nContext';
import { MarketModIconBox, MARKET_MOD_REEL } from './MarketModShowcaseArt';

interface FestivalMenuTheme {
  playBtn: string;
  playShadow: string;
  secondaryBtn: string;
  secondaryShadow: string;
  fullscreenBtn: string;
  fullscreenActiveBtn: string;
  musicActiveBtn: string;
  mailboxBtn: string;
  marketBtn: string;
  marketBorderAccent: string;
  topAccentText: string;
  trimPrimary: string;
  trimSecondary: string;
}

const FESTIVAL_MENU_THEMES: Record<FestivalId, FestivalMenuTheme> = {
  christmas: {
    playBtn:
      'bg-gradient-to-b from-[#16793b] to-[#115a2c] hover:from-[#1b9148] hover:to-[#156d35] active:bg-[#0e4723] text-white shadow-[inset_2px_3px_0_#f1f5f9,inset_-2px_-4px_0_#7f1d1d,0_4px_0_rgba(0,0,0,0.62)]',
    playShadow: '2px 2px 0 #082d16',
    secondaryBtn:
      'bg-[#2b4054] hover:bg-[#38536d] active:bg-[#1f2f3e] text-[#f8fafc] shadow-[inset_2px_2px_0_#cbd5e1,inset_-2px_-4px_0_#7f1d1d,0_4px_0_rgba(0,0,0,0.58)]',
    secondaryShadow: '2px 2px 0 #131c26',
    fullscreenBtn:
      'bg-[#2b4054] hover:bg-[#38536d] active:bg-[#1f2f3e] shadow-[inset_2px_2px_0_#cbd5e1,inset_-2px_-3px_0_#14202c,0_4px_0_rgba(0,0,0,0.55)]',
    fullscreenActiveBtn:
      'bg-[#16793b] hover:bg-[#1b9148] active:bg-[#115a2c] shadow-[inset_2px_2px_0_#bbf7d0,inset_-2px_-3px_0_#7f1d1d,0_4px_0_rgba(0,0,0,0.55)]',
    musicActiveBtn:
      'bg-[#8f1d24] hover:bg-[#ad242c] active:bg-[#6e141a] shadow-[inset_2px_2px_0_#fecaca,inset_-2px_-4px_0_#450a0a,0_4px_0_rgba(0,0,0,0.58)]',
    mailboxBtn:
      'bg-[#1d4e6b] hover:bg-[#256387] active:bg-[#153a50] shadow-[inset_2px_2px_0_#bae6fd,inset_-2px_-4px_0_#0e2838,0_4px_0_rgba(0,0,0,0.58)]',
    marketBtn:
      'bg-gradient-to-r from-[#881b21] via-[#a35a12] to-[#156936] hover:from-[#a12229] hover:via-[#bf6b16] hover:to-[#1a8042] text-[#fff8dc] shadow-[inset_2px_2px_0_#fde68a,inset_-2px_-4px_0_#4c140e,0_5px_0_rgba(0,0,0,0.62)]',
    marketBorderAccent: 'border-[#fef08a]',
    topAccentText: 'text-emerald-200',
    trimPrimary: '#f8fafc',
    trimSecondary: '#ef4444'
  },
  halloween: {
    playBtn:
      'bg-gradient-to-b from-[#c2410c] to-[#9a3412] hover:from-[#ea580c] hover:to-[#c2410c] active:bg-[#7c2d12] text-[#fff7ed] shadow-[inset_2px_2px_0_#fdba74,inset_-2px_-4px_0_#4c1d95,0_4px_0_rgba(0,0,0,0.65)]',
    playShadow: '2px 2px 0 #3b0764',
    secondaryBtn:
      'bg-[#3b2554] hover:bg-[#4d316e] active:bg-[#2a193d] text-[#f5f3ff] shadow-[inset_2px_2px_0_#a78bfa,inset_-2px_-4px_0_#1e1030,0_4px_0_rgba(0,0,0,0.6)]',
    secondaryShadow: '2px 2px 0 #1b0e2e',
    fullscreenBtn:
      'bg-[#3b2554] hover:bg-[#4d316e] active:bg-[#2a193d] shadow-[inset_2px_2px_0_#a78bfa,inset_-2px_-3px_0_#1e1030,0_4px_0_rgba(0,0,0,0.58)]',
    fullscreenActiveBtn:
      'bg-[#c2410c] hover:bg-[#ea580c] active:bg-[#9a3412] shadow-[inset_2px_2px_0_#fdba74,inset_-2px_-3px_0_#431407,0_4px_0_rgba(0,0,0,0.58)]',
    musicActiveBtn:
      'bg-[#5b21b6] hover:bg-[#6d28d9] active:bg-[#4c1d95] shadow-[inset_2px_2px_0_#ddd6fe,inset_-2px_-4px_0_#2e1065,0_4px_0_rgba(0,0,0,0.58)]',
    mailboxBtn:
      'bg-[#433066] hover:bg-[#543d80] active:bg-[#31224d] shadow-[inset_2px_2px_0_#c4b5fd,inset_-2px_-4px_0_#1f1533,0_4px_0_rgba(0,0,0,0.58)]',
    marketBtn:
      'bg-gradient-to-r from-[#5b21b6] via-[#9a3412] to-[#b45309] hover:from-[#6d28d9] hover:via-[#c2410c] hover:to-[#d97706] text-[#fef3c7] shadow-[inset_2px_2px_0_#fdba74,inset_-2px_-4px_0_#2e1065,0_5px_0_rgba(0,0,0,0.65)]',
    marketBorderAccent: 'border-[#fb923c]',
    topAccentText: 'text-orange-300',
    trimPrimary: '#fb923c',
    trimSecondary: '#a855f7'
  },
  lunar_new_year: {
    playBtn:
      'bg-gradient-to-b from-[#b91c1c] to-[#991b1b] hover:from-[#dc2626] hover:to-[#b91c1c] active:bg-[#7f1d1d] text-[#fef9c3] shadow-[inset_2px_2px_0_#fde047,inset_-2px_-4px_0_#5c0b0b,0_4px_0_rgba(0,0,0,0.65)]',
    playShadow: '2px 2px 0 #450a0a',
    secondaryBtn:
      'bg-[#5c2323] hover:bg-[#752e2e] active:bg-[#421717] text-[#fef2f2] shadow-[inset_2px_2px_0_#fca5a5,inset_-2px_-4px_0_#2e0d0d,0_4px_0_rgba(0,0,0,0.6)]',
    secondaryShadow: '2px 2px 0 #260909',
    fullscreenBtn:
      'bg-[#5c2323] hover:bg-[#752e2e] active:bg-[#421717] shadow-[inset_2px_2px_0_#fca5a5,inset_-2px_-3px_0_#2e0d0d,0_4px_0_rgba(0,0,0,0.58)]',
    fullscreenActiveBtn:
      'bg-[#b91c1c] hover:bg-[#dc2626] active:bg-[#991b1b] shadow-[inset_2px_2px_0_#fde047,inset_-2px_-3px_0_#5c0b0b,0_4px_0_rgba(0,0,0,0.58)]',
    musicActiveBtn:
      'bg-[#92400e] hover:bg-[#b45309] active:bg-[#78350f] shadow-[inset_2px_2px_0_#fde68a,inset_-2px_-4px_0_#451a03,0_4px_0_rgba(0,0,0,0.58)]',
    mailboxBtn:
      'bg-[#7f1d1d] hover:bg-[#991b1b] active:bg-[#5c1212] shadow-[inset_2px_2px_0_#fcd34d,inset_-2px_-4px_0_#3f0b0b,0_4px_0_rgba(0,0,0,0.58)]',
    marketBtn:
      'bg-gradient-to-r from-[#991b1b] via-[#b45309] to-[#b91c1c] hover:from-[#b91c1c] hover:via-[#d97706] hover:to-[#dc2626] text-[#fef08a] shadow-[inset_2px_2px_0_#fde047,inset_-2px_-4px_0_#450a0a,0_5px_0_rgba(0,0,0,0.65)]',
    marketBorderAccent: 'border-[#fde047]',
    topAccentText: 'text-amber-300',
    trimPrimary: '#fde047',
    trimSecondary: '#ef4444'
  },
  new_year: {
    playBtn:
      'bg-gradient-to-b from-[#3730a3] to-[#312e81] hover:from-[#4338ca] hover:to-[#3730a3] active:bg-[#1e1b4b] text-[#fef9c3] shadow-[inset_2px_2px_0_#fde047,inset_-2px_-4px_0_#1e1b4b,0_4px_0_rgba(0,0,0,0.65)]',
    playShadow: '2px 2px 0 #1e1b4b',
    secondaryBtn:
      'bg-[#333c5c] hover:bg-[#424d75] active:bg-[#242b42] text-white shadow-[inset_2px_2px_0_#a5b4fc,inset_-2px_-4px_0_#181c2e,0_4px_0_rgba(0,0,0,0.58)]',
    secondaryShadow: '2px 2px 0 #141829',
    fullscreenBtn:
      'bg-[#333c5c] hover:bg-[#424d75] active:bg-[#242b42] shadow-[inset_2px_2px_0_#a5b4fc,inset_-2px_-3px_0_#181c2e,0_4px_0_rgba(0,0,0,0.58)]',
    fullscreenActiveBtn:
      'bg-[#3730a3] hover:bg-[#4338ca] active:bg-[#312e81] shadow-[inset_2px_2px_0_#fde047,inset_-2px_-3px_0_#1e1b4b,0_4px_0_rgba(0,0,0,0.58)]',
    musicActiveBtn:
      'bg-[#4f46e5] hover:bg-[#6366f1] active:bg-[#3730a3] shadow-[inset_2px_2px_0_#fde68a,inset_-2px_-4px_0_#1e1b4b,0_4px_0_rgba(0,0,0,0.58)]',
    mailboxBtn:
      'bg-[#2b4c7e] hover:bg-[#3761a1] active:bg-[#1e3559] shadow-[inset_2px_2px_0_#93c5fd,inset_-2px_-4px_0_#15243d,0_4px_0_rgba(0,0,0,0.58)]',
    marketBtn:
      'bg-gradient-to-r from-[#3730a3] via-[#a16207] to-[#854d0e] hover:from-[#4338ca] hover:via-[#ca8a04] hover:to-[#a16207] text-[#fef9c3] shadow-[inset_2px_2px_0_#fef08a,inset_-2px_-4px_0_#1e1b4b,0_5px_0_rgba(0,0,0,0.65)]',
    marketBorderAccent: 'border-[#fde047]',
    topAccentText: 'text-amber-200',
    trimPrimary: '#fde047',
    trimSecondary: '#818cf8'
  },
  lantern_valentine: {
    playBtn:
      'bg-gradient-to-b from-[#be185d] to-[#9d174d] hover:from-[#db2777] hover:to-[#be185d] active:bg-[#831843] text-white shadow-[inset_2px_2px_0_#fbcfe8,inset_-2px_-4px_0_#500724,0_4px_0_rgba(0,0,0,0.6)]',
    playShadow: '2px 2px 0 #500724',
    secondaryBtn:
      'bg-[#592b42] hover:bg-[#703753] active:bg-[#401d2f] text-rose-50 shadow-[inset_2px_2px_0_#f9a8d4,inset_-2px_-4px_0_#2b111e,0_4px_0_rgba(0,0,0,0.58)]',
    secondaryShadow: '2px 2px 0 #260f1c',
    fullscreenBtn:
      'bg-[#592b42] hover:bg-[#703753] active:bg-[#401d2f] shadow-[inset_2px_2px_0_#f9a8d4,inset_-2px_-3px_0_#2b111e,0_4px_0_rgba(0,0,0,0.58)]',
    fullscreenActiveBtn:
      'bg-[#be185d] hover:bg-[#db2777] active:bg-[#9d174d] shadow-[inset_2px_2px_0_#fbcfe8,inset_-2px_-3px_0_#500724,0_4px_0_rgba(0,0,0,0.58)]',
    musicActiveBtn:
      'bg-[#9f1239] hover:bg-[#be123c] active:bg-[#881337] shadow-[inset_2px_2px_0_#fda4af,inset_-2px_-4px_0_#4c0519,0_4px_0_rgba(0,0,0,0.58)]',
    mailboxBtn:
      'bg-[#6b3460] hover:bg-[#854277] active:bg-[#4d2445] shadow-[inset_2px_2px_0_#f0abfc,inset_-2px_-4px_0_#2e1429,0_4px_0_rgba(0,0,0,0.58)]',
    marketBtn:
      'bg-gradient-to-r from-[#9d174d] via-[#b45309] to-[#be123c] hover:from-[#be185d] hover:via-[#d97706] hover:to-[#e11d48] text-[#fff1f2] shadow-[inset_2px_2px_0_#fbcfe8,inset_-2px_-4px_0_#4c0519,0_5px_0_rgba(0,0,0,0.62)]',
    marketBorderAccent: 'border-[#f9a8d4]',
    topAccentText: 'text-pink-200',
    trimPrimary: '#fbcfe8',
    trimSecondary: '#f43f5e'
  },
  spring_sakura: {
    playBtn:
      'bg-gradient-to-b from-[#2f7d44] to-[#236334] hover:from-[#3b9654] hover:to-[#2b783f] active:bg-[#1a4a27] text-white shadow-[inset_2px_2px_0_#fbcfe8,inset_-2px_-4px_0_#13381d,0_4px_0_rgba(0,0,0,0.58)]',
    playShadow: '2px 2px 0 #13381d',
    secondaryBtn:
      'bg-[#5c3d4f] hover:bg-[#734d63] active:bg-[#452c3b] text-pink-50 shadow-[inset_2px_2px_0_#f9a8d4,inset_-2px_-4px_0_#2e1b26,0_4px_0_rgba(0,0,0,0.55)]',
    secondaryShadow: '2px 2px 0 #261620',
    fullscreenBtn:
      'bg-[#5c3d4f] hover:bg-[#734d63] active:bg-[#452c3b] shadow-[inset_2px_2px_0_#f9a8d4,inset_-2px_-3px_0_#2e1b26,0_4px_0_rgba(0,0,0,0.55)]',
    fullscreenActiveBtn:
      'bg-[#2f7d44] hover:bg-[#3b9654] active:bg-[#236334] shadow-[inset_2px_2px_0_#bbf7d0,inset_-2px_-3px_0_#13381d,0_4px_0_rgba(0,0,0,0.55)]',
    musicActiveBtn:
      'bg-[#9d3a68] hover:bg-[#b8467b] active:bg-[#7a2a4f] shadow-[inset_2px_2px_0_#fbcfe8,inset_-2px_-4px_0_#4a172f,0_4px_0_rgba(0,0,0,0.55)]',
    mailboxBtn:
      'bg-[#475f78] hover:bg-[#587594] active:bg-[#354759] shadow-[inset_2px_2px_0_#bae6fd,inset_-2px_-4px_0_#212d3a,0_4px_0_rgba(0,0,0,0.55)]',
    marketBtn:
      'bg-gradient-to-r from-[#8f4c16] via-[#a3592c] to-[#9d3a68] hover:from-[#a85b1b] hover:via-[#bf6b37] hover:to-[#b8467b] text-[#fff7ed] shadow-[inset_2px_2px_0_#fbcfe8,inset_-2px_-4px_0_#4a172f,0_5px_0_rgba(0,0,0,0.58)]',
    marketBorderAccent: 'border-[#f9a8d4]',
    topAccentText: 'text-pink-200',
    trimPrimary: '#fbcfe8',
    trimSecondary: '#4ade80'
  },
  dragon_boat: {
    playBtn:
      'bg-gradient-to-b from-[#047857] to-[#065f46] hover:from-[#059669] hover:to-[#047857] active:bg-[#064e3b] text-white shadow-[inset_2px_2px_0_#6ee7b7,inset_-2px_-4px_0_#022c22,0_4px_0_rgba(0,0,0,0.6)]',
    playShadow: '2px 2px 0 #022c22',
    secondaryBtn:
      'bg-[#2b4d49] hover:bg-[#37635e] active:bg-[#1f3835] text-emerald-50 shadow-[inset_2px_2px_0_#99f6e4,inset_-2px_-4px_0_#132422,0_4px_0_rgba(0,0,0,0.58)]',
    secondaryShadow: '2px 2px 0 #11211f',
    fullscreenBtn:
      'bg-[#2b4d49] hover:bg-[#37635e] active:bg-[#1f3835] shadow-[inset_2px_2px_0_#99f6e4,inset_-2px_-3px_0_#132422,0_4px_0_rgba(0,0,0,0.58)]',
    fullscreenActiveBtn:
      'bg-[#047857] hover:bg-[#059669] active:bg-[#065f46] shadow-[inset_2px_2px_0_#6ee7b7,inset_-2px_-3px_0_#022c22,0_4px_0_rgba(0,0,0,0.58)]',
    musicActiveBtn:
      'bg-[#0e7490] hover:bg-[#0891b2] active:bg-[#155e75] shadow-[inset_2px_2px_0_#a5f3fc,inset_-2px_-4px_0_#083344,0_4px_0_rgba(0,0,0,0.58)]',
    mailboxBtn:
      'bg-[#1d5b79] hover:bg-[#247094] active:bg-[#144056] shadow-[inset_2px_2px_0_#7dd3fc,inset_-2px_-4px_0_#0c2836,0_4px_0_rgba(0,0,0,0.58)]',
    marketBtn:
      'bg-gradient-to-r from-[#065f46] via-[#a16207] to-[#92400e] hover:from-[#047857] hover:via-[#ca8a04] hover:to-[#b45309] text-[#fef9c3] shadow-[inset_2px_2px_0_#fde047,inset_-2px_-4px_0_#022c22,0_5px_0_rgba(0,0,0,0.62)]',
    marketBorderAccent: 'border-[#6ee7b7]',
    topAccentText: 'text-emerald-200',
    trimPrimary: '#34d399',
    trimSecondary: '#facc15'
  },
  qixi: {
    playBtn:
      'bg-gradient-to-b from-[#4338ca] to-[#3730a3] hover:from-[#4f46e5] hover:to-[#4338ca] active:bg-[#312e81] text-white shadow-[inset_2px_2px_0_#c7d2fe,inset_-2px_-4px_0_#1e1b4b,0_4px_0_rgba(0,0,0,0.62)]',
    playShadow: '2px 2px 0 #1e1b4b',
    secondaryBtn:
      'bg-[#393661] hover:bg-[#49457d] active:bg-[#282545] text-indigo-50 shadow-[inset_2px_2px_0_#a5b4fc,inset_-2px_-4px_0_#1a182e,0_4px_0_rgba(0,0,0,0.58)]',
    secondaryShadow: '2px 2px 0 #161426',
    fullscreenBtn:
      'bg-[#393661] hover:bg-[#49457d] active:bg-[#282545] shadow-[inset_2px_2px_0_#a5b4fc,inset_-2px_-3px_0_#1a182e,0_4px_0_rgba(0,0,0,0.58)]',
    fullscreenActiveBtn:
      'bg-[#4338ca] hover:bg-[#4f46e5] active:bg-[#3730a3] shadow-[inset_2px_2px_0_#c7d2fe,inset_-2px_-3px_0_#1e1b4b,0_4px_0_rgba(0,0,0,0.58)]',
    musicActiveBtn:
      'bg-[#6d28d9] hover:bg-[#7c3aed] active:bg-[#5b21b6] shadow-[inset_2px_2px_0_#ddd6fe,inset_-2px_-4px_0_#2e1065,0_4px_0_rgba(0,0,0,0.58)]',
    mailboxBtn:
      'bg-[#2b4d82] hover:bg-[#3762a3] active:bg-[#1e365c] shadow-[inset_2px_2px_0_#93c5fd,inset_-2px_-4px_0_#13233d,0_4px_0_rgba(0,0,0,0.58)]',
    marketBtn:
      'bg-gradient-to-r from-[#3730a3] via-[#6d28d9] to-[#a16207] hover:from-[#4338ca] hover:via-[#7c3aed] hover:to-[#ca8a04] text-[#fef9c3] shadow-[inset_2px_2px_0_#ddd6fe,inset_-2px_-4px_0_#1e1b4b,0_5px_0_rgba(0,0,0,0.62)]',
    marketBorderAccent: 'border-[#c4b5fd]',
    topAccentText: 'text-violet-200',
    trimPrimary: '#c4b5fd',
    trimSecondary: '#fde047'
  },
  mid_autumn: {
    playBtn:
      'bg-gradient-to-b from-[#b45309] to-[#92400e] hover:from-[#d97706] hover:to-[#b45309] active:bg-[#78350f] text-[#fefce8] shadow-[inset_2px_2px_0_#fde047,inset_-2px_-4px_0_#1e1b4b,0_4px_0_rgba(0,0,0,0.62)]',
    playShadow: '2px 2px 0 #451a03',
    secondaryBtn:
      'bg-[#333c57] hover:bg-[#414c6e] active:bg-[#242b40] text-amber-50 shadow-[inset_2px_2px_0_#fde68a,inset_-2px_-4px_0_#171c2b,0_4px_0_rgba(0,0,0,0.58)]',
    secondaryShadow: '2px 2px 0 #141826',
    fullscreenBtn:
      'bg-[#333c57] hover:bg-[#414c6e] active:bg-[#242b40] shadow-[inset_2px_2px_0_#fde68a,inset_-2px_-3px_0_#171c2b,0_4px_0_rgba(0,0,0,0.58)]',
    fullscreenActiveBtn:
      'bg-[#b45309] hover:bg-[#d97706] active:bg-[#92400e] shadow-[inset_2px_2px_0_#fde047,inset_-2px_-3px_0_#451a03,0_4px_0_rgba(0,0,0,0.58)]',
    musicActiveBtn:
      'bg-[#374a7a] hover:bg-[#465e99] active:bg-[#283659] shadow-[inset_2px_2px_0_#fde68a,inset_-2px_-4px_0_#172036,0_4px_0_rgba(0,0,0,0.58)]',
    mailboxBtn:
      'bg-[#2b4d7e] hover:bg-[#37629e] active:bg-[#1e3659] shadow-[inset_2px_2px_0_#bae6fd,inset_-2px_-4px_0_#122138,0_4px_0_rgba(0,0,0,0.58)]',
    marketBtn:
      'bg-gradient-to-r from-[#312e81] via-[#92400e] to-[#b45309] hover:from-[#3730a3] hover:via-[#b45309] hover:to-[#d97706] text-[#fef9c3] shadow-[inset_2px_2px_0_#fde047,inset_-2px_-4px_0_#1e1b4b,0_5px_0_rgba(0,0,0,0.62)]',
    marketBorderAccent: 'border-[#fde047]',
    topAccentText: 'text-amber-200',
    trimPrimary: '#fde047',
    trimSecondary: '#818cf8'
  },
  thanksgiving: {
    playBtn:
      'bg-gradient-to-b from-[#b45309] to-[#92400e] hover:from-[#d97706] hover:to-[#b45309] active:bg-[#78350f] text-[#fffbeb] shadow-[inset_2px_2px_0_#fcd34d,inset_-2px_-4px_0_#451a03,0_4px_0_rgba(0,0,0,0.62)]',
    playShadow: '2px 2px 0 #451a03',
    secondaryBtn:
      'bg-[#593a27] hover:bg-[#704a32] active:bg-[#40291b] text-amber-50 shadow-[inset_2px_2px_0_#fdba74,inset_-2px_-4px_0_#2b1a10,0_4px_0_rgba(0,0,0,0.58)]',
    secondaryShadow: '2px 2px 0 #26160c',
    fullscreenBtn:
      'bg-[#593a27] hover:bg-[#704a32] active:bg-[#40291b] shadow-[inset_2px_2px_0_#fdba74,inset_-2px_-3px_0_#2b1a10,0_4px_0_rgba(0,0,0,0.58)]',
    fullscreenActiveBtn:
      'bg-[#b45309] hover:bg-[#d97706] active:bg-[#92400e] shadow-[inset_2px_2px_0_#fcd34d,inset_-2px_-3px_0_#451a03,0_4px_0_rgba(0,0,0,0.58)]',
    musicActiveBtn:
      'bg-[#9a3412] hover:bg-[#c2410c] active:bg-[#7c2d12] shadow-[inset_2px_2px_0_#fdba74,inset_-2px_-4px_0_#431407,0_4px_0_rgba(0,0,0,0.58)]',
    mailboxBtn:
      'bg-[#6b4423] hover:bg-[#85552d] active:bg-[#4d3018] shadow-[inset_2px_2px_0_#fde68a,inset_-2px_-4px_0_#301d0e,0_4px_0_rgba(0,0,0,0.58)]',
    marketBtn:
      'bg-gradient-to-r from-[#7c2d12] via-[#b45309] to-[#a16207] hover:from-[#9a3412] hover:via-[#d97706] hover:to-[#ca8a04] text-[#fef3c7] shadow-[inset_2px_2px_0_#fcd34d,inset_-2px_-4px_0_#451a03,0_5px_0_rgba(0,0,0,0.62)]',
    marketBorderAccent: 'border-[#fbbf24]',
    topAccentText: 'text-amber-300',
    trimPrimary: '#fbbf24',
    trimSecondary: '#ea580c'
  }
};

const FestivalButtonPixelTrim: React.FC<{ theme: FestivalMenuTheme }> = ({ theme }) => (
  <span aria-hidden="true" className="pointer-events-none">
    <span
      className="absolute top-0 left-0 h-1.5 w-3 opacity-90"
      style={{ backgroundColor: theme.trimPrimary }}
    />
    <span
      className="absolute top-0 right-0 h-1.5 w-3 opacity-90"
      style={{ backgroundColor: theme.trimPrimary }}
    />
    <span
      className="absolute top-1.5 left-1.5 h-1.5 w-1.5"
      style={{ backgroundColor: theme.trimSecondary }}
    />
    <span
      className="absolute top-1.5 right-1.5 h-1.5 w-1.5"
      style={{ backgroundColor: theme.trimSecondary }}
    />
  </span>
);

interface MainMenuProps {
  onOpenWorldSelect: () => void;
  onOpenSettings: () => void;
  onOpenSkins: () => void;
  onOpenMarket: () => void;
  onOpenMailbox?: () => void;
  onOpenEducation?: () => void;
  educationMode?: boolean;
  authUser?: User | null;
  guestAgeProfile?: GuestAgeProfile | null;
  mailboxUnreadCount?: number;
  skinId?: string;
  hideCharacterPreview?: boolean;
  language?: AppLanguage;
  musicEnabled?: boolean;
  musicVolume?: number;
  musicTrack?: MusicTrackId;
  onUpdateMusicSettings?: (patch: {
    musicEnabled?: boolean;
    musicVolume?: number;
    musicTrack?: MusicTrackId;
  }) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onOpenWorldSelect,
  onOpenSettings,
  onOpenSkins,
  onOpenMarket,
  onOpenMailbox,
  onOpenEducation,
  educationMode = false,
  authUser,
  guestAgeProfile = null,
  mailboxUnreadCount = 0,
  skinId = 'steve',
  hideCharacterPreview = false,
  language = 'zh-TW',
  musicEnabled = true,
  musicVolume = 60,
  musicTrack = 'sakura_garden',
  onUpdateMusicSettings
}) => {
  const [splashIndex, setSplashIndex] = useState(0);
  const [modReelIndex, setModReelIndex] = useState(0);
  const [animPhase, setAnimPhase] = useState(false);
  const [isMusicModalOpen, setIsMusicModalOpen] = useState(false);
  const [playerName, setPlayerName] = useState<string>(() => resolveEffectivePlayerName(authUser));
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState<string>('');
  const t = getTranslations(language);
  const { tr } = useTr();
  const {
    isFullscreen,
    isInFullscreen,
    uiScale,
    viewport,
    toggle: toggleFullscreen,
    errorNoticeKey: fullscreenErrorKey,
    clearErrorNotice: clearFullscreenError
  } = useFullscreen();

  useEffect(() => {
    setPlayerName(resolveEffectivePlayerName(authUser));
  }, [authUser]);

  useEffect(() => {
    const syncName = () => {
      setPlayerName(resolveEffectivePlayerName(authUser));
    };
    window.addEventListener(PLAYER_NAME_UPDATED_EVENT, syncName);
    window.addEventListener('google_user_updated', syncName);
    return () => {
      window.removeEventListener(PLAYER_NAME_UPDATED_EVENT, syncName);
      window.removeEventListener('google_user_updated', syncName);
    };
  }, [authUser]);

  const handleStartEditName = () => {
    soundManager.playButtonClick();
    setNameDraft(playerName);
    setIsEditingName(true);
  };

  const handleSaveName = () => {
    soundManager.playButtonClick();
    setCustomPlayerName(nameDraft);
    setPlayerName(resolveEffectivePlayerName(authUser));
    setIsEditingName(false);
  };

  const handleCancelEditName = () => {
    soundManager.playButtonClick();
    setIsEditingName(false);
  };

  useEffect(() => {
    const pool = educationMode ? t.mainMenu.eduSplashTexts : t.mainMenu.splashTexts;
    setSplashIndex(Math.floor(Math.random() * pool.length));
  }, [educationMode, t.mainMenu.eduSplashTexts.length, t.mainMenu.splashTexts.length]);

  useEffect(() => {
    if (educationMode) return;
    const motionTimer = window.setInterval(() => {
      setAnimPhase((prev) => !prev);
    }, 850);
    const reelTimer = window.setInterval(() => {
      setModReelIndex((prev) => (prev + 1) % MARKET_MOD_REEL.length);
    }, 2400);
    return () => {
      window.clearInterval(motionTimer);
      window.clearInterval(reelTimer);
    };
  }, [educationMode]);

  useEffect(() => {
    if (!isMusicModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        soundManager.playButtonClick();
        setIsMusicModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMusicModalOpen]);

  const handlePress = (cb?: () => void) => {
    if (!cb) return;
    soundManager.playButtonClick();
    cb();
  };

  const isSignedIn = isVerifiedGoogleUser(authUser);
  const isGuestMode = !isSignedIn;
  const isMoeVerified = isVerifiedMoeEduUser(authUser);
  const activeSplashPool = educationMode ? t.mainMenu.eduSplashTexts : t.mainMenu.splashTexts;
  const activeSplash = activeSplashPool[splashIndex % activeSplashPool.length];
  const currentModSlide = MARKET_MOD_REEL[modReelIndex];

  const festivalInfo = React.useMemo(() => getCurrentFestivalInfo(), []);
  const activeFestival = !educationMode && festivalInfo.isExactWindow ? festivalInfo.activeFestival : null;
  const festivalTheme = activeFestival ? FESTIVAL_MENU_THEMES[activeFestival.id] : null;

  const isWideLayout = viewport.width >= 768;
  const topBarScale = fitScaleToViewport(
    Math.min(uiScale, 1.3),
    viewport.width,
    viewport.height,
    960,
    90,
    32,
    0
  );
  const centerScale = isWideLayout
    ? fitScaleToViewport(uiScale, viewport.width, viewport.height, 980, 500, 40, 80)
    : Math.min(1.16, Math.max(0.85, uiScale));

  return (
    <div
      id="rickie-main-menu"
      className="fixed inset-0 z-40 flex flex-col justify-between p-4 sm:p-6 pt-safe pb-safe bg-gradient-to-b from-black/35 via-black/10 to-black/45 select-none font-mono text-white overflow-y-auto"
    >
      {/* Top Bar: Classic Block Edition Header + Quick Holiday Note */}
      <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs text-stone-200 drop-shadow-[2px_2px_0_rgba(0,0,0,0.9)] px-1 sm:px-2">
        <div
          className="flex items-center gap-2 flex-wrap"
          style={
            topBarScale !== 1
              ? { transform: `scale(${topBarScale})`, transformOrigin: 'top left' }
              : undefined
          }
        >
          <span className="font-bold tracking-wider text-stone-100">
            {educationMode ? t.mainMenu.topTitleEdu : t.mainMenu.topTitleOriginal}
          </span>
          {activeFestival && festivalTheme && (
            <>
              <span aria-hidden="true" className="text-stone-400">·</span>
              <span className={`font-black tracking-wide ${festivalTheme.topAccentText}`}>
                {activeFestival.emoji} {tr(activeFestival.name)}
              </span>
            </>
          )}
          {educationMode && (
            <span className="inline-flex items-center gap-1 border border-sky-400 bg-sky-900/90 px-2 py-0.5 text-[11px] font-black text-sky-100 shadow">
              <GraduationCap className="h-3.5 w-3.5 text-sky-300" />
              <span>{isMoeVerified ? `● ${getMoeInstitutionLabel(authUser?.email)}` : t.mainMenu.eduBadge}</span>
            </span>
          )}
          {isGuestMode && (
            <span className="inline-flex items-center gap-1 border border-amber-400/70 bg-amber-950/90 px-2 py-0.5 text-[11px] font-black text-amber-200 shadow">
              <Lock className="h-3 w-3 text-amber-300" />
              <span>
                {t.mainMenu.guestMode}
                {guestAgeProfile ? ` (${guestAgeProfile.computedAge}${t.mainMenu.ageSuffix})` : ''}
                {` · ${t.mainMenu.guestLockedSuffix}`}
              </span>
            </span>
          )}
        </div>
      </div>

      {fullscreenErrorKey && (
        <div className="mx-auto mt-2 flex w-full max-w-2xl items-center justify-between gap-2 border-2 border-amber-400 bg-[#1e1f24]/95 px-3 py-2 text-xs font-bold text-amber-100 shadow-lg">
          <span>{tr(fullscreenErrorKey)}</span>
          <button
            type="button"
            onClick={clearFullscreenError}
            className="px-2 py-0.5 border border-white/25 bg-black/40 hover:bg-black/60 text-white cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Content: Left = Fullscreen (above) + Mailbox (aligned with Skins), Center = Logo + Buttons, Right = 3D Character */}
      <div
        className="my-auto mx-auto w-full max-w-6xl grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center md:items-end justify-items-center gap-6 md:gap-8 px-2 sm:px-6 py-4"
        style={
          isWideLayout && centerScale !== 1
            ? { transform: `scale(${centerScale})`, transformOrigin: 'center' }
            : undefined
        }
      >
        {/* Left Column: Fullscreen (above) + Mailbox aligned horizontally & equal height with Skins button */}
        <div className="order-2 md:order-1 md:justify-self-start md:self-end md:pb-2 flex flex-col items-stretch gap-3 w-full max-w-[350px] md:w-auto md:min-w-[176px] shrink-0">
          {!isInFullscreen && (
            <button
              type="button"
              id="main-menu-btn-fullscreen"
              onClick={() => handlePress(() => void toggleFullscreen())}
              title={tr('全螢幕軟體模式（隱藏上方分頁與下方工作列）[F11]')}
              className={`relative overflow-hidden flex min-h-[48px] items-center justify-center gap-2 rounded-none border-2 border-black px-4 py-2.5 text-xs sm:text-sm font-bold text-white active:translate-y-[2px] transition-all cursor-pointer whitespace-nowrap ${
                isFullscreen
                  ? festivalTheme?.fullscreenActiveBtn ||
                    'bg-[#2f6f3e] hover:bg-[#3b8a4e] active:bg-[#245630] shadow-[inset_2px_2px_0_#6bd986,inset_-2px_-3px_0_#194223,0_4px_0_rgba(0,0,0,0.55)]'
                  : festivalTheme?.fullscreenBtn ||
                    'bg-[#4f5259] hover:bg-[#61656d] active:bg-[#3c3f45] shadow-[inset_2px_2px_0_#8d929c,inset_-2px_-3px_0_#2b2d31,0_4px_0_rgba(0,0,0,0.55)]'
              }`}
              style={{ textShadow: '2px 2px 0 #1c1d20' }}
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4 text-emerald-200 shrink-0" />
              ) : (
                <Maximize2 className="h-4 w-4 text-amber-200 shrink-0" />
              )}
              <span>{isFullscreen ? tr('退出全螢幕') : tr('全螢幕軟體')}</span>
            </button>
          )}
          <button
            type="button"
            id="main-menu-btn-music"
            onClick={() =>
              handlePress(() => {
                void soundManager.unlockAudio();
                setIsMusicModalOpen(true);
              })
            }
            className={`relative overflow-hidden flex min-h-[50px] items-center justify-between gap-2.5 rounded-none border-2 border-black px-4 py-2.5 text-sm sm:text-base font-bold tracking-wider text-white active:translate-y-[2px] transition-all cursor-pointer whitespace-nowrap ${
              musicEnabled && musicVolume > 0
                ? festivalTheme?.musicActiveBtn ||
                  'bg-[#2f5d6e] hover:bg-[#3a7287] active:bg-[#234754] shadow-[inset_2px_2px_0_#63b0cc,inset_-2px_-4px_0_#193540,0_4px_0_rgba(0,0,0,0.55)]'
                : festivalTheme?.secondaryBtn ||
                  'bg-[#46484e] hover:bg-[#575960] active:bg-[#35373b] shadow-[inset_2px_2px_0_#7c7f87,inset_-2px_-4px_0_#242529,0_4px_0_rgba(0,0,0,0.55)]'
            }`}
            style={{ textShadow: '2px 2px 0 #16242b' }}
          >
            <span className="flex items-center gap-2">
              {musicEnabled && musicVolume > 0 ? (
                <Music className="h-4 w-4 text-sky-200 shrink-0" />
              ) : (
                <VolumeX className="h-4 w-4 text-stone-300 shrink-0" />
              )}
              <span>{tr('背景音樂')}</span>
            </span>
            <span
              className={`text-xs font-black shrink-0 ${
                musicEnabled && musicVolume > 0 ? 'text-emerald-200' : 'text-stone-300'
              }`}
            >
              {musicEnabled && musicVolume > 0 ? tr('開') : tr('關')}
            </span>
          </button>

          {onOpenMailbox && (
            <button
              type="button"
              id="main-menu-btn-mailbox"
              onClick={() => handlePress(onOpenMailbox)}
              className={`relative overflow-hidden flex min-h-[52px] items-center justify-center gap-2 rounded-none border-2 border-black px-4 py-3 text-sm sm:text-base font-bold tracking-wider text-white active:translate-y-[2px] transition-all cursor-pointer whitespace-nowrap ${
                festivalTheme?.mailboxBtn ||
                'bg-[#3b6998] hover:bg-[#497db2] active:bg-[#2d5175] shadow-[inset_2px_2px_0_#6ca3db,inset_-2px_-4px_0_#1e3a57,0_4px_0_rgba(0,0,0,0.55)]'
              }`}
              style={{ textShadow: '2px 2px 0 #162a40' }}
            >
              <Mail className="h-4 w-4 text-sky-100 shrink-0" />
              <span>{t.mainMenu.mailboxBtn}</span>
              {mailboxUnreadCount > 0 && (
                <span className="bg-rose-600 border border-black px-2 py-0.5 text-xs font-black text-white tabular-nums">
                  {mailboxUnreadCount}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Center Column: Iconic Stone-Block Logo + Splash + Classic Blocky Buttons */}
        <div
          className="order-1 md:order-2 flex flex-col items-center w-full max-w-[390px] shrink-0 md:pb-2"
          style={
            !isWideLayout && centerScale !== 1
              ? { transform: `scale(${centerScale})`, transformOrigin: 'top center' }
              : undefined
          }
        >
          {/* Classic Stone-Block Extruded Logo */}
          <div className="relative flex flex-col items-center w-full mb-7 sm:mb-9">
            <div className="relative inline-flex flex-col items-center">
              <div
                className="text-3xl sm:text-4xl lg:text-[42px] font-black tracking-wider text-[#e6e6e6] whitespace-nowrap leading-none px-4 py-3 bg-[#4a4a4a]/90 border-t-4 border-l-4 border-[#8e8e8e] border-b-8 border-r-4 border-b-[#1a1a1a] border-r-[#1a1a1a] shadow-[0_10px_0_rgba(0,0,0,0.65)]"
                style={{
                  textShadow:
                    '0 4px 0 #555555, 0 7px 0 #1f1f1f, 3px 3px 0 #1f1f1f'
                }}
              >
                {t.mainMenu.logoTitle}
              </div>
              <div
                className={`-mt-1.5 border-2 border-black px-3 py-0.5 text-[11px] sm:text-xs font-black tracking-[0.22em] shadow-[0_3px_0_rgba(0,0,0,0.8)] ${
                  educationMode
                    ? 'bg-[#17558c] text-[#e0f2fe]'
                    : 'bg-[#2d2d2d] text-[#d0d0d0]'
                }`}
              >
                {educationMode ? t.mainMenu.subtitleEdu : t.mainMenu.subtitleOriginal}
              </div>

              <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-6 sm:-right-4 z-10 rotate-[-10deg]">
                <span
                  className="inline-block whitespace-nowrap text-xs sm:text-sm font-black text-[#ffff00] tracking-wide"
                  style={{
                    textShadow: '2px 2px 0 #3f3f00'
                  }}
                >
                  {activeSplash}
                </span>
              </div>
            </div>
          </div>

          {/* Classic Blocky Menu Stack */}
          <div className="flex flex-col gap-3 w-full max-w-[360px]">
            <button
              type="button"
              id="main-menu-btn-play"
              onClick={() => handlePress(onOpenWorldSelect)}
              className={`relative overflow-hidden w-full min-h-[54px] py-3.5 px-6 rounded-none font-bold text-base sm:text-lg tracking-widest border-2 border-black active:translate-y-[2px] transition-all cursor-pointer whitespace-nowrap ${
                festivalTheme
                  ? festivalTheme.playBtn
                  : 'bg-[#3c8527] hover:bg-[#499e30] active:bg-[#2f6b1e] text-white shadow-[inset_2px_2px_0_#6bc349,inset_-2px_-4px_0_#1e4d12,0_4px_0_rgba(0,0,0,0.55)] active:shadow-[inset_2px_2px_0_#2b5d1c,inset_-2px_-2px_0_#6bc349]'
              }`}
              style={{ textShadow: festivalTheme ? festivalTheme.playShadow : '2px 2px 0 #1b3d11' }}
            >
              {festivalTheme && <FestivalButtonPixelTrim theme={festivalTheme} />}
              <span className="relative z-10 flex items-center justify-center gap-2">
                {activeFestival && <span aria-hidden="true">{activeFestival.emoji}</span>}
                <span>{educationMode ? t.mainMenu.playBtnEdu : t.mainMenu.playBtn}</span>
              </span>
            </button>

            {educationMode && onOpenEducation && (
              <button
                type="button"
                id="main-menu-btn-education"
                onClick={() => handlePress(onOpenEducation)}
                className="w-full min-h-[52px] py-3 px-6 rounded-none bg-[#17558c] hover:bg-[#1e6aad] active:bg-[#0f3d66] text-sky-50 font-bold text-sm sm:text-base tracking-wider border-2 border-black shadow-[inset_2px_2px_0_#4ca1eb,inset_-2px_-4px_0_#0a2845,0_4px_0_rgba(0,0,0,0.55)] active:translate-y-[2px] transition-all cursor-pointer whitespace-nowrap"
                style={{ textShadow: '2px 2px 0 #0a2845' }}
              >
                {t.mainMenu.eduLabBtn}
              </button>
            )}

            {/* Exquisite Guild Storefront Market Button with Live Mod Vitrine */}
            {!educationMode && (
              <button
                type="button"
                id="main-menu-btn-market"
                onClick={() => handlePress(onOpenMarket)}
                className={`group relative overflow-hidden w-full min-h-[68px] py-2.5 px-3 rounded-none font-bold border-2 border-black active:translate-y-[2px] transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                  isGuestMode
                    ? 'bg-[#36373b] hover:bg-[#44454a] text-stone-200 shadow-[inset_2px_2px_0_#656568,inset_-2px_-4px_0_#212122,0_4px_0_rgba(0,0,0,0.55)]'
                    : festivalTheme?.marketBtn ||
                      'bg-gradient-to-r from-[#874c08] via-[#b56d12] to-[#9a570a] hover:from-[#9c590a] hover:via-[#ca7d17] hover:to-[#b0650e] text-[#fff6cc] shadow-[inset_2px_2px_0_#fde047,inset_-2px_-4px_0_#593204,0_5px_0_rgba(0,0,0,0.62)] active:shadow-[inset_2px_2px_0_#593204,inset_-2px_-2px_0_#fde047]'
                }`}
                style={{ textShadow: isGuestMode ? '1px 1px 0 #1a1a1a' : '2px 2px 0 #3d2103' }}
              >
                {/* Animated Mod Backdrop Tint */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${currentModSlide.tintClass} opacity-65 transition-opacity duration-500`}
                />
                {/* Subtle Diagonal Guild Sheen */}
                {!isGuestMode && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-amber-100/20 to-transparent animate-mkt-sheen-sweep"
                  />
                )}
                {/* Recessed Gold Filigree Inner Border & Pixel Corners */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[3px] border border-[#fef08a]/25"
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-[3px] left-[3px] h-2 w-2 border-t-2 border-l-2 ${
                    festivalTheme?.marketBorderAccent || 'border-[#fef08a]'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-[3px] right-[3px] h-2 w-2 border-t-2 border-r-2 ${
                    festivalTheme?.marketBorderAccent || 'border-[#fef08a]'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute bottom-[3px] left-[3px] h-2 w-2 border-b-2 border-l-2 ${
                    festivalTheme?.marketBorderAccent || 'border-[#fef08a]'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute bottom-[3px] right-[3px] h-2 w-2 border-b-2 border-r-2 ${
                    festivalTheme?.marketBorderAccent || 'border-[#fef08a]'
                  }`}
                />

                {/* Left Framed Obsidian Mod Pedestal */}
                <span
                  className={`relative z-10 flex h-12 w-12 items-center justify-center shrink-0 overflow-hidden bg-[#120d05]/95 p-0.5 border border-[#fde047]/70 shadow-[inset_0_2px_6px_rgba(0,0,0,0.85),0_2px_4px_rgba(0,0,0,0.45)] ${
                    animPhase ? 'scale-[1.03]' : 'scale-100'
                  } transition-transform duration-500 ease-out`}
                >
                  <MarketModIconBox
                    modId={currentModSlide.modId}
                    isActive={!isGuestMode}
                    className="w-full h-full"
                  />
                </span>

                {/* Center Label + Recessed Dark Vitrine Ticker */}
                <span className="relative z-10 flex-1 min-w-0 flex flex-col items-start text-left">
                  <span className="flex items-center justify-between gap-1.5 w-full">
                    <span className="flex items-center gap-1.5 min-w-0">
                      {isGuestMode ? (
                        <Lock className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="inline-block h-2 w-2 bg-emerald-400 border border-emerald-100/90 rotate-45 shrink-0"
                        />
                      )}
                      <span
                        className={`truncate ${
                          isGuestMode
                            ? 'text-xs sm:text-sm tracking-wide'
                            : 'text-sm sm:text-base tracking-[0.16em]'
                        }`}
                      >
                        {isGuestMode ? t.mainMenu.marketBtnLocked : t.mainMenu.marketBtn}
                      </span>
                    </span>
                    {!isGuestMode && (
                      <span className="text-[10px] font-black text-[#fef08a]/90 tracking-wide shrink-0">
                        20 MODS
                      </span>
                    )}
                  </span>

                  {/* Recessed Vertical Showcase Ticker */}
                  <span className="mt-1 h-5 w-full overflow-hidden block bg-black/45 border border-black/65 px-1.5">
                    <span
                      className="flex flex-col transition-transform duration-500 ease-in-out"
                      style={{ transform: `translateY(-${modReelIndex * 18}px)` }}
                    >
                      {MARKET_MOD_REEL.map((mod) => (
                        <span
                          key={mod.modId}
                          className="h-[18px] leading-[18px] flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold tracking-normal text-[#fef08a] truncate"
                        >
                          <span
                            className="inline-block h-1.5 w-1.5 shrink-0 border border-black/60"
                            style={{ backgroundColor: mod.accentHex }}
                          />
                          <span className="truncate">{tr(mod.labelKey)}</span>
                        </span>
                      ))}
                    </span>
                  </span>
                </span>

                {/* Right Slide Meter + Hover Chevron */}
                <span className="relative z-10 flex items-center gap-1.5 shrink-0 pl-0.5">
                  <span className="flex flex-col items-end justify-center gap-1">
                    <span className="text-[10px] font-black text-[#fef08a] tabular-nums leading-none">
                      {modReelIndex + 1}/{MARKET_MOD_REEL.length}
                    </span>
                    <span className="flex items-center gap-0.5">
                      {[0, 1, 2, 3, 4].map((slot) => {
                        const activeWindow = modReelIndex % 5;
                        return (
                          <span
                            key={slot}
                            className={`h-1.5 transition-all duration-300 border border-black/60 ${
                              slot === activeWindow ? 'w-3 bg-[#fef08a]' : 'w-1.5 bg-black/45'
                            }`}
                          />
                        );
                      })}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-[#fef08a]/85 group-hover:translate-x-0.5 transition-transform shrink-0" />
                </span>
              </button>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                id="main-menu-btn-skins"
                onClick={() => handlePress(onOpenSkins)}
                className={`relative overflow-hidden w-full min-h-[52px] py-3 px-3 rounded-none font-bold text-sm sm:text-base tracking-wider border-2 border-black active:translate-y-[2px] transition-all cursor-pointer whitespace-nowrap ${
                  festivalTheme
                    ? festivalTheme.secondaryBtn
                    : 'bg-[#727272] hover:bg-[#848484] active:bg-[#5c5c5c] text-white shadow-[inset_2px_2px_0_#a8a8a8,inset_-2px_-4px_0_#383838,0_4px_0_rgba(0,0,0,0.55)] active:shadow-[inset_2px_2px_0_#383838,inset_-2px_-2px_0_#a8a8a8]'
                }`}
                style={{ textShadow: festivalTheme ? festivalTheme.secondaryShadow : '2px 2px 0 #2b2b2b' }}
              >
                {t.mainMenu.skinsBtn}
              </button>

              <button
                type="button"
                id="main-menu-btn-settings"
                onClick={() => handlePress(onOpenSettings)}
                className={`relative overflow-hidden w-full min-h-[52px] py-3 px-3 rounded-none font-bold text-sm sm:text-base tracking-wider border-2 border-black active:translate-y-[2px] transition-all cursor-pointer whitespace-nowrap ${
                  festivalTheme
                    ? festivalTheme.secondaryBtn
                    : 'bg-[#727272] hover:bg-[#848484] active:bg-[#5c5c5c] text-white shadow-[inset_2px_2px_0_#a8a8a8,inset_-2px_-4px_0_#383838,0_4px_0_rgba(0,0,0,0.55)] active:shadow-[inset_2px_2px_0_#383838,inset_-2px_-2px_0_#a8a8a8]'
                }`}
                style={{ textShadow: festivalTheme ? festivalTheme.secondaryShadow : '2px 2px 0 #2b2b2b' }}
              >
                {t.mainMenu.settingsBtn}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive 3D Character Display + Editable Nameplate */}
        <div className="order-3 md:justify-self-end md:pb-2 md:translate-y-8 flex flex-col items-center justify-center md:items-end w-full md:w-auto shrink-0 gap-2">
          {!hideCharacterPreview && !isMusicModalOpen && <Character3DPreview skinId={skinId} />}
          {!hideCharacterPreview && !isMusicModalOpen && (
            <div className="w-full max-w-[260px] flex flex-col items-center">
              {isEditingName ? (
                <div className="w-full flex items-center gap-1 bg-[#1b1c1e]/95 border-2 border-black p-1 shadow-[0_4px_0_rgba(0,0,0,0.65)]">
                  <input
                    id="main-menu-player-name-input"
                    type="text"
                    maxLength={20}
                    autoFocus
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveName();
                      if (e.key === 'Escape') handleCancelEditName();
                    }}
                    placeholder={tr('輸入你的人物名稱')}
                    className="flex-1 min-w-0 min-h-[34px] bg-[#111214] border border-[#4a4b4f] px-2 text-xs font-bold text-white focus:outline-none focus:border-[#6bc349]"
                  />
                  <button
                    id="main-menu-player-name-save"
                    type="button"
                    onClick={handleSaveName}
                    aria-label={tr('儲存名稱')}
                    className="min-h-[34px] min-w-[34px] flex items-center justify-center bg-[#3c8527] hover:bg-[#499e30] border border-black text-white cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEditName}
                    aria-label={tr('取消')}
                    className="min-h-[34px] min-w-[34px] flex items-center justify-center bg-[#5a5b5e] hover:bg-[#6e7074] border border-black text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  id="main-menu-player-name-btn"
                  type="button"
                  onClick={handleStartEditName}
                  className="group flex items-center justify-center gap-2 bg-[#1c1d20]/90 hover:bg-[#2a2c30] border-2 border-black px-3.5 py-1.5 min-h-[36px] shadow-[inset_1px_1px_0_#4c4e52,0_4px_0_rgba(0,0,0,0.65)] cursor-pointer transition-colors"
                  title={tr('編輯人物名稱')}
                >
                  <span className="text-xs sm:text-sm font-black text-[#ffff55] tracking-wide truncate max-w-[180px]" style={{ textShadow: '1px 1px 0 #141414' }}>
                    {playerName}
                  </span>
                  <Pencil className="h-3.5 w-3.5 text-stone-300 group-hover:text-white shrink-0" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Bar: Edition Label + Studio Credit */}
      <div
        className="w-full flex flex-wrap items-end justify-between text-xs text-stone-200 gap-3 px-1 sm:px-2"
        style={{ textShadow: '2px 2px 0 rgba(0,0,0,0.9)' }}
      >
        <span
          style={
            topBarScale !== 1
              ? { transform: `scale(${topBarScale})`, transformOrigin: 'bottom left' }
              : undefined
          }
        >
          {educationMode ? t.mainMenu.bottomEdu : t.mainMenu.bottomOriginal}
        </span>
        <span className="font-bold tracking-wider">Rickie -2015 STUDOS</span>
      </div>

      {/* Standalone Main Menu Background Music Control Modal */}
      {isMusicModalOpen && (() => {
        const currentTrackMeta =
          MUSIC_TRACKS.find((track) => track.id === (musicTrack || 'sakura_garden')) ||
          MUSIC_TRACKS[0];
        const isMusicActive = Boolean(musicEnabled) && musicVolume > 0;
        return (
          <div
            id="main-menu-music-modal"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 pt-safe pb-safe"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                soundManager.playButtonClick();
                setIsMusicModalOpen(false);
              }
            }}
          >
            <div className="w-full max-w-lg bg-[#2b2c2f] border-2 border-black shadow-[inset_2px_2px_0_#595b61,inset_-2px_-2px_0_#161719,0_12px_32px_rgba(0,0,0,0.75)] flex flex-col max-h-[90dvh] overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#393a3e] border-b-2 border-black">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Disc3 className="h-5 w-5 text-sky-300 shrink-0" />
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-black text-white tracking-wider truncate">
                      {tr('背景音樂')}
                    </h2>
                    <p className="text-[11px] text-stone-300 truncate">
                      {isMusicActive
                        ? `${tr(currentTrackMeta.title)} · ${musicVolume}%`
                        : tr('目前為靜音狀態')}
                    </p>
                  </div>
                </div>
                <button
                  id="main-menu-music-close"
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setIsMusicModalOpen(false);
                  }}
                  aria-label={tr('關閉')}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center bg-[#5a5b5f] hover:bg-[#6d6f74] border-2 border-black text-white cursor-pointer shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-4 space-y-3 overflow-y-auto">
                {/* Enable / Mute Row */}
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b]">
                  <div className="flex items-center gap-2 min-w-0">
                    {isMusicActive ? (
                      <Music className="h-4 w-4 text-emerald-300 shrink-0" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-stone-400 shrink-0" />
                    )}
                    <span className="text-xs sm:text-sm font-bold text-white truncate">
                      {tr('背景音樂 (BGM)')}
                    </span>
                  </div>
                  <button
                    id="main-menu-music-toggle"
                    type="button"
                    role="switch"
                    aria-checked={Boolean(musicEnabled)}
                    onClick={() => {
                      soundManager.playButtonClick();
                      void soundManager.unlockAudio();
                      const nextEnabled = !musicEnabled;
                      const nextVol = nextEnabled && musicVolume === 0 ? 60 : musicVolume;
                      soundManager.setMusicVolume(nextVol);
                      soundManager.setMusicEnabled(nextEnabled);
                      onUpdateMusicSettings?.({
                        musicEnabled: nextEnabled,
                        musicVolume: nextVol
                      });
                    }}
                    className={`relative inline-flex h-8 w-16 shrink-0 items-center border-2 transition-colors cursor-pointer ${
                      musicEnabled
                        ? 'bg-[#3c8527] border-t-[#225115] border-l-[#225115] border-b-[#60a84a] border-r-[#60a84a]'
                        : 'bg-[#4f5053] border-t-[#28292b] border-l-[#28292b] border-b-[#6c6e72] border-r-[#6c6e72]'
                    }`}
                  >
                    <span
                      className={`absolute text-[10px] font-black tracking-wider ${
                        musicEnabled ? 'left-2 text-white' : 'right-2 text-stone-200'
                      }`}
                    >
                      {musicEnabled ? tr('開') : tr('關')}
                    </span>
                    <span
                      className={`inline-block h-6 w-6 bg-[#d6d7da] border-t-2 border-l-2 border-white border-b-2 border-r-2 border-[#6b6d70] transition-transform duration-150 ${
                        musicEnabled ? 'translate-x-[34px]' : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>

                {/* Volume Slider */}
                <div className="px-3.5 py-3 bg-[#313234] border-t-2 border-l-2 border-[#4d4f52] border-b-2 border-r-2 border-[#18191b]">
                  <div className="flex justify-between items-center text-xs sm:text-sm font-bold text-white mb-2">
                    <span>{tr('背景音樂音量')}</span>
                    <span className="text-emerald-300 tabular-nums">
                      {!musicEnabled || musicVolume === 0 ? tr('關') : `${musicVolume}%`}
                    </span>
                  </div>
                  <input
                    id="main-menu-music-volume"
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={musicEnabled ? musicVolume : 0}
                    onChange={(e) => {
                      const vol = Number(e.target.value);
                      const enabled = vol > 0;
                      void soundManager.unlockAudio();
                      soundManager.setMusicVolume(vol);
                      soundManager.setMusicEnabled(enabled);
                      onUpdateMusicSettings?.({ musicVolume: vol, musicEnabled: enabled });
                    }}
                    className="w-full accent-[#3c8527] cursor-pointer h-2 bg-[#1a1b1d]"
                  />
                </div>

                {/* Track List */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-stone-200">
                    <span>{tr('背景音樂曲目')}</span>
                    <span className="text-[11px] text-stone-400">{tr('點擊即可切換曲目')}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {MUSIC_TRACKS.map((track) => {
                      const isSelected = (musicTrack || 'sakura_garden') === track.id;
                      const isPlayingThis = isSelected && isMusicActive;
                      return (
                        <button
                          key={track.id}
                          id={`main-menu-bgm-track-${track.id}`}
                          type="button"
                          onClick={() => {
                            soundManager.playButtonClick();
                            void soundManager.unlockAudio();
                            const nextVol = musicVolume === 0 ? 60 : musicVolume;
                            soundManager.setMusicVolume(nextVol);
                            soundManager.setMusicEnabled(true);
                            soundManager.setBgmTrack(track.id);
                            onUpdateMusicSettings?.({
                              musicTrack: track.id,
                              musicEnabled: true,
                              musicVolume: nextVol
                            });
                          }}
                          className={`min-h-[54px] px-3 py-2 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-[#2a5e1c] text-white border-t-2 border-l-2 border-[#63b349] border-b-2 border-r-2 border-[#183810]'
                              : 'bg-[#48494b] hover:bg-[#585a5c] text-stone-100 border-t-2 border-l-2 border-[#737578] border-b-2 border-r-2 border-[#1b1c1d]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-black truncate">{tr(track.title)}</span>
                              <span className="text-[10px] font-bold text-amber-200 shrink-0">
                                · {tr(track.badge)}
                              </span>
                            </div>
                            <div className="text-[10px] text-stone-300 truncate mt-0.5">
                              {tr(track.subtitle)}
                            </div>
                          </div>
                          {isPlayingThis && (
                            <span className="text-[10px] font-black text-[#86efac] shrink-0">
                              {tr('播放中')}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-4 py-3 bg-[#242528] border-t-2 border-black flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setIsMusicModalOpen(false);
                  }}
                  className="min-h-[42px] px-6 py-2 bg-[#3c8527] hover:bg-[#499e30] border-2 border-black text-xs sm:text-sm font-black text-white shadow-[inset_2px_2px_0_#6bc349,inset_-2px_-3px_0_#1e4d12] cursor-pointer"
                >
                  {tr('完成')}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
