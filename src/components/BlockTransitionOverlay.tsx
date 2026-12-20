import React, { useMemo } from 'react';
import { useTr } from '../i18nContext';

export type BlockTransitionPhase =
  | 'idle'
  | 'entering_loading'
  | 'revealing_loading'
  | 'entering_world'
  | 'revealing_world';

interface BlockTransitionOverlayProps {
  phase: BlockTransitionPhase;
  worldName?: string;
  educationMode?: boolean;
}

interface VoxelTilePalette {
  baseBg: string;
  topBand?: string;
  pixelAccent: string;
  shadowColor: string;
  highlightColor: string;
}

const VOXEL_TILE_PALETTES: VoxelTilePalette[] = [
  // Stone brick
  {
    baseBg: '#57585c',
    pixelAccent: '#424347',
    highlightColor: '#76787e',
    shadowColor: '#2d2e32'
  },
  // Cobblestone
  {
    baseBg: '#4c4d52',
    pixelAccent: '#65676e',
    highlightColor: '#6d6f76',
    shadowColor: '#26272b'
  },
  // Oak wood planks
  {
    baseBg: '#7a5836',
    pixelAccent: '#5f4226',
    highlightColor: '#9c7349',
    shadowColor: '#412b16'
  },
  // Deepslate tile
  {
    baseBg: '#373a40',
    pixelAccent: '#26282e',
    highlightColor: '#4e525b',
    shadowColor: '#17191d'
  },
  // Forest dirt / grass top on row 0
  {
    baseBg: '#5d4029',
    topBand: '#4b8c32',
    pixelAccent: '#462e1b',
    highlightColor: '#73b854',
    shadowColor: '#2d1c0f'
  }
];

const EDU_TILE_PALETTES: VoxelTilePalette[] = [
  {
    baseBg: '#1d405f',
    pixelAccent: '#142f47',
    highlightColor: '#366ea1',
    shadowColor: '#0c1d2e'
  },
  {
    baseBg: '#25527a',
    pixelAccent: '#1a3b59',
    highlightColor: '#4384bd',
    shadowColor: '#10253a'
  },
  {
    baseBg: '#2e4356',
    pixelAccent: '#1e2e3d',
    highlightColor: '#4c6d8a',
    shadowColor: '#121d27'
  },
  {
    baseBg: '#19354f',
    topBand: '#2e7bb8',
    pixelAccent: '#112538',
    highlightColor: '#56a6e6',
    shadowColor: '#091622'
  }
];

const GRID_COLS = 10;
const GRID_ROWS = 6;

interface VoxelTileSpec {
  id: number;
  row: number;
  col: number;
  palette: VoxelTilePalette;
  inDelayMs: number;
  outDelayMs: number;
  hasGrassCap: boolean;
}

