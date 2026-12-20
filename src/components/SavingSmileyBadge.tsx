import React, { useMemo } from 'react';
import { FestivalId, getCurrentFestivalInfo } from '../game/festivals';
import { useTr } from '../i18nContext';

interface SavingSmileyBadgeProps {
  status?: 'saving' | 'saved';
  className?: string;
}

const FestivalHatLayer: React.FC<{ festivalId: FestivalId }> = ({ festivalId }) => {
  switch (festivalId) {
    case 'christmas':
      return (
        <g>
          {/* Santa Hat */}
          <polygon points="16,21 31,5 48,21" fill="#dc2626" stroke="#111827" strokeWidth="1.5" />
          <polygon points="24,18 32,7 41,18" fill="#ef4444" />
          <rect x="44" y="9" width="7" height="7" fill="#ffffff" stroke="#111827" strokeWidth="1.2" />
          <rect x="14" y="19" width="36" height="6" fill="#f8fafc" stroke="#111827" strokeWidth="1.5" />
          <rect x="17" y="20" width="12" height="2" fill="#e2e8f0" />
        </g>
      );
    case 'halloween':
      return (
        <g>
          {/* Witch / Spooky Wizard Hat */}
          <polygon points="21,20 33,4 44,20" fill="#3b0764" stroke="#111827" strokeWidth="1.5" />
          <rect x="20" y="17" width="24" height="4" fill="#f97316" stroke="#111827" strokeWidth="1.1" />
          <rect x="29" y="17" width="6" height="4" fill="#facc15" />
          <rect x="11" y="20" width="42" height="5" fill="#2e1065" stroke="#111827" strokeWidth="1.5" />
        </g>
      );
    case 'lunar_new_year':
      return (
        <g>
          {/* Imperial Crimson & Gold Melon Cap (瓜皮帽) */}
          <rect x="29" y="7" width="6" height="5" fill="#dc2626" stroke="#111827" strokeWidth="1.2" />
          <path d="M16 22 L20 12 L44 12 L48 22 Z" fill="#b91c1c" stroke="#111827" strokeWidth="1.5" />
          <rect x="24" y="13" width="16" height="4" fill="#dc2626" />
          <rect x="15" y="19" width="34" height="5" fill="#facc15" stroke="#111827" strokeWidth="1.4" />
          <rect x="29" y="18" width="6" height="6" fill="#fef08a" stroke="#78350f" strokeWidth="1" />
        </g>
      );
    case 'new_year':
      return (
        <g>
          {/* Festive Party Cone Hat */}
          <polygon points="18,22 32,4 46,22" fill="#4f46e5" stroke="#111827" strokeWidth="1.5" />
          <polygon points="24,18 32,7 40,18" fill="#ec4899" />
          <rect x="21" y="17" width="22" height="3" fill="#facc15" />
          <rect x="29" y="2" width="6" height="6" fill="#fef08a" stroke="#111827" strokeWidth="1.1" />
          <rect x="15" y="20" width="34" height="4" fill="#fbbf24" stroke="#111827" strokeWidth="1.4" />
        </g>
      );
    case 'lantern_valentine':
      return (
        <g>
          {/* Romantic Pink Beret with Heart */}
          <rect x="16" y="12" width="32" height="10" fill="#db2777" stroke="#111827" strokeWidth="1.5" />
          <rect x="14" y="19" width="36" height="4" fill="#be185d" stroke="#111827" strokeWidth="1.3" />
          <rect x="28" y="9" width="8" height="3" fill="#f472b6" stroke="#111827" strokeWidth="1" />
          {/* Pixel Heart Emblem */}
          <rect x="28" y="14" width="3" height="3" fill="#fecdd3" />
          <rect x="33" y="14" width="3" height="3" fill="#fecdd3" />
          <rect x="29" y="16" width="6" height="3" fill="#fda4af" />
        </g>
      );
    case 'spring_sakura':
      return (
        <g>
          {/* Spring Sakura Blossom Cap */}
          <rect x="17" y="13" width="30" height="9" fill="#f472b6" stroke="#111827" strokeWidth="1.5" />
          <rect x="14" y="20" width="36" height="4" fill="#ec4899" stroke="#111827" strokeWidth="1.4" />
          {/* Blossom Flower on top */}
          <rect x="28" y="8" width="8" height="7" fill="#fdf2f8" stroke="#9d174d" strokeWidth="1.1" />
          <rect x="30" y="10" width="4" height="3" fill="#fde047" />
        </g>
      );
    case 'dragon_boat':
      return (
        <g>
          {/* Emerald Dragon Crest Cap */}
          <rect x="17" y="13" width="30" height="9" fill="#059669" stroke="#111827" strokeWidth="1.5" />
          <rect x="14" y="20" width="36" height="4" fill="#fbbf24" stroke="#111827" strokeWidth="1.4" />
          <rect x="19" y="7" width="5" height="7" fill="#facc15" stroke="#111827" strokeWidth="1.2" />
          <rect x="40" y="7" width="5" height="7" fill="#facc15" stroke="#111827" strokeWidth="1.2" />
          <rect x="29" y="14" width="6" height="5" fill="#34d399" />
        </g>
      );
    case 'qixi':
      return (
        <g>
          {/* Starry Night Wizard Cap */}
          <polygon points="18,21 32,5 46,21" fill="#4c1d95" stroke="#111827" strokeWidth="1.5" />
          <rect x="14" y="19" width="36" height="5" fill="#6d28d9" stroke="#111827" strokeWidth="1.4" />
          <rect x="30" y="10" width="4" height="4" fill="#fde047" />
          <rect x="23" y="15" width="3" height="3" fill="#e0f2fe" />
          <rect x="39" y="14" width="3" height="3" fill="#fef08a" />
        </g>
      );
    case 'mid_autumn':
      return (
        <g>
          {/* Mid-Autumn Jade Rabbit Ears Hat */}
          <rect x="19" y="5" width="7" height="12" fill="#f8fafc" stroke="#111827" strokeWidth="1.4" />
          <rect x="21" y="7" width="3" height="8" fill="#f9a8d4" />
          <rect x="38" y="5" width="7" height="12" fill="#f8fafc" stroke="#111827" strokeWidth="1.4" />
          <rect x="40" y="7" width="3" height="8" fill="#f9a8d4" />
          <rect x="15" y="17" width="34" height="6" fill="#fef08a" stroke="#111827" strokeWidth="1.5" />
          <rect x="29" y="18" width="6" height="4" fill="#f59e0b" />
        </g>
      );
    case 'thanksgiving':
      return (
        <g>
          {/* Pilgrim Harvest Hat */}
          <rect x="19" y="8" width="26" height="12" fill="#78350f" stroke="#111827" strokeWidth="1.5" />
          <rect x="19" y="16" width="26" height="4" fill="#d97706" />
          <rect x="28" y="15" width="8" height="5" fill="#facc15" stroke="#111827" strokeWidth="1" />
          <rect x="12" y="19" width="40" height="5" fill="#451a03" stroke="#111827" strokeWidth="1.5" />
        </g>
      );
  }
};

