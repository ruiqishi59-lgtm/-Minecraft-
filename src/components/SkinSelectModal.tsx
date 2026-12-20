import React, { useEffect, useMemo, useState } from 'react';
import { CharacterSkin } from '../types';
import {
  CUSTOM_SKIN_ID,
  DEFAULT_EDUCATION_SKIN_ID,
  getAvailableSkins,
  getSkinById,
  isEducationCourseSkin
} from '../game/skins';
import { getCurrentFestivalInfo } from '../game/festivals';
import { soundManager } from '../game/audio';
import { Character3DPreview } from './Character3DPreview';
import { CharacterCreatorPanel } from './CharacterCreatorPanel';
import {
  Check,
  User,
  Sparkles,
  ArrowLeft,
  Shield,
  Lock,
  Coins,
  CalendarHeart,
  GraduationCap,
  Wand2,
  Pencil
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  getActivePoints,
  spendPoints,
  unlockSkin,
  getUnlockedSkins
} from '../utils/googleAuth';
import {
  PLAYER_NAME_UPDATED_EVENT,
  resolveEffectivePlayerName,
  setCustomPlayerName
} from '../utils/playerName';
import { useTr } from '../i18nContext';

interface SkinSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSkinId?: string;
  activeSkinId?: string;
  onSelectSkin: (skinId: string) => void;
  onOpenMarket?: () => void;
  educationMode?: boolean;
}

type SkinFilter = 'all' | 'female' | 'seasonal' | 'deluxe' | 'free';
type WardrobeMode = 'catalog' | 'creator';

