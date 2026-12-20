import React from 'react';

export interface MarketModReelItem {
  modId: string;
  labelKey: string;
  tintClass: string;
  accentHex: string;
}

export const MARKET_MOD_REEL: MarketModReelItem[] = [
  { modId: 'mod_steampunk_clockwork', labelKey: 'MOD・蒸氣齒輪工坊', tintClass: 'from-amber-950/65 via-transparent to-orange-900/45', accentHex: '#f59e0b' },
  { modId: 'mod_frost_viking', labelKey: 'MOD・寒霜維京冰原', tintClass: 'from-sky-950/65 via-transparent to-cyan-900/45', accentHex: '#38bdf8' },
  { modId: 'mod_jurassic_dino', labelKey: 'MOD・侏羅紀恐龍遺跡', tintClass: 'from-lime-950/60 via-transparent to-amber-900/45', accentHex: '#84cc16' },
  { modId: 'mod_pirate_treasure', labelKey: 'MOD・深海海盜寶藏', tintClass: 'from-amber-950/65 via-transparent to-rose-900/45', accentHex: '#fbbf24' },
  { modId: 'mod_pharaoh_pyramid', labelKey: 'MOD・法老金字塔聖殿', tintClass: 'from-yellow-950/65 via-transparent to-teal-900/40', accentHex: '#eab308' },
  { modId: 'mod_bamboo_panda', labelKey: 'MOD・竹林熊貓庭園', tintClass: 'from-emerald-950/65 via-transparent to-lime-900/40', accentHex: '#22c55e' },
  { modId: 'mod_spooky_halloween', labelKey: 'MOD・萬聖幽靈南瓜夜', tintClass: 'from-purple-950/70 via-transparent to-orange-900/45', accentHex: '#a855f7' },
  { modId: 'mod_honeybee_apiary', labelKey: 'MOD・黃金蜂巢養蜂園', tintClass: 'from-yellow-950/65 via-transparent to-amber-900/45', accentHex: '#facc15' },
  { modId: 'mod_thunder_storm', labelKey: 'MOD・奧林帕斯雷霆', tintClass: 'from-indigo-950/70 via-transparent to-sky-900/45', accentHex: '#60a5fa' },
  { modId: 'mod_crystal_geode', labelKey: 'MOD・紫晶晶洞奇觀', tintClass: 'from-fuchsia-950/65 via-transparent to-violet-900/45', accentHex: '#d946ef' },
  { modId: 'mod_space_wizard', labelKey: 'MOD・星界法師魔導', tintClass: 'from-indigo-950/65 via-transparent to-fuchsia-900/45', accentHex: '#c084fc' },
  { modId: 'mod_candy_wonderland', labelKey: 'MOD・奇幻糖果仙境', tintClass: 'from-pink-950/65 via-transparent to-rose-900/40', accentHex: '#f472b6' },
  { modId: 'mod_sports_car', labelKey: 'MOD・極速超跑', tintClass: 'from-rose-950/60 via-transparent to-amber-900/40', accentHex: '#ef4444' },
  { modId: 'mod_luxury_cruise', labelKey: 'MOD・豪華遊輪', tintClass: 'from-sky-950/60 via-transparent to-cyan-900/40', accentHex: '#38bdf8' },
  { modId: 'mod_cyber_tech', labelKey: 'MOD・賽博科技', tintClass: 'from-cyan-950/60 via-transparent to-indigo-900/40', accentHex: '#22d3ee' },
  { modId: 'mod_dragon_flame', labelKey: 'MOD・遠古龍炎', tintClass: 'from-orange-950/60 via-transparent to-red-900/40', accentHex: '#fb923c' },
  { modId: 'mod_japanese_zen', labelKey: 'MOD・和風工藝', tintClass: 'from-emerald-950/60 via-transparent to-pink-900/35', accentHex: '#f472b6' },
  { modId: 'mod_deep_sea_atlantis', labelKey: 'MOD・深海亞特蘭', tintClass: 'from-teal-950/60 via-transparent to-sky-900/40', accentHex: '#2dd4bf' }
];

interface MarketModIconBoxProps {
  modId: string;
  isActive?: boolean;
  className?: string;
}

interface MarketModBannerSceneProps {
  modId: string;
  variant?: 'hero' | 'card' | 'detail' | 'mod_header';
  className?: string;
}

