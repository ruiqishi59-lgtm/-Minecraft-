import React from 'react';
import { ACHIEVEMENT_RARITY_META, AchievementDefinition } from '../game/achievements';
import { Lock } from 'lucide-react';

interface AchievementBadgeEmblemProps {
  achievement: AchievementDefinition;
  unlocked: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'toast';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AchievementBadgeEmblemProps['size']>, string> = {
  xs: 'w-9 h-9',
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
  toast: 'w-12 h-12'
};

const renderMotif = (id: string, unlocked: boolean, accent: string, highlight: string) => {
  const main = unlocked ? highlight : '#4b5563';
  const secondary = unlocked ? accent : '#374151';
  const dark = '#111827';

  switch (id) {
    case 'enter_world':
      return (
        <g>
          <polygon points="32,16 42,32 32,48 22,32" fill={secondary} stroke={dark} strokeWidth="2" />
          <polygon points="32,19 37,32 32,32 27,32" fill="#ef4444" />
          <polygon points="32,45 37,32 32,32 27,32" fill="#f8fafc" />
        </g>
      );
    case 'get_wood':
      return (
        <g>
          <rect x="20" y="20" width="24" height="24" fill="#7c4d25" stroke={dark} strokeWidth="2" />
          <rect x="24" y="24" width="16" height="16" fill="#c28e5c" />
          <rect x="28" y="28" width="8" height="8" fill="#8f5c30" />
        </g>
      );
    case 'craft_planks':
      return (
        <g>
          <rect x="18" y="20" width="28" height="24" fill="#c68f4f" stroke={dark} strokeWidth="2" />
          <line x1="18" y1="28" x2="46" y2="28" stroke="#6b4420" strokeWidth="2" />
          <line x1="18" y1="36" x2="46" y2="36" stroke="#6b4420" strokeWidth="2" />
        </g>
      );
    case 'craft_table':
      return (
        <g>
          <rect x="18" y="20" width="28" height="26" fill="#9a6432" stroke={dark} strokeWidth="2" />
          <rect x="20" y="22" width="24" height="7" fill="#c68f4f" />
          <rect x="23" y="24" width="5" height="3" fill="#475569" />
          <rect x="31" y="24" width="5" height="3" fill="#475569" />
          <rect x="24" y="33" width="16" height="9" fill="#7c4d25" />
        </g>
      );
    case 'first_build':
    case 'builder_apprentice':
    case 'master_architect':
      return (
        <g>
          <rect x="17" y="31" width="14" height="12" fill={secondary} stroke={dark} strokeWidth="1.8" />
          <rect x="33" y="31" width="14" height="12" fill={secondary} stroke={dark} strokeWidth="1.8" />
          <rect x="25" y="19" width="14" height="12" fill={main} stroke={dark} strokeWidth="1.8" />
          {id === 'master_architect' && (
            <polygon points="32,12 37,18 27,18" fill="#fef08a" stroke={dark} strokeWidth="1.4" />
          )}
        </g>
      );
    case 'light_bearer':
      return (
        <g>
          <rect x="28" y="26" width="8" height="20" fill="#7c4d25" stroke={dark} strokeWidth="1.8" />
          <rect x="27" y="17" width="10" height="10" fill={unlocked ? '#fbbf24' : '#6b7280'} stroke={dark} strokeWidth="1.6" />
          <rect x="29" y="19" width="6" height="6" fill={unlocked ? '#fef9c3' : '#9ca3af'} />
        </g>
      );
    case 'home_sweet_home':
      return (
        <g>
          <polygon points="32,16 49,30 15,30" fill={unlocked ? '#dc2626' : '#4b5563'} stroke={dark} strokeWidth="1.8" />
          <rect x="20" y="30" width="24" height="16" fill="#d6b283" stroke={dark} strokeWidth="1.8" />
          <rect x="28" y="35" width="8" height="11" fill="#7c4d25" stroke={dark} strokeWidth="1.4" />
        </g>
      );
    case 'eat_first_meal':
    case 'gourmet_explorer':
      return (
        <g>
          <rect x="29" y="16" width="4" height="6" fill="#6b4420" />
          <rect x="33" y="16" width="6" height="4" fill="#4ade80" />
          <rect x="21" y="22" width="22" height="21" fill={unlocked ? '#ef4444' : '#4b5563'} stroke={dark} strokeWidth="2" />
          <rect x="25" y="26" width="5" height="6" fill={unlocked ? '#fca5a5' : '#6b7280'} />
        </g>
      );
    case 'craft_wood_pickaxe':
    case 'craft_stone_pickaxe':
      return (
        <g>
          <rect x="20" y="19" width="24" height="7" fill={id === 'craft_wood_pickaxe' ? '#b87d43' : main} stroke={dark} strokeWidth="1.8" />
          <rect x="17" y="24" width="6" height="7" fill={id === 'craft_wood_pickaxe' ? '#9c6530' : secondary} stroke={dark} strokeWidth="1.6" />
          <rect x="41" y="24" width="6" height="7" fill={id === 'craft_wood_pickaxe' ? '#9c6530' : secondary} stroke={dark} strokeWidth="1.6" />
          <rect x="29" y="25" width="6" height="21" fill="#7c4d25" stroke={dark} strokeWidth="1.8" />
        </g>
      );
    case 'mine_stone':
      return (
        <g>
          <rect x="18" y="20" width="28" height="24" fill="#64748b" stroke={dark} strokeWidth="2" />
          <rect x="22" y="24" width="8" height="7" fill="#94a3b8" />
          <rect x="32" y="31" width="9" height="8" fill="#475569" />
        </g>
      );
    case 'craft_furnace':
      return (
        <g>
          <rect x="18" y="19" width="28" height="26" fill="#52525b" stroke={dark} strokeWidth="2" />
          <rect x="23" y="24" width="18" height="6" fill="#27272a" />
          <rect x="24" y="34" width="16" height="9" fill={unlocked ? '#f97316' : '#3f3f46'} stroke={dark} strokeWidth="1.4" />
          <rect x="28" y="36" width="8" height="5" fill={unlocked ? '#fde047' : '#52525b'} />
        </g>
      );
    case 'craft_chest':
      return (
        <g>
          <rect x="18" y="21" width="28" height="23" fill="#b46928" stroke={dark} strokeWidth="2" />
          <line x1="18" y1="30" x2="46" y2="30" stroke={dark} strokeWidth="2" />
          <rect x="29" y="27" width="6" height="7" fill={unlocked ? '#e2e8f0' : '#6b7280'} stroke={dark} strokeWidth="1.4" />
        </g>
      );
    case 'craft_sword':
    case 'monster_hunter':
    case 'veteran_slayer':
      return (
        <g>
          <polygon points="32,14 37,20 35,36 29,36 27,20" fill={main} stroke={dark} strokeWidth="1.8" />
          <rect x="23" y="36" width="18" height="4" fill={secondary} stroke={dark} strokeWidth="1.5" />
          <rect x="29" y="40" width="6" height="8" fill="#7c4d25" stroke={dark} strokeWidth="1.5" />
        </g>
      );
    case 'mine_coal':
      return (
        <g>
          <rect x="18" y="20" width="28" height="24" fill="#64748b" stroke={dark} strokeWidth="2" />
          <rect x="22" y="24" width="7" height="6" fill="#0f172a" />
          <rect x="34" y="26" width="7" height="6" fill="#0f172a" />
          <rect x="27" y="34" width="8" height="6" fill="#0f172a" />
        </g>
      );
    case 'mine_iron':
      return (
        <g>
          <rect x="18" y="20" width="28" height="24" fill="#64748b" stroke={dark} strokeWidth="2" />
          <rect x="22" y="24" width="8" height="6" fill="#fdba74" />
          <rect x="34" y="31" width="8" height="7" fill="#fb923c" />
        </g>
      );
    case 'mine_diamond':
      return (
        <g>
          <polygon points="32,16 46,29 32,48 18,29" fill={unlocked ? '#22d3ee' : '#4b5563'} stroke={dark} strokeWidth="2" />
          <polygon points="32,21 40,29 32,42 24,29" fill={unlocked ? '#a5f3fc' : '#6b7280'} />
        </g>
      );
    case 'mine_obsidian':
      return (
        <g>
          <rect x="18" y="20" width="28" height="24" fill="#1e1b4b" stroke={dark} strokeWidth="2" />
          <rect x="22" y="24" width="9" height="8" fill={unlocked ? '#7e22ce' : '#374151'} />
          <rect x="33" y="32" width="9" height="8" fill={unlocked ? '#a855f7' : '#4b5563'} />
        </g>
      );
    case 'night_survivor':
      return (
        <g>
          <rect x="17" y="34" width="30" height="10" fill="#1e293b" stroke={dark} strokeWidth="1.6" />
          <circle cx="32" cy="30" r="9" fill={unlocked ? '#fbbf24' : '#6b7280'} stroke={dark} strokeWidth="1.8" />
          <rect x="18" y="34" width="28" height="10" fill={unlocked ? '#f97316' : '#374151'} opacity="0.65" />
        </g>
      );
    case 'sea_voyager':
      return (
        <g>
          <rect x="30" y="16" width="4" height="20" fill="#e2e8f0" stroke={dark} strokeWidth="1.4" />
          <polygon points="34,17 45,27 34,30" fill="#38bdf8" stroke={dark} strokeWidth="1.4" />
          <polygon points="16,33 48,33 43,43 21,43" fill="#b46928" stroke={dark} strokeWidth="1.8" />
          <rect x="16" y="42" width="32" height="4" fill="#0ea5e9" />
        </g>
      );
    case 'speed_racer':
      return (
        <g>
          <rect x="16" y="28" width="32" height="10" fill={unlocked ? '#ef4444' : '#4b5563'} stroke={dark} strokeWidth="1.8" />
          <rect x="22" y="21" width="18" height="8" fill={unlocked ? '#93c5fd' : '#6b7280'} stroke={dark} strokeWidth="1.5" />
          <rect x="19" y="35" width="8" height="8" fill="#111827" stroke="#e2e8f0" strokeWidth="1.5" />
          <rect x="37" y="35" width="8" height="8" fill="#111827" stroke="#e2e8f0" strokeWidth="1.5" />
        </g>
      );
    case 'villager_trade':
      return (
        <g>
          <polygon points="32,16 44,28 32,48 20,28" fill={unlocked ? '#22c55e' : '#4b5563'} stroke={dark} strokeWidth="2" />
          <polygon points="32,21 39,28 32,41 25,28" fill={unlocked ? '#86efac' : '#6b7280'} />
        </g>
      );
    case 'visit_heaven':
      return (
        <g>
          <rect x="17" y="29" width="30" height="11" fill={unlocked ? '#e0f2fe' : '#4b5563'} stroke={dark} strokeWidth="1.8" />
          <rect x="22" y="21" width="20" height="10" fill={unlocked ? '#bae6fd' : '#6b7280'} stroke={dark} strokeWidth="1.8" />
          <rect x="28" y="16" width="8" height="6" fill={unlocked ? '#fef08a' : '#6b7280'} />
        </g>
      );
    case 'slay_seraphim':
      return (
        <g>
          <polygon points="17,36 17,20 25,27 32,16 39,27 47,20 47,36" fill={unlocked ? '#facc15' : '#4b5563'} stroke={dark} strokeWidth="2" />
          <rect x="17" y="36" width="30" height="7" fill={unlocked ? '#c084fc' : '#374151'} stroke={dark} strokeWidth="1.8" />
          <rect x="29" y="27" width="6" height="6" fill={unlocked ? '#38bdf8' : '#6b7280'} />
        </g>
      );
    default:
      return (
        <g>
          <rect x="22" y="22" width="20" height="20" fill={secondary} stroke={dark} strokeWidth="2" />
        </g>
      );
  }
};

export const AchievementBadgeEmblem: React.FC<AchievementBadgeEmblemProps> = ({
  achievement,
  unlocked,
  size = 'md',
  className = ''
}) => {
  const rarityMeta = ACHIEVEMENT_RARITY_META[achievement.rarity];
  const outerBorder = unlocked ? rarityMeta.frameHex : '#2a2c30';
  const innerBg = unlocked ? rarityMeta.bgHex : '#141517';
  const highLight = unlocked ? rarityMeta.highlightHex : '#3e4147';
  const hasHighTierGlow =
    unlocked && (achievement.rarity === 'gold' || achievement.rarity === 'diamond' || achievement.rarity === 'mythic');

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.65)]">
        {/* Shield Outer Silhouette */}
        <polygon
          points="32,3 57,12 57,38 32,60 7,38 7,12"
          fill="#090a0c"
        />
        {/* Metallic Rarity Rim */}
        <polygon
          points="32,6 54,14 54,36 32,57 10,36 10,14"
          fill={outerBorder}
        />
        {/* Top Bevel Highlight */}
        <polyline
          points="10,36 10,14 32,6 54,14"
          fill="none"
          stroke={highLight}
          strokeWidth="2"
        />
        {/* Inner Recessed Crest Plate */}
        <polygon
          points="32,10 50,17 50,35 32,52 14,35 14,17"
          fill={innerBg}
          stroke="#090a0c"
          strokeWidth="1.5"
        />

        {/* High Tier Subtle Pulse Aura */}
        {hasHighTierGlow && (
          <polygon
            points="32,12 47,18 47,34 32,49 17,34 17,18"
            fill={rarityMeta.frameHex}
            opacity="0.18"
            className="animate-mkt-glow-pulse"
          />
        )}

        {/* Motif Illustration */}
        <g opacity={unlocked ? 1 : 0.45}>
          {renderMotif(achievement.id, unlocked, rarityMeta.frameHex, rarityMeta.highlightHex)}
        </g>
      </svg>

      {!unlocked && (
        <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center border border-black bg-[#26282c] text-stone-400">
          <Lock className="h-3 w-3" />
        </span>
      )}
    </div>
  );
};