export const SkinSelectModal: React.FC<SkinSelectModalProps> = ({
  isOpen,
  onClose,
  currentSkinId,
  activeSkinId,
  onSelectSkin,
  onOpenMarket,
  educationMode = false
}) => {
  const resolveInitialId = () => {
    const candidate =
      activeSkinId ||
      currentSkinId ||
      (educationMode ? DEFAULT_EDUCATION_SKIN_ID : 'steve');
    if (educationMode && !isEducationCourseSkin(candidate)) {
      return DEFAULT_EDUCATION_SKIN_ID;
    }
    return candidate;
  };

  const { tr } = useTr();
  const [wardrobeMode, setWardrobeMode] = useState<WardrobeMode>(() =>
    !educationMode && (activeSkinId || currentSkinId) === CUSTOM_SKIN_ID ? 'creator' : 'catalog'
  );
  const [selectedId, setSelectedId] = useState<string>(resolveInitialId);
  const [filter, setFilter] = useState<SkinFilter>('all');
  const [points, setPoints] = useState<number>(getActivePoints());
  const [unlockedSkins, setUnlockedSkins] = useState<string[]>(getUnlockedSkins());
  const [notice, setNotice] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState<string>(() => resolveEffectivePlayerName());

  const festivalInfo = useMemo(() => getCurrentFestivalInfo(), [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const candidate =
        activeSkinId ||
        currentSkinId ||
        (educationMode ? DEFAULT_EDUCATION_SKIN_ID : 'steve');
      setSelectedId(
        educationMode && !isEducationCourseSkin(candidate)
          ? DEFAULT_EDUCATION_SKIN_ID
          : candidate
      );
      setFilter((prev) =>
        educationMode && prev !== 'all' && prev !== 'female' ? 'all' : prev
      );
      if (educationMode) {
        setWardrobeMode('catalog');
      }
      setPoints(getActivePoints());
      setUnlockedSkins(getUnlockedSkins());
      setNameDraft(resolveEffectivePlayerName());
    }
  }, [isOpen, activeSkinId, currentSkinId, educationMode]);

  useEffect(() => {
    const syncName = () => setNameDraft(resolveEffectivePlayerName());
    window.addEventListener(PLAYER_NAME_UPDATED_EVENT, syncName);
    return () => window.removeEventListener(PLAYER_NAME_UPDATED_EVENT, syncName);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        soundManager.playButtonClick();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const availableSkins = getAvailableSkins(educationMode);
  const rawSkin = getSkinById(selectedId);
  const activeSkin =
    educationMode && !rawSkin.curriculumRelated
      ? availableSkins[0] || rawSkin
      : rawSkin;
  const isSelectedUnlocked =
    educationMode || !activeSkin.isDeluxe || unlockedSkins.includes(activeSkin.id);

  const filteredSkins = availableSkins.filter((skin) => {
    if (filter === 'female') return skin.gender === 'female';
    if (!educationMode) {
      if (filter === 'seasonal') return Boolean(skin.isSeasonal);
      if (filter === 'deluxe') return Boolean(skin.isDeluxe && !skin.isSeasonal);
      if (filter === 'free') return !skin.isDeluxe;
    }
    return true;
  });

  const customSkin = getSkinById(CUSTOM_SKIN_ID);

  const handleApply = (id: string) => {
    setSelectedId(id);
    const skin = getSkinById(id);
    if (!skin.isDeluxe || unlockedSkins.includes(id)) {
      onSelectSkin(id);
      soundManager.playButtonClick();
      setNotice(tr('已套用外觀：{name}', { name: tr(skin.name) }));
      setTimeout(() => setNotice(null), 2500);
    }
  };

  const handleUnlockDeluxe = (skin: CharacterSkin) => {
    if (educationMode) {
      soundManager.playButtonClick();
      setNotice(tr('教育版已關閉方塊市集，請選擇標準免費造型或至設定切回原版。'));
      setTimeout(() => setNotice(null), 3000);
      return;
    }
    const cost = skin.costPoints || 1000;
    const currentPts = getActivePoints();
    if (currentPts < cost) {
      if (onOpenMarket) {
        onClose();
        onOpenMarket();
      } else {
        setNotice(
          tr('積分不足！解鎖【{name}】需要 {cost} 點積分（目前 {cur} 點）。', {
            name: tr(skin.name),
            cost,
            cur: currentPts
          })
        );
        setTimeout(() => setNotice(null), 3000);
      }
      return;
    }

    const success = spendPoints(cost, `skin_${skin.id}`);
    if (success) {
      unlockSkin(skin.id);
      setPoints(getActivePoints());
      setUnlockedSkins(getUnlockedSkins());
      onSelectSkin(skin.id);
      confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
      soundManager.playCraftSuccess();
      setNotice(
        tr('🎉 成功以 {cost} 積分解鎖精緻人物【{name}】！', {
          cost,
          name: tr(skin.name)
        })
      );
      setTimeout(() => setNotice(null), 3000);
    }
  };

  return (
    <div
      id="minecraft-skin-select-screen"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-2 sm:p-5 font-mono select-none text-white animate-in fade-in duration-200"
    >
      <div className="relative flex flex-col h-[92dvh] max-h-[760px] w-full max-w-5xl rounded-none border-2 border-black bg-[#232426] shadow-[inset_2px_2px_0_#595b5f,inset_-2px_-2px_0_#111213,0_24px_60px_rgba(0,0,0,0.9)] overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-black bg-[#313233] shadow-[inset_0_2px_0_#56585c] px-4 sm:px-5 py-3">
          <div className="flex items-center gap-2.5">
            {educationMode ? (
              <GraduationCap className="h-5 w-5 text-sky-400" />
            ) : (
              <User className="h-5 w-5 text-[#ffff55]" />
            )}
            <span
              className="text-base sm:text-lg font-black text-white tracking-wide"
              style={{ textShadow: '2px 2px 0 #141414' }}
            >
              {educationMode ? tr('教育版課程專屬人物外觀') : tr('Minecraft 更衣室 · 造型與自訂人物')}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {!educationMode && (
              <div className="flex items-center border-2 border-black bg-[#191a1c] p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setWardrobeMode('catalog');
                  }}
                  className={`min-h-[34px] px-3 py-1 text-xs font-black cursor-pointer ${
                    wardrobeMode === 'catalog'
                      ? 'bg-[#3c8527] text-white shadow-[inset_1px_1px_0_#6bc349]'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  {tr('經典與限定造型')}
                </button>
                <button
                  type="button"
                  id="skin-modal-tab-creator"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setWardrobeMode('creator');
                  }}
                  className={`min-h-[34px] px-3 py-1 text-xs font-black flex items-center gap-1 cursor-pointer ${
                    wardrobeMode === 'creator'
                      ? 'bg-[#3c8527] text-white shadow-[inset_1px_1px_0_#6bc349]'
                      : 'text-stone-300 hover:text-white'
                  }`}
                >
                  <Wand2 className="h-3.5 w-3.5 text-[#ffff55]" />
                  <span>{tr('自訂人物造型')}</span>
                </button>
              </div>
            )}

            {!educationMode && (
              <div className="flex items-center gap-1.5 border-2 border-black bg-[#191a1c] px-3 py-1.5 text-xs font-black text-[#fbbf24]">
                <Coins className="h-4 w-4 text-[#fbbf24]" />
                <span>{tr('{n} 點', { n: points })}</span>
              </div>
            )}

            <button
              onClick={() => {
                soundManager.playButtonClick();
                onClose();
              }}
              className="flex min-h-[40px] items-center gap-1 text-xs text-white px-3 py-1.5 rounded-none bg-[#4a4b4e] hover:bg-[#5c5e62] border-2 border-black shadow-[inset_2px_2px_0_#76787c,inset_-2px_-2px_0_#222325] active:translate-y-[1px] cursor-pointer font-bold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{tr('返回')}</span>
            </button>
          </div>
        </div>

        {/* Highlight Strip */}
        {educationMode ? (
          <div className="border-b-2 border-black bg-[#153147] px-5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-sky-100 font-bold">
              <GraduationCap className="h-4 w-4 text-sky-300 shrink-0" />
              <span>
                {tr('教育版純淨課程造型庫：精選自然科學、程式設計、數學幾何、生態、地科與人文課程外觀，全面免費使用')}
              </span>
            </div>
          </div>
        ) : (
          <div className="border-b-2 border-black bg-[#1b1c1e] px-5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div
              className={`flex items-center gap-2 font-bold ${
                festivalInfo.isExactWindow ? 'text-amber-200' : 'text-stone-200'
              }`}
            >
              <CalendarHeart
                className={`h-4 w-4 shrink-0 ${
                  festivalInfo.isExactWindow ? 'text-amber-300' : 'text-stone-300'
                }`}
              />
              <span>
                {festivalInfo.isExactWindow
                  ? tr('{emoji} 當期節日：{name}・限定人物「{skin}」登場！', {
                      emoji: festivalInfo.activeFestival.emoji,
                      name: tr(festivalInfo.activeFestival.name),
                      skin: tr(festivalInfo.activeFestival.featuredSkinName)
                    })
                  : tr('節日造型預覽：距離下次「{name}」還有 {n} 天（目前為一般日）', {
                      name: tr(festivalInfo.activeFestival.name),
                      n: festivalInfo.daysUntilNext
                    })}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setWardrobeMode('catalog');
                setFilter('seasonal');
                setSelectedId(festivalInfo.activeFestival.featuredSkinId);
              }}
              className={
                festivalInfo.isExactWindow
                  ? 'px-2.5 py-1 rounded-none bg-[#c67c10] hover:bg-[#dd8c16] border-2 border-black text-white font-black text-[11px] cursor-pointer shadow-[inset_1px_1px_0_#f7be4a]'
                  : 'px-2.5 py-1 rounded-none bg-[#4f5259] hover:bg-[#61656d] border-2 border-black text-white font-bold text-[11px] cursor-pointer shadow-[inset_1px_1px_0_#8d929c]'
              }
            >
              {festivalInfo.isExactWindow ? tr('立即試穿節日造型') : tr('預覽節日造型')}
            </button>
          </div>
        )}

        {notice && (
          <div className="bg-[#1b3a1a] border-b-2 border-black px-4 py-2 text-xs font-bold text-[#86efac] flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#55ff55]" />
            <span>{notice}</span>
          </div>
        )}

        {/* Content Body */}
        {wardrobeMode === 'creator' && !educationMode ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#191a1c]">
            <CharacterCreatorPanel
              onApplyCustomSkin={(skinId) => {
                setSelectedId(skinId);
                onSelectSkin(skinId);
              }}
              onNotify={(msg) => {
                setNotice(msg);
                setTimeout(() => setNotice(null), 3000);
              }}
            />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#191a1c] grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Left / Active Preview (5 cols) */}
            <div className="md:col-span-5 flex flex-col items-center justify-between p-4 rounded-none bg-[#222326] border-2 border-black shadow-[inset_2px_2px_0_#46484d,inset_-2px_-2px_0_#131416] text-center">
              <div className="w-full">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-black text-[#ffff55] tracking-wider">
                    {tr('造型預覽')}
                  </span>
                  {educationMode ? (
                    <span className="text-[11px] font-black text-sky-300">
                      {tr(activeSkin.badge || activeSkin.courseSubject || '課程專屬')}
                    </span>
                  ) : activeSkin.id === CUSTOM_SKIN_ID ? (
                    <span className="text-[11px] font-black text-[#55ff55]">
                      {tr('自訂角色')}
                    </span>
                  ) : activeSkin.isSeasonal ? (
                    <span className="text-[11px] font-black text-amber-300">
                      {tr(activeSkin.badge || '節日限定')}
                    </span>
                  ) : activeSkin.isDeluxe ? (
                    <span className="text-[11px] font-black text-amber-300">
                      {tr(activeSkin.badge || '精緻旗艦')} · {tr('{n} 點', { n: activeSkin.costPoints || 1000 })}
                    </span>
                  ) : activeSkin.curriculumRelated ? (
                    <span className="text-[11px] font-black text-sky-300">
                      {tr(activeSkin.badge || '免費課程')}
                    </span>
                  ) : null}
                </div>

                <div className="my-1 flex items-center justify-center rounded-none bg-[#121315] border-2 border-black shadow-[inset_2px_2px_0_#2b2d30] py-2">
                  <Character3DPreview skinId={activeSkin.id} />
                </div>

                {/* Editable Player Name Bar */}
                <div className="mt-2 bg-[#18191b] border-2 border-black p-2 text-left space-y-1.5">
                  <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#ffff55]">
                    <Pencil className="h-3 w-3 shrink-0" />
                    <span>{tr('人物名稱')}</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      id="skin-modal-player-name-input"
                      type="text"
                      maxLength={20}
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const saved = setCustomPlayerName(nameDraft);
                          setNameDraft(resolveEffectivePlayerName());
                          soundManager.playButtonClick();
                          setNotice(
                            saved
                              ? tr('✓ 已更新人物名稱：{name}', { name: saved })
                              : tr('已還原預設人物名稱')
                          );
                          setTimeout(() => setNotice(null), 2800);
                        }
                      }}
                      placeholder={tr('輸入你的人物名稱')}
                      className="flex-1 min-w-0 min-h-[34px] px-2.5 py-1 bg-[#101113] border border-[#4a4b4f] text-xs font-bold text-white focus:outline-none focus:border-[#6bc349]"
                    />
                    <button
                      id="skin-modal-player-name-save"
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        const saved = setCustomPlayerName(nameDraft);
                        setNameDraft(resolveEffectivePlayerName());
                        setNotice(
                          saved
                            ? tr('✓ 已更新人物名稱：{name}', { name: saved })
                            : tr('已還原預設人物名稱')
                        );
                        setTimeout(() => setNotice(null), 2800);
                      }}
                      className="min-h-[34px] px-2.5 py-1 bg-[#3c8527] hover:bg-[#499f30] border border-black text-[11px] font-black text-white shrink-0 cursor-pointer"
                    >
                      {tr('儲存名稱')}
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-stone-300 mt-2 leading-relaxed">
                  {tr(activeSkin.description)}
                </p>
              </div>

              <div className="w-full mt-3 space-y-2">
                {isSelectedUnlocked ? (
                  <button
                    onClick={() => handleApply(activeSkin.id)}
                    className="w-full min-h-[42px] py-2.5 px-4 rounded-none bg-[#3c8527] hover:bg-[#499f30] text-white font-black text-xs tracking-wider border-2 border-black shadow-[inset_2px_2px_0_#6bc349,inset_-2px_-3px_0_#1e4612] active:translate-y-[1px] cursor-pointer"
                  >
                    {tr('✓ 套用此外觀 (Apply Skin)')}
                  </button>
                ) : (
                  <button
                    onClick={() => handleUnlockDeluxe(activeSkin)}
                    className="w-full min-h-[42px] py-2.5 px-4 rounded-none bg-[#c67c10] hover:bg-[#dd8c16] text-white font-black text-xs tracking-wider border-2 border-black shadow-[inset_2px_2px_0_#f7be4a,inset_-2px_-3px_0_#704406] active:translate-y-[1px] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Coins className="h-4 w-4" />
                    <span>{tr('以 {cost} 積分解鎖並穿戴', { cost: activeSkin.costPoints || 1000 })}</span>
                  </button>
                )}

                {!educationMode && (
                  <button
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      setWardrobeMode('creator');
                    }}
                    className="w-full min-h-[38px] py-2 px-4 rounded-none bg-[#4a4b4e] hover:bg-[#5c5e62] text-white font-bold text-xs border-2 border-black shadow-[inset_2px_2px_0_#76787c,inset_-2px_-2px_0_#222325] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Wand2 className="h-3.5 w-3.5 text-[#ffff55]" />
                    <span>{tr('前往自訂我的專屬角色')}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right / Skin Catalog Grid (7 cols) */}
            <div className="md:col-span-7 flex flex-col gap-3 overflow-y-auto pr-1">
              {/* Custom Saved Hero Quick Card */}
              {!educationMode && (
                <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[#1e311b] border-2 border-black shadow-[inset_2px_2px_0_#4d8540]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-10 h-10 border-2 border-black flex items-center justify-center relative overflow-hidden shrink-0"
                      style={{ backgroundColor: customSkin.skinColor }}
                    >
                      <div
                        className="absolute top-0 left-0 right-0 h-3"
                        style={{ backgroundColor: customSkin.hairColor }}
                      />
                      <div className="flex gap-1.5 mt-2">
                        <div className="w-1.5 h-1.5" style={{ backgroundColor: customSkin.eyeColor }} />
                        <div className="w-1.5 h-1.5" style={{ backgroundColor: customSkin.eyeColor }} />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-[#ffff55] truncate">
                        {tr(customSkin.name)}
                      </div>
                      <div className="text-[11px] text-stone-200 truncate">
                        {tr('我的 Minecraft 自訂外觀 · 隨時免費編輯')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleApply(CUSTOM_SKIN_ID)}
                      className="min-h-[34px] px-3 py-1 bg-[#3c8527] hover:bg-[#499f30] border-2 border-black text-xs font-black text-white cursor-pointer"
                    >
                      {activeSkin.id === CUSTOM_SKIN_ID ? tr('已裝備 ✓') : tr('穿戴')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        setWardrobeMode('creator');
                      }}
                      className="min-h-[34px] px-3 py-1 bg-[#4a4b4e] hover:bg-[#5c5e62] border-2 border-black text-xs font-bold text-white cursor-pointer"
                    >
                      {tr('編輯')}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(educationMode
                    ? [
                        { id: 'all', label: tr('全部課程造型') },
                        { id: 'female', label: tr('👩 女性外觀') }
                      ]
                    : [
                        { id: 'all', label: tr('全部造型') },
                        { id: 'female', label: tr('👩 女性外觀') },
                        { id: 'seasonal', label: tr('🎉 節日限定') },
                        { id: 'deluxe', label: tr('👑 精緻旗艦') },
                        { id: 'free', label: tr('免費經典') }
                      ]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilter(f.id as SkinFilter)}
                      className={`min-h-[34px] px-3 py-1 rounded-none border-2 border-black text-xs font-bold transition-colors cursor-pointer ${
                        filter === f.id
                          ? educationMode
                            ? 'bg-[#17558c] text-white'
                            : 'bg-[#3c8527] text-white shadow-[inset_1px_1px_0_#6bc349]'
                          : 'bg-[#36373b] text-stone-200 hover:bg-[#4a4b4e]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                {!educationMode && (
                  <span className="text-[11px] text-amber-300">
                    {tr('限定造型 1000~10000 點')}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredSkins.map((skin) => {
                  const isSelected = skin.id === activeSkin.id;
                  const isUnlocked =
                    educationMode || !skin.isDeluxe || unlockedSkins.includes(skin.id);
                  const isCurrentFestival =
                    !educationMode &&
                    festivalInfo.isExactWindow &&
                    skin.festivalId === festivalInfo.activeFestival.id;

                  return (
                    <button
                      key={skin.id}
                      onClick={() => {
                        setSelectedId(skin.id);
                        if (isUnlocked) {
                          onSelectSkin(skin.id);
                          soundManager.playButtonClick();
                        }
                      }}
                      className={`flex items-center gap-3 p-3 rounded-none border-2 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#6bc349] bg-[#22341e] text-white shadow-[inset_1px_1px_0_#4d8540]'
                          : isCurrentFestival
                          ? 'border-[#c67c10] bg-[#2c2214] text-stone-100 hover:border-[#fbbf24]'
                          : 'border-black bg-[#262729] text-stone-200 hover:border-stone-400 hover:bg-[#2f3033]'
                      }`}
                    >
                      <div
                        className="w-10 h-10 rounded-none border-2 border-black flex items-center justify-center relative overflow-hidden shadow-inner shrink-0"
                        style={{ backgroundColor: skin.skinColor }}
                      >
                        <div
                          className="absolute top-0 left-0 right-0 h-3"
                          style={{ backgroundColor: skin.hairColor }}
                        />
                        {skin.gender === 'female' && (
                          <>
                            <div
                              className="absolute top-3 left-0 bottom-0 w-1.5"
                              style={{ backgroundColor: skin.hairColor }}
                            />
                            <div
                              className="absolute top-3 right-0 bottom-0 w-1.5"
                              style={{ backgroundColor: skin.hairColor }}
                            />
                            {skin.accessories?.ribbonColor && (
                              <div
                                className="absolute top-1 right-1 w-2 h-1.5"
                                style={{ backgroundColor: skin.accessories.ribbonColor }}
                              />
                            )}
                          </>
                        )}
                        <div className="flex flex-col items-center mt-2">
                          <div className="flex gap-1.5">
                            <div
                              className={`w-1.5 ${
                                skin.gender === 'female'
                                  ? 'h-1.5 border-t border-stone-900'
                                  : 'h-1'
                              }`}
                              style={{ backgroundColor: skin.eyeColor }}
                            />
                            <div
                              className={`w-1.5 ${
                                skin.gender === 'female'
                                  ? 'h-1.5 border-t border-stone-900'
                                  : 'h-1'
                              }`}
                              style={{ backgroundColor: skin.eyeColor }}
                            />
                          </div>
                          {skin.gender === 'female' && (
                            <div className="w-2 h-0.5 bg-rose-400 mt-1" />
                          )}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-xs truncate">{tr(skin.name)}</span>
                          {!educationMode && skin.isDeluxe && !isUnlocked && (
                            <span className="text-[#fbbf24] text-[10px] font-black flex items-center gap-0.5 shrink-0">
                              <Lock className="h-2.5 w-2.5" />
                              {tr('{cost}點', { cost: skin.costPoints || 1000 })}
                            </span>
                          )}
                          {isSelected && isUnlocked && (
                            <Check className="h-3.5 w-3.5 text-[#55ff55] shrink-0" />
                          )}
                        </div>
                        <div className="text-[10px] text-stone-400 truncate mt-0.5">
                          {skin.badge ? `${tr(skin.badge)} · ` : ''}
                          {tr(skin.description)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between border-t-2 border-black bg-[#313233] px-5 py-3 text-xs text-stone-200">
          <div className="flex items-center gap-2">
            <Shield className={`h-4 w-4 ${educationMode ? 'text-sky-400' : 'text-[#55ff55]'}`} />
            <span>
              {educationMode
                ? tr('教育版純淨學習模式：僅保留課程相關人物外觀，全面免費無課金項目')
                : tr('支援節日限定造型、3D 羽翼光環與 Minecraft 自訂角色')}
            </span>
          </div>

          <button
            onClick={() => {
              soundManager.playButtonClick();
              onClose();
            }}
            className="min-h-[38px] py-1.5 px-5 rounded-none bg-[#4a4b4e] hover:bg-[#5c5e62] border-2 border-black shadow-[inset_2px_2px_0_#76787c,inset_-2px_-2px_0_#222325] text-white font-bold text-xs cursor-pointer"
          >
            {tr('完成')}
          </button>
        </div>
      </div>
    </div>
  );
};