export const MarketModIconBox: React.FC<MarketModIconBoxProps> = ({
  modId,
  isActive = false,
  className = ''
}) => {
  const borderAccent = isActive
    ? 'border-[#55ff55] shadow-[inset_2px_2px_0_#6bc349,inset_-2px_-2px_0_#1e4612]'
    : 'border-black shadow-[inset_2px_2px_0_#4d5056,inset_-2px_-2px_0_#101113]';

  return (
    <div
      className={`relative overflow-hidden border-2 bg-[#141619] shrink-0 ${borderAccent} ${className || 'w-14 h-14'}`}
      aria-hidden="true"
    >
      {modId === 'mod_sports_car' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#181c26" />
          <rect x="0" y="42" width="64" height="22" fill="#272930" />
          <g className="animate-mkt-road-scroll">
            <rect x="4" y="51" width="14" height="3" fill="#facc15" />
            <rect x="28" y="51" width="14" height="3" fill="#facc15" />
            <rect x="52" y="51" width="14" height="3" fill="#facc15" />
            <rect x="76" y="51" width="14" height="3" fill="#facc15" />
          </g>
          <g className="animate-mkt-car-drive">
            <rect x="4" y="25" width="9" height="2" fill="#93c5fd" opacity="0.8" />
            <rect x="7" y="30" width="6" height="2" fill="#fca5a5" opacity="0.8" />
            <rect x="13" y="29" width="38" height="11" fill="#dc2626" stroke="#111" strokeWidth="1.5" />
            <rect x="21" y="20" width="20" height="10" fill="#ef4444" stroke="#111" strokeWidth="1.5" />
            <rect x="24" y="22" width="14" height="6" fill="#93c5fd" stroke="#0f172a" strokeWidth="1" />
            <rect x="47" y="32" width="4" height="4" fill="#fef08a" />
            <rect x="16" y="37" width="10" height="10" fill="#111827" stroke="#d1d5db" strokeWidth="1.5" />
            <rect x="38" y="37" width="10" height="10" fill="#111827" stroke="#d1d5db" strokeWidth="1.5" />
            <rect x="19" y="40" width="4" height="4" fill="#9ca3af" />
            <rect x="41" y="40" width="4" height="4" fill="#9ca3af" />
          </g>
        </svg>
      )}

      {modId === 'mod_luxury_cruise' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#0f294a" />
          <g className="animate-mkt-puff-rise">
            <rect x="24" y="9" width="6" height="5" fill="#e2e8f0" />
            <rect x="35" y="7" width="6" height="5" fill="#cbd5e1" />
          </g>
          <g className="animate-mkt-ship-bob">
            <rect x="24" y="14" width="6" height="9" fill="#f59e0b" stroke="#111" strokeWidth="1.2" />
            <rect x="35" y="14" width="6" height="9" fill="#dc2626" stroke="#111" strokeWidth="1.2" />
            <rect x="16" y="22" width="32" height="9" fill="#f8fafc" stroke="#111" strokeWidth="1.4" />
            <rect x="20" y="25" width="5" height="3" fill="#38bdf8" />
            <rect x="29" y="25" width="5" height="3" fill="#38bdf8" />
            <rect x="38" y="25" width="5" height="3" fill="#38bdf8" />
            <polygon points="8,31 56,31 50,43 13,43" fill="#1e3a8a" stroke="#111" strokeWidth="1.5" />
            <rect x="13" y="31" width="37" height="4" fill="#f8fafc" />
          </g>
          <g className="animate-mkt-wave-slide">
            <rect x="-8" y="42" width="80" height="22" fill="#0284c7" />
            <rect x="-6" y="40" width="16" height="4" fill="#7dd3fc" />
            <rect x="16" y="42" width="16" height="4" fill="#7dd3fc" />
            <rect x="38" y="40" width="16" height="4" fill="#7dd3fc" />
            <rect x="58" y="42" width="14" height="4" fill="#7dd3fc" />
          </g>
        </svg>
      )}

      {modId === 'mod_cyber_tech' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#0c1124" />
          <rect x="6" y="48" width="52" height="2" fill="#164e63" />
          <rect x="18" y="18" width="28" height="28" fill="#0891b2" opacity="0.25" className="animate-mkt-glow-pulse" />
          <g className="animate-mkt-orbit-chip">
            <rect x="10" y="13" width="7" height="7" fill="#22d3ee" stroke="#083344" strokeWidth="1" />
            <rect x="47" y="43" width="7" height="7" fill="#a855f7" stroke="#2e1065" strokeWidth="1" />
          </g>
          <g className="animate-mkt-float-slow">
            <rect x="20" y="20" width="24" height="24" fill="#0f172a" stroke="#22d3ee" strokeWidth="2" />
            <rect x="25" y="25" width="14" height="14" fill="#06b6d4" stroke="#cffafe" strokeWidth="1.5" />
            <rect x="29" y="29" width="6" height="6" fill="#ecfeff" />
          </g>
        </svg>
      )}

      {modId === 'mod_dragon_flame' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#1e0d0c" />
          <g className="animate-mkt-ember-rise">
            <rect x="14" y="26" width="4" height="4" fill="#fb923c" />
            <rect x="46" y="22" width="4" height="4" fill="#facc15" />
            <rect x="30" y="14" width="3" height="3" fill="#f87171" />
          </g>
          <g className="animate-mkt-float-slow">
            <rect x="18" y="18" width="28" height="28" fill="#311214" stroke="#7f1d1d" strokeWidth="2" />
            <polygon points="32,16 44,30 32,46 20,30" fill="#dc2626" stroke="#fde047" strokeWidth="1.5" />
            <polygon points="32,21 38,30 32,39 26,30" fill="#fb923c" />
            <rect x="30" y="28" width="4" height="5" fill="#fef08a" />
          </g>
          <rect x="8" y="50" width="48" height="8" fill="#451a03" stroke="#111" strokeWidth="1.5" />
          <rect x="14" y="48" width="10" height="4" fill="#ea580c" />
          <rect x="38" y="48" width="12" height="4" fill="#f59e0b" />
        </svg>
      )}

      {modId === 'mod_japanese_zen' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#1a2420" />
          <rect x="0" y="48" width="64" height="16" fill="#2e5c31" />
          <g className="animate-mkt-float-slow">
            <rect x="14" y="17" width="36" height="5" fill="#dc2626" stroke="#111" strokeWidth="1.2" />
            <rect x="18" y="24" width="28" height="4" fill="#b91c1c" stroke="#111" strokeWidth="1.2" />
            <rect x="20" y="22" width="5" height="27" fill="#dc2626" stroke="#111" strokeWidth="1.2" />
            <rect x="39" y="22" width="5" height="27" fill="#dc2626" stroke="#111" strokeWidth="1.2" />
            <rect x="29" y="22" width="6" height="6" fill="#fbbf24" stroke="#111" strokeWidth="1" />
          </g>
          <rect x="7" y="24" width="4" height="26" fill="#4ade80" stroke="#14532d" strokeWidth="1" />
          <rect x="52" y="22" width="4" height="28" fill="#22c55e" stroke="#14532d" strokeWidth="1" />
          <g className="animate-mkt-petal-a">
            <rect x="18" y="16" width="5" height="4" fill="#f9a8d4" />
            <rect x="40" y="26" width="4" height="4" fill="#fbcfe8" />
          </g>
          <g className="animate-mkt-petal-b">
            <rect x="30" y="14" width="4" height="4" fill="#f472b6" />
          </g>
        </svg>
      )}

      {modId === 'mod_atlantis_abyss' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#092038" />
          <rect x="0" y="48" width="64" height="16" fill="#0e4a6e" />
          <rect x="8" y="42" width="10" height="8" fill="#ec4899" stroke="#111" strokeWidth="1" />
          <rect x="46" y="44" width="10" height="6" fill="#22d3ee" stroke="#111" strokeWidth="1" />
          <g className="animate-mkt-bubble-rise">
            <rect x="13" y="28" width="4" height="4" fill="#bae6fd" />
            <rect x="48" y="24" width="5" height="5" fill="#7dd3fc" />
          </g>
          <g className="animate-mkt-ship-bob">
            <rect x="30" y="17" width="4" height="31" fill="#38bdf8" stroke="#082f49" strokeWidth="1.2" />
            <rect x="21" y="19" width="22" height="4" fill="#7dd3fc" stroke="#082f49" strokeWidth="1.2" />
            <rect x="21" y="11" width="4" height="10" fill="#bae6fd" stroke="#082f49" strokeWidth="1.2" />
            <rect x="30" y="9" width="4" height="12" fill="#e0f2fe" stroke="#082f49" strokeWidth="1.2" />
            <rect x="39" y="11" width="4" height="10" fill="#bae6fd" stroke="#082f49" strokeWidth="1.2" />
            <rect x="29" y="21" width="6" height="5" fill="#fbbf24" />
          </g>
        </svg>
      )}

      {modId === 'mod_amusement_park' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#231236" />
          <rect x="0" y="48" width="64" height="16" fill="#1e293b" />
          <rect x="6" y="46" width="52" height="4" fill="#22d3ee" />
          <g className="animate-mkt-ember-rise">
            <rect x="10" y="14" width="4" height="4" fill="#facc15" />
            <rect x="50" y="18" width="4" height="4" fill="#ec4899" />
            <rect x="30" y="10" width="4" height="4" fill="#4ade80" />
          </g>
          <g className="animate-mkt-float-slow">
            <rect x="16" y="34" width="32" height="10" fill="#ec4899" stroke="#111" strokeWidth="1.5" />
            <rect x="24" y="25" width="16" height="10" fill="#facc15" stroke="#111" strokeWidth="1.5" />
            <rect x="27" y="27" width="10" height="6" fill="#38bdf8" />
            <rect x="18" y="42" width="8" height="8" fill="#111827" stroke="#e2e8f0" strokeWidth="1.2" />
            <rect x="38" y="42" width="8" height="8" fill="#111827" stroke="#e2e8f0" strokeWidth="1.2" />
          </g>
        </svg>
      )}

      {modId === 'mod_space_galaxy' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#09071a" />
          <rect x="0" y="47" width="64" height="17" fill="#d8c26d" />
          <rect x="10" y="51" width="10" height="5" fill="#9c832f" />
          <rect x="42" y="53" width="12" height="4" fill="#b79e43" />
          <g className="animate-mkt-glow-pulse">
            <rect x="11" y="12" width="3" height="3" fill="#ffffff" />
            <rect x="51" y="15" width="3" height="3" fill="#38bdf8" />
            <rect x="24" y="9" width="2" height="2" fill="#f0abfc" />
          </g>
          <g className="animate-mkt-float-slow">
            <polygon points="32,12 46,26 32,40 18,26" fill="#a855f7" stroke="#f0abfc" strokeWidth="1.8" />
            <rect x="27" y="21" width="10" height="10" fill="#38bdf8" />
            <rect x="30" y="24" width="4" height="4" fill="#ffffff" />
          </g>
        </svg>
      )}

      {modId === 'mod_arcane_magic' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#1a0b2e" />
          <rect x="16" y="16" width="32" height="32" fill="#9333ea" opacity="0.22" className="animate-mkt-glow-pulse" />
          <g className="animate-mkt-orbit-chip">
            <rect x="10" y="16" width="6" height="6" fill="#34d399" stroke="#064e3b" strokeWidth="1" />
            <rect x="48" y="40" width="6" height="6" fill="#e879f9" stroke="#4a044e" strokeWidth="1" />
          </g>
          <g className="animate-mkt-float-slow">
            <rect x="28" y="24" width="6" height="30" fill="#78350f" stroke="#111" strokeWidth="1.2" />
            <rect x="25" y="22" width="12" height="4" fill="#facc15" />
            <rect x="24" y="10" width="14" height="14" fill="#e879f9" stroke="#fdf4ff" strokeWidth="1.5" />
            <rect x="28" y="14" width="6" height="6" fill="#38bdf8" />
          </g>
        </svg>
      )}

      {modId === 'mod_candy_kingdom' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#3b122c" />
          <rect x="0" y="48" width="64" height="16" fill="#f472b6" />
          <rect x="0" y="52" width="64" height="4" fill="#fef3c7" />
          <g className="animate-mkt-float-slow">
            <rect x="30" y="31" width="4" height="19" fill="#f8fafc" stroke="#111" strokeWidth="1" />
            <rect x="19" y="11" width="26" height="22" fill="#ec4899" stroke="#831843" strokeWidth="1.8" />
            <rect x="22" y="14" width="20" height="4" fill="#fef08a" />
            <rect x="22" y="18" width="20" height="4" fill="#4ade80" />
            <rect x="22" y="22" width="20" height="4" fill="#38bdf8" />
            <rect x="22" y="26" width="20" height="4" fill="#fb7185" />
          </g>
        </svg>
      )}

      {modId === 'mod_steampunk_clockwork' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#231206" />
          <g className="animate-mkt-puff-rise">
            <rect x="28" y="8" width="8" height="6" fill="#e2e8f0" opacity="0.8" />
            <rect x="36" y="4" width="6" height="5" fill="#cbd5e1" opacity="0.7" />
          </g>
          <g className="animate-mkt-float-slow">
            <rect x="18" y="18" width="28" height="28" fill="#b45309" stroke="#fbbf24" strokeWidth="2" />
            <rect x="25" y="14" width="14" height="36" fill="#f59e0b" />
            <rect x="14" y="25" width="36" height="14" fill="#f59e0b" />
            <rect x="22" y="22" width="20" height="20" fill="#451a03" />
            <rect x="27" y="27" width="10" height="10" fill="#fde047" />
          </g>
        </svg>
      )}

      {modId === 'mod_frost_viking' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#08243a" />
          <rect x="0" y="48" width="64" height="16" fill="#0284c7" />
          <g className="animate-mkt-glow-pulse">
            <rect x="10" y="10" width="4" height="4" fill="#e0f2fe" />
            <rect x="50" y="14" width="4" height="4" fill="#7dd3fc" />
          </g>
          <g className="animate-mkt-float-slow">
            <rect x="14" y="18" width="8" height="12" fill="#f8fafc" stroke="#0c4a6e" strokeWidth="1.2" />
            <rect x="42" y="18" width="8" height="12" fill="#f8fafc" stroke="#0c4a6e" strokeWidth="1.2" />
            <rect x="20" y="22" width="24" height="22" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.8" />
            <rect x="26" y="28" width="12" height="10" fill="#bae6fd" />
          </g>
        </svg>
      )}

      {modId === 'mod_jurassic_dino' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#2a1908" />
          <rect x="0" y="48" width="64" height="16" fill="#57534e" />
          <g className="animate-mkt-float-slow">
            <rect x="17" y="16" width="30" height="30" fill="#f59e0b" stroke="#fef08a" strokeWidth="2" />
            <rect x="22" y="21" width="20" height="20" fill="#fbbf24" />
            <rect x="28" y="27" width="8" height="6" fill="#451a03" />
            <rect x="26" y="25" width="3" height="3" fill="#451a03" />
            <rect x="35" y="25" width="3" height="3" fill="#451a03" />
          </g>
        </svg>
      )}

      {modId === 'mod_pirate_treasure' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#241306" />
          <rect x="0" y="48" width="64" height="16" fill="#0369a1" />
          <g className="animate-mkt-float-slow">
            <rect x="15" y="20" width="34" height="24" fill="#92400e" stroke="#fbbf24" strokeWidth="2" />
            <rect x="15" y="28" width="34" height="4" fill="#f59e0b" />
            <rect x="29" y="26" width="6" height="8" fill="#fde047" />
            <rect x="22" y="13" width="6" height="6" fill="#fde047" />
            <rect x="31" y="12" width="6" height="7" fill="#10b981" />
            <rect x="40" y="14" width="5" height="5" fill="#ef4444" />
          </g>
        </svg>
      )}

      {modId === 'mod_pharaoh_pyramid' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#2a1d08" />
          <rect x="0" y="48" width="64" height="16" fill="#d4b472" />
          <g className="animate-mkt-float-slow">
            <polygon points="32,12 52,48 12,48" fill="#e6cc8f" stroke="#f59e0b" strokeWidth="2" />
            <polygon points="32,12 40,26 24,26" fill="#fbbf24" />
            <rect x="28" y="32" width="8" height="8" fill="#1d4ed8" stroke="#fde047" strokeWidth="1.2" />
          </g>
        </svg>
      )}

      {modId === 'mod_bamboo_panda' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#0d291a" />
          <rect x="0" y="48" width="64" height="16" fill="#15803d" />
          <g className="animate-mkt-float-slow">
            <rect x="16" y="14" width="9" height="9" fill="#111827" />
            <rect x="39" y="14" width="9" height="9" fill="#111827" />
            <rect x="18" y="18" width="28" height="26" fill="#f8fafc" stroke="#111827" strokeWidth="1.8" />
            <rect x="22" y="25" width="7" height="7" fill="#111827" />
            <rect x="35" y="25" width="7" height="7" fill="#111827" />
            <rect x="24" y="27" width="3" height="3" fill="#ffffff" />
            <rect x="37" y="27" width="3" height="3" fill="#ffffff" />
            <rect x="29" y="34" width="6" height="4" fill="#111827" />
            <rect x="20" y="34" width="4" height="3" fill="#f472b6" />
            <rect x="40" y="34" width="4" height="3" fill="#f472b6" />
          </g>
        </svg>
      )}

      {modId === 'mod_spooky_halloween' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#180d29" />
          <rect x="0" y="48" width="64" height="16" fill="#3b0764" />
          <g className="animate-mkt-glow-pulse">
            <rect x="12" y="14" width="6" height="6" fill="#38bdf8" />
            <rect x="46" y="16" width="5" height="5" fill="#a855f7" />
          </g>
          <g className="animate-mkt-float-slow">
            <rect x="30" y="12" width="4" height="6" fill="#22c55e" />
            <rect x="17" y="18" width="30" height="26" fill="#ea580c" stroke="#18181b" strokeWidth="1.8" />
            <rect x="22" y="24" width="6" height="6" fill="#fef08a" />
            <rect x="36" y="24" width="6" height="6" fill="#fef08a" />
            <rect x="23" y="35" width="18" height="4" fill="#fef08a" />
          </g>
        </svg>
      )}

      {modId === 'mod_honeybee_apiary' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#291a04" />
          <rect x="0" y="48" width="64" height="16" fill="#d97706" />
          <g className="animate-mkt-float-slow">
            <rect x="18" y="20" width="28" height="22" fill="#facc15" stroke="#451a03" strokeWidth="1.8" />
            <rect x="24" y="20" width="5" height="22" fill="#451a03" />
            <rect x="35" y="20" width="5" height="22" fill="#451a03" />
            <rect x="24" y="11" width="16" height="9" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.2" />
            <rect x="40" y="26" width="4" height="4" fill="#111827" />
          </g>
        </svg>
      )}

      {modId === 'mod_thunder_storm' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#09152b" />
          <rect x="14" y="14" width="36" height="12" fill="#94a3b8" />
          <g className="animate-mkt-glow-pulse">
            <polygon points="34,26 24,42 32,42 28,56 42,37 33,37" fill="#fde047" stroke="#38bdf8" strokeWidth="1.2" />
          </g>
        </svg>
      )}

      {modId === 'mod_crystal_geode' && (
        <svg viewBox="0 0 64 64" className="w-full h-full">
          <rect width="64" height="64" fill="#1f0a2e" />
          <g className="animate-mkt-glow-pulse">
            <rect x="14" y="14" width="36" height="36" fill="#ec4899" opacity="0.2" />
          </g>
          <g className="animate-mkt-float-slow">
            <polygon points="32,12 48,30 32,50 16,30" fill="#a855f7" stroke="#f9a8d4" strokeWidth="2" />
            <polygon points="32,18 41,30 32,43 23,30" fill="#f472b6" />
            <rect x="29" y="27" width="6" height="6" fill="#ffffff" />
          </g>
        </svg>
      )}

      {modId !== 'mod_sports_car' &&
        modId !== 'mod_luxury_cruise' &&
        modId !== 'mod_cyber_tech' &&
        modId !== 'mod_dragon_flame' &&
        modId !== 'mod_japanese_zen' &&
        modId !== 'mod_atlantis_abyss' &&
        modId !== 'mod_amusement_park' &&
        modId !== 'mod_space_galaxy' &&
        modId !== 'mod_arcane_magic' &&
        modId !== 'mod_candy_kingdom' &&
        modId !== 'mod_steampunk_clockwork' &&
        modId !== 'mod_frost_viking' &&
        modId !== 'mod_jurassic_dino' &&
        modId !== 'mod_pirate_treasure' &&
        modId !== 'mod_pharaoh_pyramid' &&
        modId !== 'mod_bamboo_panda' &&
        modId !== 'mod_spooky_halloween' &&
        modId !== 'mod_honeybee_apiary' &&
        modId !== 'mod_thunder_storm' &&
        modId !== 'mod_crystal_geode' && (
          <svg viewBox="0 0 64 64" className="w-full h-full">
            <rect width="64" height="64" fill="#1c2026" />
            <g className="animate-mkt-float-slow">
              <rect x="18" y="18" width="28" height="28" fill="#4ca634" stroke="#111" strokeWidth="2" />
              <rect x="18" y="26" width="28" height="20" fill="#7c522c" stroke="#111" strokeWidth="2" />
            </g>
          </svg>
        )}
    </div>
  );
};

