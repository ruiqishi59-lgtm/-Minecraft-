import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  Eraser,
  Lock,
  Unlock,
  RotateCw,
  BookOpen,
  GraduationCap,
  Maximize2
} from 'lucide-react';
import { BoardColorMode, BoardMetadata, BoardSize } from '../types';
import { soundManager } from '../game/audio';
import { useTr } from '../i18nContext';

interface BoardEditorModalProps {
  isOpen: boolean;
  coords: { x: number; y: number; z: number } | null;
  initialMetadata: BoardMetadata | null;
  onSave: (coords: { x: number; y: number; z: number }, meta: BoardMetadata) => void;
  onClose: () => void;
}

const BOARD_TEMPLATES: { label: string; colorMode: BoardColorMode; size: BoardSize; text: string }[] = [
  {
    label: '今日課表',
    colorMode: 'black',
    size: 'board',
    text: '【今日課程進度】\n1. 物質合成實驗 (H2O / NaCl)\n2. 程式建築積木迴圈\n3. 方塊體積與表面積測量'
  },
  {
    label: '化學實驗筆記',
    colorMode: 'white',
    size: 'poster',
    text: '實驗主題：水分子與食鹽\nH₂O = H×2 + O×1\nNaCl = 鈉 + 氯\n觀察結果：請記錄於白板！'
  },
  {
    label: '幾何體積公式',
    colorMode: 'black',
    size: 'poster',
    text: '長方體體積 = 長 × 寬 × 高\n表面積 = 2×(長寬+寬高+長高)\n實測方塊數 = 實際測量單位'
  },
  {
    label: '班級公告牌',
    colorMode: 'white',
    size: 'slate',
    text: '歡迎來到教育版教室！\n請遵守實驗安全規則。'
  }
];

const FACING_LABELS = ['朝向：南 (+Z)', '朝向：東 (+X)', '朝向：北 (-Z)', '朝向：西 (-X)'];