const FestivalAmbientParticles: React.FC<{ festivalId: FestivalId | null }> = ({ festivalId }) => {
  if (!festivalId) {
    return (
      <g className="animate-mkt-glow-pulse">
        <rect x="8" y="10" width="4" height="4" fill="#fde047" />
        <rect x="52" y="12" width="3" height="3" fill="#86efac" />
        <rect x="10" y="48" width="3" height="3" fill="#7dd3fc" />
      </g>
    );
  }

  switch (festivalId) {
    case 'christmas':
      return (
        <>
          <g className="animate-mkt-petal-a">
            <rect x="9" y="10" width="4" height="4" fill="#e0f2fe" />
            <rect x="49" y="14" width="3" height="3" fill="#ffffff" />
          </g>
          <g className="animate-mkt-petal-b">
            <rect x="52" y="28" width="3" height="3" fill="#bae6fd" />
          </g>
        </>
      );
    case 'spring_sakura':
    case 'lantern_valentine':
      return (
        <>
          <g className="animate-mkt-petal-a">
            <rect x="8" y="12" width="4" height="4" fill="#f9a8d4" />
            <rect x="50" y="16" width="4" height="3" fill="#fbcfe8" />
          </g>
          <g className="animate-mkt-petal-b">
            <rect x="51" y="24" width="4" height="3" fill="#f472b6" />
          </g>
        </>
      );
    case 'dragon_boat':
      return (
        <g className="animate-mkt-bubble-rise">
          <rect x="9" y="34" width="4" height="4" fill="#34d399" />
          <rect x="51" y="30" width="4" height="4" fill="#fde047" />
        </g>
      );
    case 'qixi':
    case 'mid_autumn':
      return (
        <g className="animate-mkt-glow-pulse">
          <rect x="8" y="10" width="4" height="4" fill="#fde047" />
          <rect x="52" y="10" width="3" height="3" fill="#e0f2fe" />
          <rect x="50" y="46" width="3" height="3" fill="#fde047" />
        </g>
      );
    default:
      return (
        <g className="animate-mkt-ember-rise">
          <rect x="9" y="28" width="4" height="4" fill="#fbbf24" />
          <rect x="51" y="24" width="4" height="4" fill="#fb923c" />
        </g>
      );
  }
};