export const MarketModBannerScene: React.FC<MarketModBannerSceneProps> = ({
  modId,
  variant = 'card',
  className = ''
}) => {
  const aspectClass =
    variant === 'hero'
      ? 'h-56 sm:h-64'
      : variant === 'detail'
      ? 'h-44 sm:h-48'
      : variant === 'mod_header'
      ? 'h-28'
      : 'h-40';

  return (
    <div className={`relative w-full overflow-hidden bg-[#121417] ${aspectClass} ${className}`} aria-hidden="true">
      {modId === 'mod_sports_car' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="carSkyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#141829" />
              <stop offset="65%" stopColor="#272c46" />
              <stop offset="100%" stopColor="#3b263d" />
            </linearGradient>
          </defs>
          <rect width="320" height="140" fill="url(#carSkyGrad)" />
          {/* City Voxel Skyline */}
          <rect x="14" y="42" width="24" height="52" fill="#1e2438" />
          <rect x="44" y="26" width="32" height="68" fill="#181d2f" />
          <rect x="82" y="48" width="22" height="46" fill="#232940" />
          <rect x="210" y="30" width="36" height="64" fill="#1a2033" />
          <rect x="252" y="44" width="28" height="50" fill="#232940" />
          <rect x="286" y="34" width="24" height="60" fill="#181d2f" />
          <rect x="52" y="34" width="5" height="5" fill="#fbbf24" opacity="0.8" />
          <rect x="64" y="44" width="5" height="5" fill="#38bdf8" opacity="0.7" />
          <rect x="220" y="38" width="6" height="6" fill="#f87171" opacity="0.75" />
          <rect x="234" y="50" width="6" height="6" fill="#fbbf24" opacity="0.8" />

          {/* Highway & Guardrail */}
          <rect x="0" y="88" width="320" height="8" fill="#64748b" stroke="#0f172a" strokeWidth="1.5" />
          <rect x="0" y="96" width="320" height="44" fill="#26282e" />
          <g className="animate-mkt-road-scroll">
            {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((x) => (
              <rect key={x} x={x} y="115" width="20" height="4" fill="#facc15" />
            ))}
          </g>

          {/* Blue Police Car trailing in distance */}
          <g className="animate-mkt-car-drive" style={{ animationDelay: '-0.5s' }}>
            <rect x="34" y="88" width="54" height="16" fill="#1d4ed8" stroke="#090d16" strokeWidth="1.5" />
            <rect x="46" y="79" width="28" height="10" fill="#e2e8f0" stroke="#090d16" strokeWidth="1.4" />
            <rect x="54" y="74" width="6" height="5" fill="#ef4444" />
            <rect x="60" y="74" width="6" height="5" fill="#38bdf8" />
            <rect x="40" y="100" width="12" height="12" fill="#111827" stroke="#9ca3af" strokeWidth="1.5" />
            <rect x="70" y="100" width="12" height="12" fill="#111827" stroke="#9ca3af" strokeWidth="1.5" />
          </g>

          {/* Red Supercar Hero */}
          <g className="animate-mkt-car-drive">
            <rect x="116" y="78" width="22" height="3" fill="#fca5a5" opacity="0.7" />
            <rect x="108" y="86" width="26" height="2" fill="#93c5fd" opacity="0.6" />
            <rect x="148" y="84" width="106" height="24" fill="#dc2626" stroke="#111" strokeWidth="2" />
            <rect x="172" y="66" width="54" height="19" fill="#ef4444" stroke="#111" strokeWidth="2" />
            <rect x="180" y="70" width="38" height="12" fill="#bae6fd" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="144" y="76" width="10" height="8" fill="#7f1d1d" stroke="#111" strokeWidth="1.5" />
            <rect x="246" y="90" width="8" height="8" fill="#fef08a" />
            <polygon points="254,94 316,84 316,108 254,99" fill="#fef08a" opacity="0.16" />
            <rect x="160" y="101" width="20" height="20" fill="#111827" stroke="#e2e8f0" strokeWidth="2" />
            <rect x="218" y="101" width="20" height="20" fill="#111827" stroke="#e2e8f0" strokeWidth="2" />
            <rect x="166" y="107" width="8" height="8" fill="#94a3b8" />
            <rect x="224" y="107" width="8" height="8" fill="#94a3b8" />
          </g>
        </svg>
      )}

      {modId === 'mod_luxury_cruise' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="seaSkyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#082f49" />
              <stop offset="60%" stopColor="#0e4f73" />
              <stop offset="100%" stopColor="#1e759c" />
            </linearGradient>
          </defs>
          <rect width="320" height="140" fill="url(#seaSkyGrad)" />
          <rect x="260" y="18" width="22" height="22" fill="#fde047" opacity="0.9" />

          {/* Rising Steam Puffs */}
          <g className="animate-mkt-puff-rise">
            <rect x="132" y="14" width="12" height="9" fill="#f1f5f9" opacity="0.85" />
            <rect x="162" y="10" width="14" height="10" fill="#e2e8f0" opacity="0.85" />
          </g>

          {/* Cruise Ship */}
          <g className="animate-mkt-ship-bob">
            {/* Funnels */}
            <rect x="132" y="24" width="13" height="16" fill="#f59e0b" stroke="#0f172a" strokeWidth="1.8" />
            <rect x="162" y="24" width="13" height="16" fill="#dc2626" stroke="#0f172a" strokeWidth="1.8" />
            {/* Upper Bridge & Decks */}
            <rect x="108" y="40" width="86" height="14" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            <rect x="92" y="54" width="120" height="16" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.8" />
            {[102, 118, 134, 150, 166, 182, 196].map((wx) => (
              <rect key={wx} x={wx} y="59" width="8" height="6" fill="#38bdf8" />
            ))}
            {/* Hull */}
            <polygon points="62,70 258,70 238,100 76,100" fill="#1e3a8a" stroke="#090d16" strokeWidth="2" />
            <rect x="70" y="70" width="180" height="8" fill="#f8fafc" />
            <rect x="76" y="78" width="166" height="5" fill="#ef4444" />
          </g>

          {/* Harbor Yacht Speedboat on Left */}
          <g className="animate-mkt-ship-bob" style={{ animationDelay: '-1.3s' }}>
            <polygon points="18,86 58,86 52,98 22,98" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="28" y="78" width="18" height="8" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.2" />
          </g>

          {/* Animated Ocean Waves */}
          <g className="animate-mkt-wave-slide">
            <rect x="-16" y="96" width="352" height="46" fill="#0369a1" />
            {[-10, 22, 54, 86, 118, 150, 182, 214, 246, 278, 310].map((wx, idx) => (
              <rect
                key={wx}
                x={wx}
                y={idx % 2 === 0 ? 93 : 97}
                width="24"
                height="6"
                fill="#7dd3fc"
              />
            ))}
          </g>
        </svg>
      )}

      {modId === 'mod_cyber_tech' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <rect width="320" height="140" fill="#090d1f" />
          {/* Cyber Grid Floor */}
          <rect x="0" y="98" width="320" height="42" fill="#0b152d" />
          <line x1="0" y1="106" x2="320" y2="106" stroke="#0891b2" strokeWidth="1.5" opacity="0.55" />
          <line x1="0" y1="120" x2="320" y2="120" stroke="#0891b2" strokeWidth="1.5" opacity="0.4" />
          {[30, 80, 130, 180, 230, 280].map((gx) => (
            <line key={gx} x1={gx} y1="98" x2={gx - 20} y2="140" stroke="#22d3ee" strokeWidth="1" opacity="0.35" />
          ))}

          {/* Glow Aura */}
          <rect x="118" y="24" width="84" height="72" fill="#06b6d4" opacity="0.18" className="animate-mkt-glow-pulse" />

          {/* Orbiting Chips */}
          <g className="animate-mkt-orbit-chip">
            <rect x="78" y="34" width="16" height="16" fill="#22d3ee" stroke="#083344" strokeWidth="2" />
            <rect x="226" y="66" width="16" height="16" fill="#a855f7" stroke="#2e1065" strokeWidth="2" />
            <rect x="242" y="26" width="10" height="10" fill="#38bdf8" />
          </g>

          {/* Central Quantum Core & Plasma Sword */}
          <g className="animate-mkt-float-slow">
            <rect x="132" y="32" width="56" height="56" fill="#0f172a" stroke="#22d3ee" strokeWidth="3" />
            <rect x="144" y="44" width="32" height="32" fill="#0891b2" stroke="#a5f3fc" strokeWidth="2" />
            <rect x="154" y="54" width="12" height="12" fill="#ecfeff" />
            {/* Plasma Sword */}
            <rect x="200" y="26" width="8" height="44" fill="#38bdf8" stroke="#ecfeff" strokeWidth="1.5" />
            <rect x="194" y="68" width="20" height="5" fill="#475569" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="201" y="73" width="6" height="10" fill="#a855f7" />
          </g>
        </svg>
      )}

      {modId === 'mod_dragon_flame' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="dragonSkyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1c0a0a" />
              <stop offset="100%" stopColor="#431407" />
            </linearGradient>
          </defs>
          <rect width="320" height="140" fill="url(#dragonSkyGrad)" />
          {/* Obsidian & Blaze Floor */}
          <rect x="0" y="100" width="320" height="40" fill="#1c1917" />
          <rect x="24" y="96" width="38" height="10" fill="#ea580c" />
          <rect x="140" y="98" width="44" height="8" fill="#f97316" />
          <rect x="252" y="96" width="42" height="10" fill="#dc2626" />

          {/* Rising Embers */}
          <g className="animate-mkt-ember-rise">
            <rect x="74" y="64" width="6" height="6" fill="#fb923c" />
            <rect x="122" y="48" width="5" height="5" fill="#fde047" />
            <rect x="214" y="56" width="6" height="6" fill="#f87171" />
            <rect x="256" y="42" width="5" height="5" fill="#fbbf24" />
          </g>

          {/* Dragon Crest & Ruby Gem */}
          <g className="animate-mkt-float-slow">
            <polygon points="158,20 184,48 158,84 132,48" fill="#dc2626" stroke="#fde047" strokeWidth="2.5" />
            <polygon points="158,31 172,48 158,70 144,48" fill="#f97316" />
            <rect x="154" y="44" width="8" height="10" fill="#fef08a" />
            {/* Side Obsidian Dragon Scale Cubes */}
            <rect x="86" y="44" width="28" height="28" fill="#292524" stroke="#f97316" strokeWidth="2" />
            <rect x="94" y="52" width="12" height="12" fill="#dc2626" />
            <rect x="206" y="44" width="28" height="28" fill="#292524" stroke="#f59e0b" strokeWidth="2" />
            <rect x="214" y="52" width="12" height="12" fill="#fbbf24" />
          </g>
        </svg>
      )}

      {modId === 'mod_japanese_zen' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="zenSkyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#3f2e3e" />
            </linearGradient>
          </defs>
          <rect width="320" height="140" fill="url(#zenSkyGrad)" />
          <rect x="228" y="20" width="30" height="30" fill="#fda4af" opacity="0.85" />
          <rect x="0" y="98" width="320" height="42" fill="#2d5a36" />
          <rect x="0" y="106" width="320" height="8" fill="#d6c08d" opacity="0.35" />

          {/* Bamboo Forest */}
          {[28, 48, 256, 278].map((bx) => (
            <g key={bx}>
              <rect x={bx} y="32" width="9" height="68" fill="#22c55e" stroke="#14532d" strokeWidth="1.5" />
              <rect x={bx} y="54" width="9" height="3" fill="#14532d" />
              <rect x={bx} y="76" width="9" height="3" fill="#14532d" />
            </g>
          ))}

          {/* Torii Shrine Gate */}
          <g className="animate-mkt-float-slow">
            <rect x="104" y="26" width="112" height="11" fill="#dc2626" stroke="#18181b" strokeWidth="2" />
            <rect x="116" y="42" width="88" height="8" fill="#b91c1c" stroke="#18181b" strokeWidth="1.8" />
            <rect x="122" y="37" width="12" height="63" fill="#dc2626" stroke="#18181b" strokeWidth="2" />
            <rect x="186" y="37" width="12" height="63" fill="#dc2626" stroke="#18181b" strokeWidth="2" />
            <rect x="152" y="37" width="16" height="13" fill="#fbbf24" stroke="#18181b" strokeWidth="1.5" />
          </g>

          {/* Drifting Sakura Petals */}
          <g className="animate-mkt-petal-a">
            <rect x="86" y="32" width="7" height="5" fill="#f9a8d4" />
            <rect x="164" y="54" width="6" height="5" fill="#fbcfe8" />
            <rect x="220" y="38" width="7" height="5" fill="#f472b6" />
          </g>
          <g className="animate-mkt-petal-b">
            <rect x="138" y="28" width="6" height="5" fill="#f9a8d4" />
            <rect x="200" y="60" width="6" height="5" fill="#fbcfe8" />
          </g>
        </svg>
      )}

      {modId === 'mod_atlantis_abyss' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="abyssGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#071e36" />
              <stop offset="100%" stopColor="#0c4a6e" />
            </linearGradient>
          </defs>
          <rect width="320" height="140" fill="url(#abyssGrad)" />
          <rect x="0" y="102" width="320" height="38" fill="#0e5b7d" />
          {/* Underwater Ruins & Coral */}
          <rect x="34" y="62" width="16" height="42" fill="#0f766e" stroke="#042f2e" strokeWidth="1.5" />
          <rect x="266" y="56" width="16" height="48" fill="#0f766e" stroke="#042f2e" strokeWidth="1.5" />
          <rect x="64" y="88" width="20" height="16" fill="#ec4899" stroke="#111" strokeWidth="1.5" />
          <rect x="228" y="86" width="22" height="18" fill="#22d3ee" stroke="#111" strokeWidth="1.5" />

          {/* Bubbles */}
          <g className="animate-mkt-bubble-rise">
            <rect x="90" y="58" width="6" height="6" fill="#bae6fd" />
            <rect x="196" y="48" width="7" height="7" fill="#7dd3fc" />
            <rect x="242" y="64" width="5" height="5" fill="#e0f2fe" />
          </g>

          {/* Poseidon Trident */}
          <g className="animate-mkt-ship-bob">
            <rect x="155" y="34" width="10" height="68" fill="#38bdf8" stroke="#082f49" strokeWidth="2" />
            <rect x="134" y="38" width="52" height="9" fill="#7dd3fc" stroke="#082f49" strokeWidth="2" />
            <rect x="134" y="16" width="10" height="24" fill="#bae6fd" stroke="#082f49" strokeWidth="2" />
            <rect x="155" y="12" width="10" height="28" fill="#e0f2fe" stroke="#082f49" strokeWidth="2" />
            <rect x="176" y="16" width="10" height="24" fill="#bae6fd" stroke="#082f49" strokeWidth="2" />
            <rect x="152" y="42" width="16" height="10" fill="#fbbf24" stroke="#082f49" strokeWidth="1.5" />
          </g>
        </svg>
      )}

      {modId === 'mod_amusement_park' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="parkGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e1035" />
              <stop offset="100%" stopColor="#4c1d95" />
            </linearGradient>
          </defs>
          <rect width="320" height="140" fill="url(#parkGrad)" />
          {/* Speed Track Floor */}
          <rect x="0" y="100" width="320" height="40" fill="#0f172a" />
          <g className="animate-mkt-road-scroll">
            {[10, 56, 102, 148, 194, 240, 286, 332].map((cx) => (
              <g key={cx}>
                <rect x={cx} y="114" width="22" height="6" fill="#22d3ee" />
                <rect x={cx + 8} y="108" width="10" height="4" fill="#facc15" />
              </g>
            ))}
          </g>
          {/* Floating Confetti */}
          <g className="animate-mkt-ember-rise">
            <rect x="44" y="34" width="7" height="7" fill="#facc15" />
            <rect x="116" y="22" width="6" height="6" fill="#ec4899" />
            <rect x="218" y="28" width="7" height="7" fill="#4ade80" />
            <rect x="276" y="40" width="6" height="6" fill="#38bdf8" />
          </g>
          {/* Bounce Pad & Bumper Kart */}
          <rect x="42" y="74" width="34" height="28" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          <rect x="42" y="68" width="34" height="9" fill="#ef4444" stroke="#facc15" strokeWidth="2" />
          <rect x="242" y="68" width="32" height="32" fill="#fffbeb" stroke="#f59e0b" strokeWidth="2" />
          <rect x="250" y="76" width="6" height="6" fill="#ec4899" />
          <rect x="262" y="84" width="6" height="6" fill="#3b82f6" />
          <g className="animate-mkt-car-drive">
            <rect x="114" y="78" width="84" height="18" fill="#1e293b" stroke="#090d16" strokeWidth="2" />
            <rect x="122" y="62" width="68" height="20" fill="#ec4899" stroke="#111" strokeWidth="2" />
            <rect x="148" y="62" width="16" height="20" fill="#facc15" />
            <rect x="174" y="38" width="4" height="28" fill="#facc15" />
            <rect x="171" y="32" width="10" height="10" fill="#fef08a" />
            <rect x="124" y="90" width="16" height="16" fill="#111827" stroke="#e2e8f0" strokeWidth="2" />
            <rect x="174" y="90" width="16" height="16" fill="#111827" stroke="#e2e8f0" strokeWidth="2" />
          </g>
        </svg>
      )}

      {modId === 'mod_space_galaxy' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="spaceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#050414" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
          </defs>
          <rect width="320" height="140" fill="url(#spaceGrad)" />
          {/* Moon Cheese Terrain */}
          <rect x="0" y="102" width="320" height="38" fill="#e5d388" />
          <rect x="24" y="110" width="22" height="10" fill="#b79e43" />
          <rect x="190" y="116" width="26" height="10" fill="#9c832f" />
          <rect x="272" y="108" width="18" height="8" fill="#b79e43" />
          {/* Twinkling Stars */}
          <g className="animate-mkt-glow-pulse">
            <rect x="28" y="20" width="5" height="5" fill="#ffffff" />
            <rect x="88" y="42" width="4" height="4" fill="#38bdf8" />
            <rect x="150" y="18" width="5" height="5" fill="#f0abfc" />
            <rect x="242" y="26" width="6" height="6" fill="#fef08a" />
            <rect x="288" y="48" width="4" height="4" fill="#c084fc" />
          </g>
          {/* Floating Starlight Prism & 6-Wheel Rover */}
          <g className="animate-mkt-float-slow">
            <polygon points="84,26 106,48 84,70 62,48" fill="#a855f7" stroke="#f0abfc" strokeWidth="2" />
            <rect x="76" y="40" width="16" height="16" fill="#38bdf8" />
            <rect x="248" y="34" width="10" height="52" fill="#e879f9" stroke="#ffffff" strokeWidth="1.5" />
            <rect x="242" y="84" width="22" height="6" fill="#cbd5e1" />
          </g>
          <g className="animate-mkt-car-drive">
            <rect x="128" y="78" width="84" height="18" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2" />
            <rect x="136" y="64" width="34" height="16" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.5" />
            <rect x="174" y="72" width="32" height="6" fill="#facc15" />
            <rect x="192" y="54" width="14" height="10" fill="#facc15" stroke="#0f172a" strokeWidth="1.2" />
            <rect x="132" y="92" width="14" height="14" fill="#334155" stroke="#e2e8f0" strokeWidth="1.5" />
            <rect x="162" y="92" width="14" height="14" fill="#334155" stroke="#e2e8f0" strokeWidth="1.5" />
            <rect x="192" y="92" width="14" height="14" fill="#334155" stroke="#e2e8f0" strokeWidth="1.5" />
          </g>
        </svg>
      )}

      {modId === 'mod_arcane_magic' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="arcaneGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#140926" />
              <stop offset="100%" stopColor="#2e1065" />
            </linearGradient>
          </defs>
          <rect width="320" height="140" fill="url(#arcaneGrad)" />
          <rect x="0" y="102" width="320" height="38" fill="#1e1035" />
          {/* Arcane Rune Pillar & Healing Crystal */}
          <rect x="38" y="64" width="36" height="38" fill="#3b0764" stroke="#c084fc" strokeWidth="2" />
          <rect x="48" y="74" width="16" height="16" fill="#e879f9" />
          <rect x="242" y="64" width="36" height="38" fill="#064e3b" stroke="#34d399" strokeWidth="2" />
          <rect x="256" y="72" width="8" height="22" fill="#d1fae5" />
          <rect x="249" y="79" width="22" height="8" fill="#d1fae5" />
          {/* Glow Aura */}
          <rect x="116" y="24" width="88" height="64" fill="#a855f7" opacity="0.2" className="animate-mkt-glow-pulse" />
          {/* Orbiting Mana & Sparks */}
          <g className="animate-mkt-orbit-chip">
            <rect x="92" y="34" width="12" height="12" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />
            <rect x="214" y="42" width="12" height="12" fill="#e879f9" stroke="#fdf4ff" strokeWidth="1.5" />
          </g>
          {/* Flying Magic Broom */}
          <g className="animate-mkt-float-slow">
            <rect x="114" y="56" width="86" height="8" fill="#78350f" stroke="#111" strokeWidth="1.5" />
            <rect x="182" y="52" width="10" height="16" fill="#c084fc" />
            <rect x="192" y="48" width="26" height="24" fill="#facc15" stroke="#78350f" strokeWidth="1.5" />
            <rect x="108" y="50" width="12" height="12" fill="#e879f9" stroke="#ffffff" strokeWidth="1.5" />
          </g>
        </svg>
      )}

      {modId === 'mod_candy_kingdom' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <defs>
            <linearGradient id="candyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b102d" />
              <stop offset="100%" stopColor="#701a4f" />
            </linearGradient>
          </defs>
          <rect width="320" height="140" fill="url(#candyGrad)" />
          {/* Strawberry Wafer & Marshmallow Floor */}
          <rect x="0" y="100" width="320" height="40" fill="#f472b6" />
          <rect x="0" y="110" width="320" height="8" fill="#fef3c7" />
          <rect x="0" y="126" width="320" height="8" fill="#fbcfe8" />
          {/* Rainbow Sugar Cubes */}
          <rect x="34" y="64" width="34" height="36" fill="#fb7185" stroke="#ffffff" strokeWidth="1.5" />
          <rect x="34" y="76" width="34" height="12" fill="#facc15" />
          <rect x="34" y="88" width="34" height="12" fill="#38bdf8" />
          <rect x="248" y="66" width="38" height="34" fill="#fff1f2" stroke="#fbcfe8" strokeWidth="2" />
          {/* Floating Lollipop & Candy Cane Hammer */}
          <g className="animate-mkt-float-slow">
            <rect x="156" y="64" width="8" height="36" fill="#ffffff" stroke="#831843" strokeWidth="1.5" />
            <rect x="134" y="22" width="52" height="44" fill="#ec4899" stroke="#831843" strokeWidth="2" />
            <rect x="140" y="28" width="40" height="8" fill="#fef08a" />
            <rect x="140" y="36" width="40" height="8" fill="#4ade80" />
            <rect x="140" y="44" width="40" height="8" fill="#38bdf8" />
            <rect x="140" y="52" width="40" height="8" fill="#fb7185" />
            {/* Candy Cane Hammer */}
            <rect x="96" y="40" width="26" height="16" fill="#f43f5e" stroke="#ffffff" strokeWidth="2" />
            <rect x="106" y="56" width="7" height="36" fill="#ffffff" stroke="#881337" strokeWidth="1.2" />
          </g>
        </svg>
      )}

      {modId === 'mod_steampunk_clockwork' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <rect width="320" height="140" fill="#231206" />
          <rect x="0" y="100" width="320" height="40" fill="#78350f" />
          <g className="animate-mkt-puff-rise">
            <rect x="44" y="26" width="16" height="11" fill="#e2e8f0" opacity="0.85" />
            <rect x="244" y="20" width="18" height="12" fill="#cbd5e1" opacity="0.8" />
          </g>
          <rect x="36" y="56" width="34" height="44" fill="#b45309" stroke="#fbbf24" strokeWidth="2" />
          <rect x="236" y="56" width="34" height="44" fill="#b45309" stroke="#fbbf24" strokeWidth="2" />
          <g className="animate-mkt-float-slow">
            <rect x="128" y="34" width="64" height="58" fill="#d97706" stroke="#fde047" strokeWidth="2.5" />
            <rect x="142" y="46" width="36" height="34" fill="#451a03" />
            <rect x="152" y="54" width="16" height="16" fill="#fde047" />
          </g>
        </svg>
      )}

      {modId === 'mod_frost_viking' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <rect width="320" height="140" fill="#08243a" />
          <rect x="0" y="98" width="320" height="42" fill="#0284c7" />
          <rect x="28" y="46" width="34" height="52" fill="#7dd3fc" stroke="#e0f2fe" strokeWidth="2" />
          <rect x="256" y="46" width="34" height="52" fill="#7dd3fc" stroke="#e0f2fe" strokeWidth="2" />
          <g className="animate-mkt-float-slow">
            <rect x="130" y="32" width="60" height="54" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2.5" />
            <rect x="144" y="44" width="32" height="28" fill="#bae6fd" />
            <rect x="118" y="24" width="12" height="18" fill="#f8fafc" />
            <rect x="190" y="24" width="12" height="18" fill="#f8fafc" />
          </g>
        </svg>
      )}

      {modId === 'mod_jurassic_dino' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <rect width="320" height="140" fill="#2a1908" />
          <rect x="0" y="100" width="320" height="40" fill="#57534e" />
          <rect x="34" y="64" width="42" height="36" fill="#d6c69c" stroke="#78716c" strokeWidth="2" />
          <rect x="244" y="64" width="42" height="36" fill="#292524" stroke="#ea580c" strokeWidth="2" />
          <g className="animate-mkt-float-slow">
            <rect x="128" y="30" width="64" height="56" fill="#f59e0b" stroke="#fde047" strokeWidth="2.5" />
            <rect x="140" y="42" width="40" height="32" fill="#fbbf24" />
            <rect x="154" y="52" width="12" height="10" fill="#451a03" />
          </g>
        </svg>
      )}

      {modId === 'mod_pirate_treasure' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <rect width="320" height="140" fill="#1e1307" />
          <rect x="0" y="100" width="320" height="40" fill="#0369a1" />
          <g className="animate-mkt-float-slow">
            <rect x="116" y="44" width="88" height="48" fill="#92400e" stroke="#fbbf24" strokeWidth="2.5" />
            <rect x="116" y="62" width="88" height="7" fill="#f59e0b" />
            <rect x="152" y="58" width="16" height="16" fill="#fde047" />
            <rect x="132" y="28" width="14" height="14" fill="#fde047" />
            <rect x="154" y="24" width="14" height="18" fill="#10b981" />
            <rect x="176" y="30" width="12" height="12" fill="#ef4444" />
          </g>
        </svg>
      )}

      {modId === 'mod_pharaoh_pyramid' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <rect width="320" height="140" fill="#2a1d08" />
          <rect x="0" y="102" width="320" height="38" fill="#d4b472" />
          <polygon points="160,18 242,102 78,102" fill="#e6cc8f" stroke="#f59e0b" strokeWidth="2.5" />
          <polygon points="160,18 182,42 138,42" fill="#fbbf24" />
          <rect x="148" y="64" width="24" height="24" fill="#1d4ed8" stroke="#fde047" strokeWidth="2" />
        </svg>
      )}

      {modId === 'mod_bamboo_panda' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <rect width="320" height="140" fill="#0d291a" />
          <rect x="0" y="100" width="320" height="40" fill="#15803d" />
          {[32, 54, 258, 278].map((bx) => (
            <rect key={bx} x={bx} y="24" width="10" height="76" fill="#4ade80" stroke="#14532d" strokeWidth="1.5" />
          ))}
          <g className="animate-mkt-float-slow">
            <rect x="122" y="22" width="18" height="18" fill="#111827" />
            <rect x="180" y="22" width="18" height="18" fill="#111827" />
            <rect x="126" y="30" width="68" height="58" fill="#f8fafc" stroke="#111827" strokeWidth="2" />
            <rect x="136" y="46" width="15" height="15" fill="#111827" />
            <rect x="169" y="46" width="15" height="15" fill="#111827" />
            <rect x="141" y="51" width="5" height="5" fill="#ffffff" />
            <rect x="174" y="51" width="5" height="5" fill="#ffffff" />
            <rect x="154" y="66" width="12" height="7" fill="#111827" />
          </g>
        </svg>
      )}

      {modId === 'mod_spooky_halloween' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <rect width="320" height="140" fill="#180d29" />
          <rect x="0" y="100" width="320" height="40" fill="#3b0764" />
          <rect x="38" y="62" width="32" height="38" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <rect x="250" y="62" width="32" height="38" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <g className="animate-mkt-float-slow">
            <rect x="154" y="20" width="12" height="14" fill="#22c55e" />
            <rect x="124" y="34" width="72" height="54" fill="#ea580c" stroke="#18181b" strokeWidth="2.5" />
            <rect x="138" y="48" width="12" height="12" fill="#fef08a" />
            <rect x="170" y="48" width="12" height="12" fill="#fef08a" />
            <rect x="140" y="70" width="40" height="8" fill="#fef08a" />
          </g>
        </svg>
      )}

      {modId === 'mod_honeybee_apiary' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <rect width="320" height="140" fill="#291a04" />
          <rect x="0" y="100" width="320" height="40" fill="#eab308" />
          <rect x="38" y="60" width="36" height="40" fill="#f59e0b" stroke="#fbbf24" strokeWidth="2" />
          <rect x="246" y="60" width="36" height="40" fill="#f59e0b" stroke="#fbbf24" strokeWidth="2" />
          <g className="animate-mkt-float-slow">
            <rect x="124" y="44" width="72" height="46" fill="#facc15" stroke="#451a03" strokeWidth="2.5" />
            <rect x="140" y="44" width="10" height="46" fill="#451a03" />
            <rect x="170" y="44" width="10" height="46" fill="#451a03" />
            <rect x="140" y="24" width="40" height="20" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="2" />
          </g>
        </svg>
      )}

      {modId === 'mod_thunder_storm' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <rect width="320" height="140" fill="#09152b" />
          <rect x="0" y="102" width="320" height="38" fill="#1e293b" />
          <rect x="34" y="54" width="30" height="48" fill="#f8fafc" stroke="#fbbf24" strokeWidth="2" />
          <rect x="256" y="54" width="30" height="48" fill="#f8fafc" stroke="#fbbf24" strokeWidth="2" />
          <rect x="104" y="22" width="112" height="26" fill="#94a3b8" />
          <g className="animate-mkt-glow-pulse">
            <polygon points="168,48 144,82 162,82 152,114 186,74 166,74" fill="#fde047" stroke="#38bdf8" strokeWidth="2" />
          </g>
        </svg>
      )}

      {modId === 'mod_crystal_geode' && (
        <svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
          <rect width="320" height="140" fill="#1f0a2e" />
          <rect x="0" y="100" width="320" height="40" fill="#27272a" />
          <rect x="38" y="64" width="34" height="36" fill="#fbcfe8" stroke="#ec4899" strokeWidth="2" />
          <rect x="248" y="64" width="34" height="36" fill="#f472b6" stroke="#fbcfe8" strokeWidth="2" />
          <g className="animate-mkt-float-slow">
            <polygon points="160,18 196,56 160,94 124,56" fill="#a855f7" stroke="#f9a8d4" strokeWidth="2.5" />
            <polygon points="160,30 180,56 160,82 140,56" fill="#f472b6" />
            <rect x="154" y="50" width="12" height="12" fill="#ffffff" />
          </g>
        </svg>
      )}
    </div>
  );
};