export const BlockTransitionOverlay: React.FC<BlockTransitionOverlayProps> = ({
  phase,
  worldName = '',
  educationMode = false
}) => {
  const { tr } = useTr();

  const tiles = useMemo<VoxelTileSpec[]>(() => {
    const palettes = educationMode ? EDU_TILE_PALETTES : VOXEL_TILE_PALETTES;
    const list: VoxelTileSpec[] = [];
    const maxDiag = GRID_COLS - 1 + (GRID_ROWS - 1);
    const centerC = (GRID_COLS - 1) / 2;
    const centerR = (GRID_ROWS - 1) / 2;
    const maxDist = Math.hypot(centerC, centerR);

    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const idx = r * GRID_COLS + c;
        const hash = (r * 31 + c * 17 + r * c * 7) % 100;
        // Top row features earthy grass caps cleanly; lower rows mix stone, deepslate & planks
        const hasGrassCap = r === 0 && hash % 2 === 0;
        const palette = hasGrassCap
          ? palettes[palettes.length - 1]
          : palettes[hash % Math.max(1, palettes.length - 1)];

        const diagRatio = (c + r) / maxDiag;
        const jitterIn = (hash % 4) * 10;
        const inDelayMs = Math.round(diagRatio * 120 + jitterIn);

        // Dissolve outward smoothly from center so the player sees the world center first
        const distFromCenter = Math.hypot(c - centerC, r - centerR) / maxDist;
        const jitterOut = (hash % 4) * 15;
        const outDelayMs = Math.round(distFromCenter * 220 + jitterOut);

        list.push({
          id: idx,
          row: r,
          col: c,
          palette,
          inDelayMs,
          outDelayMs,
          hasGrassCap
        });
      }
    }
    return list;
  }, [educationMode]);

  if (phase === 'idle') return null;

  const isEntering = phase === 'entering_loading' || phase === 'entering_world';
  const statusLabel =
    phase === 'entering_loading' || phase === 'revealing_loading'
      ? tr('正在開啟世界傳送門...')
      : tr('世界載入完成・準備降落');

  return (
    <div
      id="block-world-transition-overlay"
      data-phase={phase}
      aria-hidden={!isEntering}
      className={`fixed inset-0 z-[75] overflow-hidden select-none ${
        isEntering ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Subtle dark backdrop under staggered voxel blocks */}
      <div
        className={`absolute inset-0 bg-[#0b0c10]/88 ${
          isEntering ? 'animate-block-veil-in' : 'animate-block-veil-out'
        }`}
      />

      {/* Responsive Voxel Grid Curtain */}
      <div
        className="relative w-full h-full grid"
        style={{
          gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`
        }}
      >
        {tiles.map((tile) => (
          <div
            key={tile.id}
            className={`relative border border-black/55 ${
              isEntering ? 'animate-block-tile-in' : 'animate-block-tile-out'
            }`}
            style={{
              backgroundColor: tile.palette.baseBg,
              animationDelay: `${isEntering ? tile.inDelayMs : tile.outDelayMs}ms`,
              boxShadow: `inset 3px 3px 0 ${tile.palette.highlightColor}40, inset -3px -3px 0 ${tile.palette.shadowColor}88`
            }}
          >
            {/* Optional turf/highlight cap on top-row voxel blocks */}
            {tile.hasGrassCap && tile.palette.topBand && (
              <div
                className="absolute top-0 left-0 right-0 h-[26%] border-b-2 border-black/35"
                style={{ backgroundColor: tile.palette.topBand }}
              />
            )}

            {/* Pixel brick/plank texture detail */}
            <div
              className="absolute inset-x-[18%] top-[44%] h-[14%] opacity-30"
              style={{ backgroundColor: tile.palette.pixelAccent }}
            />
            <div
              className="absolute left-[22%] top-[24%] w-[16%] h-[12%] opacity-25"
              style={{ backgroundColor: tile.palette.highlightColor }}
            />
            <div
              className="absolute right-[20%] bottom-[22%] w-[20%] h-[12%] opacity-25"
              style={{ backgroundColor: tile.palette.shadowColor }}
            />
          </div>
        ))}
      </div>

      {/* Centered Voxel Plaque */}
      <div
        className={`pointer-events-none absolute inset-0 flex items-center justify-center p-4 ${
          isEntering ? 'animate-block-veil-in' : 'animate-block-veil-out'
        }`}
      >
        <div className="bg-[#18191e]/95 border-2 border-black px-6 py-3.5 text-center font-mono shadow-[inset_2px_2px_0_#595b63,inset_-2px_-3px_0_#0d0e11,0_12px_32px_rgba(0,0,0,0.75)] max-w-sm">
          {worldName && (
            <div className="text-sm sm:text-base font-black text-[#ffff55] tracking-wider truncate">
              {tr(worldName)}
            </div>
          )}
          <div className="mt-1 text-xs font-bold text-stone-200 tracking-wide">
            {statusLabel}
          </div>
        </div>
      </div>
    </div>
  );
};