export const BoardEditorModal: React.FC<BoardEditorModalProps> = ({
  isOpen,
  coords,
  initialMetadata,
  onSave,
  onClose
}) => {
  const { tr } = useTr();
  const [text, setText] = useState('');
  const [colorMode, setColorMode] = useState<BoardColorMode>('black');
  const [size, setSize] = useState<BoardSize>('poster');
  const [facing, setFacing] = useState<0 | 1 | 2 | 3>(0);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (isOpen && initialMetadata) {
      setText(initialMetadata.text || '');
      setColorMode(initialMetadata.colorMode || 'black');
      setSize(initialMetadata.size || 'poster');
      setFacing(initialMetadata.facing ?? 0);
      setLocked(Boolean(initialMetadata.locked));
    }
  }, [isOpen, initialMetadata]);

  if (!isOpen || !coords) return null;

  const isWhite = colorMode === 'white';

  const handleSave = () => {
    soundManager.playButtonClick();
    onSave(coords, {
      text: text.trim() || tr(isWhite ? '教育版白板' : '教育版黑板'),
      colorMode,
      size,
      facing,
      locked
    });
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-5">
      <div className="flex w-full max-w-3xl max-h-[92vh] flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl">
        {/* Header */}
        <header className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-950 px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-lg border ${
                isWhite
                  ? 'border-slate-300 bg-slate-100 text-slate-900'
                  : 'border-amber-700/70 bg-[#181c20] text-slate-100'
              }`}
            >
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">
                  {tr('教育版{boardType}編輯器', {
                    boardType: tr(isWhite ? '白板' : '黑板')
                  })}
                </h2>
                <span className="rounded bg-emerald-950 border border-emerald-700/60 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                  Education Edition
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                {tr('世界座標 ({x}, {y}, {z}) · {facing}', {
                  x: coords.x,
                  y: coords.y,
                  z: coords.z,
                  facing: tr(FACING_LABELS[facing])
                })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              onClose();
            }}
            aria-label={tr('關閉白板編輯器')}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Style & Size Controls Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Black vs White Board Switch */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="text-xs font-semibold text-slate-300">{tr('板面黑白樣式')}</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setColorMode('black');
                  }}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    colorMode === 'black'
                      ? 'border-amber-400 bg-[#181c20] text-white shadow-inner'
                      : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="inline-block h-3.5 w-3.5 rounded-sm border border-amber-600 bg-[#161b1e]" />
                  <span>{tr('黑板 (黑底白字)')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setColorMode('white');
                  }}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    colorMode === 'white'
                      ? 'border-sky-400 bg-slate-100 text-slate-900 shadow-inner'
                      : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="inline-block h-3.5 w-3.5 rounded-sm border border-slate-400 bg-white" />
                  <span>{tr('白板 (白底黑字)')}</span>
                </button>
              </div>
            </div>

            {/* Minecraft Education Edition 3 Sizes */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                <span className="flex items-center gap-1.5">
                  <Maximize2 className="h-3.5 w-3.5 text-sky-400" />
                  <span>{tr('教育版板面尺寸')}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setFacing(((facing + 1) % 4) as 0 | 1 | 2 | 3);
                  }}
                  className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-sky-300 hover:bg-slate-800 cursor-pointer"
                >
                  <RotateCw className="h-3 w-3" />
                  <span>{tr('旋轉朝向')}</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'slate' as BoardSize, label: '小板 1×1', sub: 'Slate' },
                  { id: 'poster' as BoardSize, label: '海報板 2×1', sub: 'Poster' },
                  { id: 'board' as BoardSize, label: '黑/白板 2×3', sub: 'Board' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      setSize(opt.id);
                    }}
                    className={`flex min-h-[44px] flex-col items-center justify-center rounded-lg border px-2 py-1 text-center transition-colors cursor-pointer ${
                      size === opt.id
                        ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200 font-semibold'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="text-xs leading-tight">{tr(opt.label)}</span>
                    <span className="text-[10px] opacity-75">{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live 3D Texture Preview */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-300">{tr('即時板面預覽（將同步顯示於 3D 世界）')}</span>
              <span className="text-[11px] text-slate-400">
                {tr(size === 'slate' ? '1×1 告示小板' : size === 'poster' ? '2×1 橫式海報板' : '2×3 落地講台大板')}
              </span>
            </div>

            <div className="flex justify-center">
              <div
                className={`relative flex flex-col items-center justify-center rounded-md border-[6px] p-4 shadow-lg transition-all ${
                  isWhite
                    ? 'border-slate-300 bg-slate-50 text-slate-900'
                    : 'border-[#7c5634] bg-[#161b1e] text-slate-50'
                } ${
                  size === 'slate'
                    ? 'w-56 min-h-[120px]'
                    : size === 'poster'
                    ? 'w-full max-w-md min-h-[140px]'
                    : 'w-full max-w-xl min-h-[175px]'
                }`}
              >
                <div className="whitespace-pre-wrap text-center font-bold text-sm sm:text-base leading-relaxed break-words max-w-full">
                  {text.trim() || tr(isWhite ? '請在下方輸入白板內容...' : '請在下方輸入黑板粉筆字...')}
                </div>
                <div
                  className={`mt-2 h-1.5 w-24 rounded-full ${
                    isWhite ? 'bg-slate-300' : 'bg-[#5c3d22]'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Text Editor Area */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="board-text-input" className="text-xs font-semibold text-slate-200">
                {tr('編輯書寫內容（支援中文、英文、數學符號與多行換行）')}
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setLocked((v) => !v);
                  }}
                  className={`flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    locked
                      ? 'border-amber-500 bg-amber-950/70 text-amber-200'
                      : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  <span>{tr(locked ? '已鎖定唯讀' : '開放編輯')}</span>
                </button>
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    soundManager.playButtonClick();
                    setText('');
                  }}
                  className="flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 px-2.5 py-1 text-xs font-medium text-slate-200 cursor-pointer"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  <span>{tr('擦除內容')}</span>
                </button>
              </div>
            </div>

            <textarea
              id="board-text-input"
              rows={4}
              maxLength={220}
              disabled={locked}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={tr('輸入要寫在黑板或白板上的教學文字...')}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none disabled:opacity-60"
            />
          </div>

          {/* Quick Classroom Presets */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
              <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
              <span>{tr('一鍵套用教學課堂範本：')}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {BOARD_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    soundManager.playButtonClick();
                    setColorMode(tpl.colorMode);
                    setSize(tpl.size);
                    setText(tr(tpl.text));
                  }}
                  className="min-h-[38px] rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                >
                  {tpl.colorMode === 'black' ? '⬛ ' : '⬜ '}
                  {tr(tpl.label)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="flex items-center justify-end gap-3 border-t border-slate-800 bg-slate-950 px-5 py-3.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              onClose();
            }}
            className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-5 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
          >
            {tr('取消')}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-6 py-2 text-xs font-bold text-white shadow-lg transition-colors cursor-pointer"
          >
            <Check className="h-4 w-4" />
            <span>{tr('儲存並套用到 3D 世界')}</span>
          </button>
        </footer>
      </div>
    </div>
  );
};
