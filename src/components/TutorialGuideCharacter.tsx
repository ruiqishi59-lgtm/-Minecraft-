import React from 'react';

export type GuideMood = 'wave' | 'point' | 'happy' | 'explain';
export type GuidePointDir = 'up' | 'down' | 'left' | 'right' | 'none';

interface TutorialGuideCharacterProps {
  mood?: GuideMood;
  pointDirection?: GuidePointDir;
  size?: 'sm' | 'md' | 'lg';
  talking?: boolean;
  className?: string;
}

export const TutorialGuideCharacter: React.FC<TutorialGuideCharacterProps> = ({
  mood = 'wave',
  pointDirection = 'none',
  size = 'md',
  talking = true,
  className = ''
}) => {
  const dim = size === 'sm' ? 'h-16 w-16' : size === 'lg' ? 'h-28 w-28' : 'h-20 w-20';
  const isPointing = mood === 'point' || pointDirection !== 'none';
  const armClass = isPointing ? 'animate-guide-point' : 'animate-guide-wave';

  // Flip horizontally when pointing left so the pointing arm reaches toward the target!
  const flipX = pointDirection === 'left';

  return (
    <div className={`relative shrink-0 select-none ${dim} ${className}`} aria-hidden="true">
      {/* Subtle golden aura glow behind the guide */}
      <div className="absolute inset-1 rounded-full bg-amber-400/20 blur-md animate-pulse" />

      <svg
        viewBox="0 0 96 96"
        className={`relative h-full w-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.65)] animate-guide-float ${
          flipX ? '-scale-x-100' : ''
        }`}
      >
        {/* Floating pixel sparkles */}
        <g className="animate-guide-sparkle" style={{ animationDelay: '0s' }}>
          <rect x="10" y="16" width="5" height="5" fill="#fde047" />
          <rect x="12" y="13" width="1.5" height="11" fill="#fef9c3" />
          <rect x="7" y="18" width="11" height="1.5" fill="#fef9c3" />
        </g>
        <g className="animate-guide-sparkle" style={{ animationDelay: '0.8s' }}>
          <rect x="80" y="20" width="4" height="4" fill="#67e8f9" />
          <rect x="81.2" y="17.5" width="1.5" height="9" fill="#ecfeff" />
          <rect x="77.5" y="21.2" width="9" height="1.5" fill="#ecfeff" />
        </g>
        <g className="animate-guide-sparkle" style={{ animationDelay: '1.3s' }}>
          <rect x="74" y="64" width="3.5" height="3.5" fill="#f9a8d4" />
        </g>

        {/* Ground shadow */}
        <ellipse cx="48" cy="88" rx="19" ry="4" fill="rgba(0,0,0,0.4)" />

        {/* Legs */}
        <rect x="36" y="70" width="10" height="15" rx="1.5" fill="#1e3a8a" stroke="#0b1120" strokeWidth="2" />
        <rect x="50" y="70" width="10" height="15" rx="1.5" fill="#1e3a8a" stroke="#0b1120" strokeWidth="2" />
        {/* Boots */}
        <rect x="35" y="81" width="12" height="5" rx="1" fill="#451a03" stroke="#0b1120" strokeWidth="1.5" />
        <rect x="49" y="81" width="12" height="5" rx="1" fill="#451a03" stroke="#0b1120" strokeWidth="1.5" />

        {/* Torso / Adventurer Tunic */}
        <rect x="32" y="45" width="32" height="26" rx="2.5" fill="#10b981" stroke="#064e3b" strokeWidth="2.2" />
        {/* Golden sash / collar trim */}
        <rect x="32" y="45" width="32" height="6" rx="1" fill="#fbbf24" />
        <rect x="45" y="45" width="6" height="25" fill="#047857" />
        {/* Belt + golden buckle */}
        <rect x="32" y="63" width="32" height="5" fill="#78350f" />
        <rect x="44" y="62.5" width="8" height="6" rx="1" fill="#fde047" stroke="#78350f" strokeWidth="1.2" />

        {/* Left Arm holding a glowing mini guide book */}
        <g>
          <rect x="20" y="47" width="12" height="21" rx="2" fill="#059669" stroke="#064e3b" strokeWidth="2" />
          <rect x="21" y="63" width="10" height="7" rx="1.5" fill="#fcd39d" stroke="#7c2d12" strokeWidth="1.5" />
          {/* Mini pixel guidebook */}
          <rect x="13" y="54" width="11" height="14" rx="1" fill="#f59e0b" stroke="#451a03" strokeWidth="1.5" />
          <rect x="15" y="56" width="7" height="10" fill="#fef3c7" />
          <rect x="16.5" y="58.5" width="4" height="1.5" fill="#b45309" />
          <rect x="16.5" y="61.5" width="4" height="1.5" fill="#b45309" />
        </g>

        {/* Right Arm: animated wave OR active pointer wand! */}
        <g className={armClass}>
          <rect x="64" y="47" width="11" height="20" rx="2" fill="#059669" stroke="#064e3b" strokeWidth="2" />
          <rect x="65" y="63" width="9" height="6.5" rx="1.5" fill="#fcd39d" stroke="#7c2d12" strokeWidth="1.5" />
          {isPointing && (
            <g>
              {/* Golden pointer wand with glowing star tip */}
              <rect x="72" y="57" width="16" height="4" rx="1" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" />
              <circle cx="89" cy="59" r="4.2" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.4" />
            </g>
          )}
        </g>

        {/* Head (animated gentle bob) */}
        <g className="animate-guide-head">
          {/* Square voxel head */}
          <rect x="30" y="15" width="36" height="31" rx="3" fill="#fde0b2" stroke="#7c2d12" strokeWidth="2.2" />

          {/* Explorer hair + cute cowlick */}
          <path
            d="M29 22 C29 14, 34 12, 48 12 C62 12, 67 14, 67 22 L67 26 L61 23 L56 26 L48 22 L40 26 L34 22 L29 26 Z"
            fill="#5b3417"
            stroke="#3b1f0b"
            strokeWidth="1.6"
          />

          {/* Tiny golden adventurer headband */}
          <rect x="30" y="21" width="36" height="4" fill="#fbbf24" opacity="0.95" />
          <rect x="44" y="19.5" width="8" height="7" rx="1" fill="#38bdf8" stroke="#0c4a6e" strokeWidth="1.3" />

          {/* Rosy cheeks */}
          <rect x="33" y="34" width="5.5" height="3" rx="1" fill="#fda4af" opacity="0.7" />
          <rect x="57.5" y="34" width="5.5" height="3" rx="1" fill="#fda4af" opacity="0.7" />

          {/* Expressive blinking eyes */}
          <g className="animate-guide-blink">
            <rect x="37" y="29" width="6" height="6.5" rx="1.2" fill="#0f172a" />
            <rect x="38.2" y="30" width="2.4" height="2.4" rx="0.5" fill="#ffffff" />
            <rect x="53" y="29" width="6" height="6.5" rx="1.2" fill="#0f172a" />
            <rect x="54.2" y="30" width="2.4" height="2.4" rx="0.5" fill="#ffffff" />
          </g>

          {/* Animated talking / smiling mouth */}
          {talking ? (
            <rect
              x="44"
              y="38"
              width="8"
              height="4.5"
              rx="1.8"
              fill="#9a3412"
              className="animate-guide-talk"
            />
          ) : (
            <path d="M43 38.5 Q48 43 53 38.5" stroke="#9a3412" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          )}

          {/* Tiny floating halo crown for happy mood */}
          {mood === 'happy' && (
            <ellipse cx="48" cy="8.5" rx="11" ry="3" fill="none" stroke="#fde047" strokeWidth="2.4" />
          )}
        </g>
      </svg>
    </div>
  );
};
