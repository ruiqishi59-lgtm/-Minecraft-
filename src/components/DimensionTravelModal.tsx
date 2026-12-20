import React from 'react';
import { X, Compass, Sparkles, Sun, Moon, Globe, Orbit } from 'lucide-react';
import { useTr } from '../i18nContext';

export type PlayableDimension = 'default' | 'heaven' | 'sun' | 'moon' | 'cosmos';

interface DimensionTravelModalProps {
  isOpen: boolean;
  currentDimension: PlayableDimension;
  onClose: () => void;
  onSelectDimension: (dim: PlayableDimension) => void;
}

const DIMENSION_CARDS: Array<{
  id: PlayableDimension;
  name: string;
  subtitle: string;
  boss: string;
  mobs: string;
  accent: string;
  border: string;
  bg: string;
  badge: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'default',
    name: '主世界（地球）',
    subtitle: '森林、雪地、沙漠與村莊生態',
    boss: '無固定神明 Boss',
    mobs: '牛、羊、豬、兔、狼、村民',
    accent: 'text-emerald-300',
    border: 'border-emerald-400/50 hover:border-emerald-300',
    bg: 'from-emerald-950/85 via-slate-900/90 to-sky-950/85',
    badge: 'bg-emerald-700/80 text-emerald-100',
    Icon: Globe
  },
  {
    id: 'heaven',
    name: '天堂神域（以太）',
    subtitle: '浮空雲海天島與聖光傳送門',
    boss: '熾天使・塞拉芬 (350 HP)',
    mobs: '天界雲海守護領域',
    accent: 'text-sky-200',
    border: 'border-sky-300/60 hover:border-amber-300',
    bg: 'from-sky-950/85 via-indigo-950/85 to-amber-950/60',
    badge: 'bg-sky-700/85 text-sky-100',
    Icon: Sparkles
  },
  {
    id: 'sun',
    name: '太陽維度（烈陽神域）',
    subtitle: '熔金聖城、火焰柱與炙熱日冕天空',
    boss: '太陽神・烈陽聖皇 (480 HP)',
    mobs: '專屬生物：太陽精靈、烈焰鳳凰',
    accent: 'text-amber-300',
    border: 'border-orange-400/70 hover:border-yellow-300',
    bg: 'from-orange-950/90 via-red-950/85 to-amber-900/80',
    badge: 'bg-orange-600/90 text-amber-50',
    Icon: Sun
  },
  {
    id: 'moon',
    name: '月球維度（月華荒境）',
    subtitle: '銀白環形山、冰晶尖塔與低重力跳躍',
    boss: '月球神・月華天尊 (450 HP)',
    mobs: '專屬生物：月宮玉兔、月靈',
    accent: 'text-cyan-200',
    border: 'border-cyan-300/60 hover:border-indigo-200',
    bg: 'from-slate-950/95 via-indigo-950/85 to-slate-900/90',
    badge: 'bg-indigo-700/85 text-cyan-100',
    Icon: Moon
  },
  {
    id: 'cosmos',
    name: '宇宙維度（萬神星域）',
    subtitle: '太陽系全景（含地球）＋ 低重力浮空神殿',
    boss: '宇宙萬神之主 (1200 HP) ＋ 熾天使 / 太陽神 / 月球神',
    mobs: '專屬生物：星雲水母、星界守衛',
    accent: 'text-fuchsia-300',
    border: 'border-fuchsia-400/75 hover:border-yellow-300',
    bg: 'from-purple-950/95 via-slate-950/95 to-indigo-950/90',
    badge: 'bg-fuchsia-700/90 text-fuchsia-50',
    Icon: Orbit
  }
];

export const DimensionTravelModal: React.FC<DimensionTravelModalProps> = ({
  isOpen,
  currentDimension,
  onClose,
  onSelectDimension
}) => {
  const { tr } = useTr();
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-3 sm:p-5 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border-2 border-amber-400/50 bg-[#0b1020]/95 p-4 sm:p-6 shadow-[0_0_50px_rgba(99,102,241,0.35)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-white/15 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-600 shadow-lg">
              <Compass className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-wide text-amber-200">
                {tr('維度星門傳送')}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-300">
                {tr('選擇要前往的維度，挑戰各域神明與宇宙萬神之主')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-slate-200 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {DIMENSION_CARDS.map((card) => {
            const isCurrent = currentDimension === card.id;
            const Icon = card.Icon;
            const isCosmos = card.id === 'cosmos';
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  onClose();
                  if (!isCurrent) onSelectDimension(card.id);
                }}
                className={`group relative flex flex-col gap-1.5 rounded-xl border-2 bg-gradient-to-br p-3.5 text-left transition-all cursor-pointer ${card.bg} ${card.border} ${
                  isCosmos ? 'sm:col-span-2' : ''
                } ${isCurrent ? 'ring-2 ring-amber-300/80 opacity-95' : 'hover:scale-[1.015] active:scale-[0.99]'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon className={`h-5 w-5 shrink-0 ${card.accent}`} />
                    <span className={`text-sm font-black ${card.accent}`}>{tr(card.name)}</span>
                  </div>
                  <span className={`rounded px-2 py-0.5 text-[10px] font-black shrink-0 ${card.badge}`}>
                    {isCurrent ? tr('目前所在') : tr('立即傳送')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-200/90 leading-snug">{tr(card.subtitle)}</p>
                <div className="mt-0.5 flex flex-col gap-0.5 text-[10px] sm:text-[11px]">
                  <span className="font-bold text-amber-200">⚔ {tr(card.boss)}</span>
                  <span className="text-sky-200/90">✦ {tr(card.mobs)}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