export const SavingSmileyBadge: React.FC<SavingSmileyBadgeProps> = ({
  status = 'saving',
  className = ''
}) => {
  const { tr } = useTr();
  const festivalInfo = useMemo(() => getCurrentFestivalInfo(), []);
  const activeHolidayId: FestivalId | null = festivalInfo.isExactWindow
    ? festivalInfo.activeFestival.id
    : null;

  const boxBg = activeHolidayId
    ? activeHolidayId === 'christmas'
      ? '#0f2720'
      : activeHolidayId === 'halloween'
      ? '#1b0f26'
      : activeHolidayId === 'lunar_new_year'
      ? '#2b0e12'
      : activeHolidayId === 'spring_sakura' || activeHolidayId === 'lantern_valentine'
      ? '#2b1322'
      : '#161b2e'
    : '#141923';

  return (
    <div
      id="saving-smiley-badge"
      className={`pointer-events-none inline-flex items-center gap-2 border-2 border-black bg-[#17191d]/92 px-2 py-1.5 shadow-[inset_1px_1px_0_#4a4e57,0_4px_12px_rgba(0,0,0,0.55)] font-mono ${className}`}
      aria-live="polite"
    >
      {/* Market-style Animated Pixel SVG Icon Box */}
      <div
        className={`relative h-10 w-10 sm:h-11 sm:w-11 shrink-0 overflow-hidden border-2 bg-[#141619] ${
          status === 'saved'
            ? 'border-[#55ff55] shadow-[inset_2px_2px_0_#6bc349,inset_-2px_-2px_0_#1e4612]'
            : 'border-amber-400 shadow-[inset_2px_2px_0_#fde047,inset_-2px_-2px_0_#713f12]'
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" className="h-full w-full" shapeRendering="crispEdges">
          <rect width="64" height="64" fill={boxBg} />
          <rect
            x="10"
            y="14"
            width="44"
            height="42"
            fill={status === 'saved' ? '#22c55e' : '#facc15'}
            opacity="0.12"
            className="animate-mkt-glow-pulse"
          />

          <FestivalAmbientParticles festivalId={activeHolidayId} />

          {/* Floating & gently squashing Pixel Smiley + Optional Holiday Hat */}
          <g className="animate-mkt-float-slow">
            <g className="animate-save-smiley-squash">
              {/* Pixel Smiley Face */}
              <rect
                x="17"
                y={activeHolidayId ? '23' : '18'}
                width="30"
                height="30"
                fill="#facc15"
                stroke="#111827"
                strokeWidth="2"
              />
              {/* Top & Left Highlight */}
              <rect
                x="19"
                y={activeHolidayId ? '25' : '20'}
                width="26"
                height="4"
                fill="#fef08a"
              />
              <rect
                x="19"
                y={activeHolidayId ? '47' : '42'}
                width="26"
                height="4"
                fill="#ca8a04"
              />

              {/* Animated Blinking Pixel Eyes */}
              <g className="animate-save-smiley-blink">
                <rect
                  x="23"
                  y={activeHolidayId ? '31' : '27'}
                  width="4"
                  height="6"
                  fill="#111827"
                />
                <rect
                  x="37"
                  y={activeHolidayId ? '31' : '27'}
                  width="4"
                  height="6"
                  fill="#111827"
                />
                <rect
                  x="23"
                  y={activeHolidayId ? '31' : '27'}
                  width="2"
                  height="2"
                  fill="#ffffff"
                />
                <rect
                  x="37"
                  y={activeHolidayId ? '31' : '27'}
                  width="2"
                  height="2"
                  fill="#ffffff"
                />
              </g>

              {/* Rosy Cheeks */}
              <rect
                x="20"
                y={activeHolidayId ? '38' : '34'}
                width="4"
                height="3"
                fill="#fb7185"
              />
              <rect
                x="40"
                y={activeHolidayId ? '38' : '34'}
                width="4"
                height="3"
                fill="#fb7185"
              />

              {/* Cheerful Pixel Smile */}
              <rect
                x="24"
                y={activeHolidayId ? '41' : '37'}
                width="3"
                height="3"
                fill="#111827"
              />
              <rect
                x="37"
                y={activeHolidayId ? '41' : '37'}
                width="3"
                height="3"
                fill="#111827"
              />
              <rect
                x="27"
                y={activeHolidayId ? '43' : '39'}
                width="10"
                height="3"
                fill="#111827"
              />

              {/* Holiday Hat (ONLY when today is a real-world holiday) */}
              {activeHolidayId && <FestivalHatLayer festivalId={activeHolidayId} />}
            </g>
          </g>

          {/* Mini Pixel Save Orb / Check Badge at Bottom-Right */}
          <g className="animate-mkt-orbit-chip">
            <rect
              x="46"
              y="46"
              width="12"
              height="12"
              fill={status === 'saved' ? '#16a34a' : '#0284c7'}
              stroke="#111827"
              strokeWidth="1.5"
            />
            {status === 'saved' ? (
              <polygon points="49,52 51,55 56,49 55,48 51,53 50,51" fill="#ffffff" />
            ) : (
              <>
                <rect x="49" y="48" width="6" height="3" fill="#e0f2fe" />
                <rect x="50" y="53" width="4" height="3" fill="#bae6fd" />
              </>
            )}
          </g>
        </svg>
      </div>

      {/* Compact Status Text */}
      <div className="flex flex-col pr-1 leading-tight">
        <span
          className={`text-[11px] sm:text-xs font-black tracking-wider ${
            status === 'saved' ? 'text-emerald-300' : 'text-amber-300'
          }`}
        >
          {status === 'saved' ? tr('世界已儲存') : tr('正在儲存...')}
        </span>
        {activeHolidayId && (
          <span className="text-[10px] font-bold text-stone-300 truncate max-w-[120px]">
            {tr(festivalInfo.activeFestival.name)}
          </span>
        )}
      </div>
    </div>
  );
};
