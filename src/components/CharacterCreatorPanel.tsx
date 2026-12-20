import React, { useMemo, useState } from 'react';
import {
  Check,
  Crown,
  Dices,
  RotateCcw,
  Shirt,
  Sparkles,
  User,
  Wand2
} from 'lucide-react';
import {
  CHARACTER_SKINS,
  CUSTOM_SKIN_ID,
  CustomCharacterConfig,
  DEFAULT_CUSTOM_CHARACTER_CONFIG,
  customConfigToSkin,
  getCustomSkinConfig,
  saveCustomSkinConfig,
  skinToCustomConfig
} from '../game/skins';
import { soundManager } from '../game/audio';
import { Character3DPreview } from './Character3DPreview';
import { getCustomPlayerName, setCustomPlayerName } from '../utils/playerName';
import { useTr } from '../i18nContext';

interface CharacterCreatorPanelProps {
  onApplyCustomSkin: (skinId: string) => void;
  onNotify?: (text: string) => void;
}

type CreatorSection = 'body' | 'outfit' | 'outerwear' | 'accessories';

const MC_STONE_BTN =
  'rounded-none bg-[#4a4b4e] hover:bg-[#5b5d61] active:bg-[#38393b] border-2 border-black shadow-[inset_2px_2px_0_#76787c,inset_-2px_-3px_0_#212224] text-white font-bold cursor-pointer active:translate-y-[1px] transition-colors';

const MC_GREEN_BTN =
  'rounded-none bg-[#3c8527] hover:bg-[#499f30] active:bg-[#2d661d] border-2 border-black shadow-[inset_2px_2px_0_#6bc349,inset_-2px_-3px_0_#1e4612] text-white font-black cursor-pointer active:translate-y-[1px] transition-colors';

const SKIN_TONES = ['#fce4d4', '#f6d2be', '#f0c4aa', '#e6b89c', '#d49a73', '#bd8b72', '#8d5841', '#5c3828', '#568343', '#b39ddb'];
const HAIR_COLORS = ['#1a1a1a', '#3b281c', '#6d4c3d', '#cf6328', '#fbbf24', '#f8fafc', '#2dd4bf', '#3b82f6', '#8b5cf6', '#f472b6'];
const EYE_COLORS = ['#1e3a8a', '#2563eb', '#06b6d4', '#15803d', '#6d28d9', '#d500f9', '#d97706', '#e11d48', '#111111'];
const APPAREL_COLORS = [
  '#00a8aa',
  '#3c8527',
  '#1d4ed8',
  '#be123c',
  '#7c3aed',
  '#f59e0b',
  '#f8fafc',
  '#1e293b',
  '#f472b6',
  '#3e2723'
];

function ColorSwatchRow({
  label,
  value,
  swatches,
  onChange
}: {
  label: string;
  value: string;
  swatches: string[];
  onChange: (hex: string) => void;
}) {
  return (
    <div className="bg-[#1b1c1e] border-2 border-black shadow-[inset_1px_1px_0_#383a3e] p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-black text-stone-100">{label}</span>
        <label className="flex items-center gap-1.5 text-[11px] font-bold text-stone-300 cursor-pointer">
          <span className="uppercase tabular-nums text-stone-400">{value}</span>
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-7 h-7 bg-transparent border-2 border-black cursor-pointer p-0"
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {swatches.map((hex) => {
          const active = value.toLowerCase() === hex.toLowerCase();
          return (
            <button
              key={hex}
              type="button"
              onClick={() => {
                soundManager.playButtonClick();
                onChange(hex);
              }}
              aria-label={hex}
              className={`w-7 h-7 border-2 cursor-pointer transition-transform ${
                active
                  ? 'border-[#ffff55] scale-110 shadow-[0_0_0_1px_#000]'
                  : 'border-black hover:border-white/70'
              }`}
              style={{ backgroundColor: hex }}
            />
          );
        })}
      </div>
    </div>
  );
}

export const CharacterCreatorPanel: React.FC<CharacterCreatorPanelProps> = ({
  onApplyCustomSkin,
  onNotify
}) => {
  const { tr } = useTr();
  const [config, setConfig] = useState<CustomCharacterConfig>(() => {
    const saved = getCustomSkinConfig();
    const customPlayer = getCustomPlayerName();
    if (customPlayer && (!saved.name || saved.name === DEFAULT_CUSTOM_CHARACTER_CONFIG.name)) {
      return { ...saved, name: customPlayer };
    }
    return saved;
  });
  const [section, setSection] = useState<CreatorSection>('body');

  const previewSkin = useMemo(() => customConfigToSkin(config), [config]);
  const freeTemplates = useMemo(
    () => CHARACTER_SKINS.filter((s) => !s.isDeluxe && !s.curriculumRelated).slice(0, 6),
    []
  );

  const updateField = <K extends keyof CustomCharacterConfig>(
    key: K,
    val: CustomCharacterConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: val }));
  };

  const handleRandomize = () => {
    soundManager.playButtonClick();
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const gender = pick<'male' | 'female'>(['male', 'female']);
    const hairStyle =
      gender === 'female'
        ? pick<CustomCharacterConfig['hairStyle']>([
            'short',
            'bob',
            'long',
            'ponytail',
            'twintails'
          ])
        : pick<CustomCharacterConfig['hairStyle']>([
            'short',
            'spiky',
            'samurai_bun',
            'ponytail',
            'long'
          ]);
    const bodyStyle =
      gender === 'female'
        ? pick<CustomCharacterConfig['bodyStyle']>([
            'tunic',
            'skirt',
            'dress',
            'hoodie',
            'kimono_female',
            'standard'
          ])
        : pick<CustomCharacterConfig['bodyStyle']>([
            'standard',
            'tunic',
            'hoodie',
            'armor',
            'kimono_male'
          ]);
    const outerwearStyle = pick<CustomCharacterConfig['outerwearStyle']>([
      'none',
      'none',
      'jacket',
      'trench',
      'haori',
      'cardigan'
    ]);
    const headwearStyle = pick<CustomCharacterConfig['headwearStyle']>([
      'none',
      'none',
      'cap',
      'beanie',
      'wizard_hat',
      'kitsune_mask',
      'kasa',
      'flower_crown',
      'headphones',
      'cat_ears'
    ]);
    const accent = pick(APPAREL_COLORS);

    setConfig((prev) => ({
      ...prev,
      gender,
      hairStyle,
      bodyStyle,
      outerwearStyle,
      outerwearColor: pick(APPAREL_COLORS),
      headwearStyle,
      headwearColor: accent,
      eyeStyle: pick<CustomCharacterConfig['eyeStyle']>(['auto', 'classic', 'anime', 'cool']),
      facialHair:
        gender === 'male'
          ? pick<CustomCharacterConfig['facialHair']>(['none', 'none', 'goatee', 'full_beard'])
          : 'none',
      skinColor: pick(SKIN_TONES.slice(0, 8)),
      hairColor: pick(HAIR_COLORS),
      eyeColor: pick(EYE_COLORS),
      shirtColor: pick(APPAREL_COLORS),
      pantsColor: pick(APPAREL_COLORS),
      shoesColor: pick(['#27272a', '#3f3f46', '#451a03', '#0f172a', '#1b5e20']),
      accentColor: accent,
      skirtColor: pick(APPAREL_COLORS),
      hasCape: Math.random() > 0.45,
      capeColor: accent,
      hasCrown: Math.random() > 0.8,
      hasHorns: Math.random() > 0.88,
      hasVisor: Math.random() > 0.85,
      visorColor: pick(['#38bdf8', '#22d3ee', '#f43f5e', '#4ade80']),
      hasShoulderPads: Math.random() > 0.78,
      shoulderColor: accent,
      hasHairRibbon: gender === 'female' && Math.random() > 0.5,
      ribbonColor: pick(['#f43f5e', '#f472b6', '#fbbf24', '#38bdf8']),
      hasRabbitEars: Math.random() > 0.88,
      hasScarf: Math.random() > 0.7,
      scarfColor: pick(['#e11d48', '#f59e0b', '#0ea5e9', '#f8fafc']),
      hasGlasses: Math.random() > 0.75,
      hasBackpack: Math.random() > 0.75,
      backpackColor: pick(['#854d0e', '#1e293b', '#3f6212', '#991b1b'])
    }));
  };

  const handleReset = () => {
    soundManager.playButtonClick();
    setConfig({ ...DEFAULT_CUSTOM_CHARACTER_CONFIG });
  };

  const handleSaveAndEquip = () => {
    saveCustomSkinConfig(config);
    if (config.name.trim()) {
      setCustomPlayerName(config.name.trim());
    }
    soundManager.playCraftSuccess();
    onApplyCustomSkin(CUSTOM_SKIN_ID);
    onNotify?.(
      tr('✨ 已儲存並套用您的 Minecraft 自訂角色「{name}」！', {
        name: config.name.trim() || tr('自訂冒險家')
      })
    );
  };

  const accessoryItems: {
    key:
      | 'hasCape'
      | 'hasScarf'
      | 'hasBackpack'
      | 'hasGlasses'
      | 'hasCrown'
      | 'hasVisor'
      | 'hasHorns'
      | 'hasShoulderPads'
      | 'hasHairRibbon'
      | 'hasRabbitEars';
    label: string;
    desc: string;
    colorKey?:
      | 'capeColor'
      | 'scarfColor'
      | 'backpackColor'
      | 'glowColor'
      | 'visorColor'
      | 'shoulderColor'
      | 'ribbonColor';
  }[] = [
    {
      key: 'hasCape',
      label: tr('探險家披風'),
      desc: tr('背後飄逸像素披風與徽章'),
      colorKey: 'capeColor'
    },
    {
      key: 'hasScarf',
      label: tr('保暖潮流圍巾'),
      desc: tr('頸部保暖圍巾與垂墜布帶'),
      colorKey: 'scarfColor'
    },
    {
      key: 'hasBackpack',
      label: tr('探險家後背包'),
      desc: tr('立體方塊旅行背包'),
      colorKey: 'backpackColor'
    },
    {
      key: 'hasGlasses',
      label: tr('經典方框眼鏡'),
      desc: tr('細框透明鏡片書卷眼鏡')
    },
    {
      key: 'hasHairRibbon',
      label: tr('髮飾蝴蝶結'),
      desc: tr('頭部與雙馬尾裝飾結'),
      colorKey: 'ribbonColor'
    },
    {
      key: 'hasCrown',
      label: tr('光環皇冠'),
      desc: tr('頭頂漂浮發光聖環'),
      colorKey: 'glowColor'
    },
    {
      key: 'hasVisor',
      label: tr('科技戰術護目鏡'),
      desc: tr('發光全息護目鏡'),
      colorKey: 'visorColor'
    },
    {
      key: 'hasShoulderPads',
      label: tr('騎士肩甲'),
      desc: tr('雙肩強化護甲塊'),
      colorKey: 'shoulderColor'
    },
    {
      key: 'hasRabbitEars',
      label: tr('立體兔耳'),
      desc: tr('頭頂粉白像素兔耳')
    },
    {
      key: 'hasHorns',
      label: tr('龍族雙角'),
      desc: tr('頭頂黑曜石造型雙角')
    }
  ];

  const isSkirtOrKimono =
    config.bodyStyle === 'skirt' ||
    config.bodyStyle === 'dress' ||
    config.bodyStyle === 'kimono' ||
    config.bodyStyle === 'kimono_female' ||
    config.bodyStyle === 'kimono_male';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* Left Column: Live Interactive 3D Dressing Room Stage */}
      <div className="lg:col-span-5 flex flex-col justify-between bg-[#1b1c1e] border-2 border-black shadow-[inset_2px_2px_0_#3b3d42,inset_-2px_-2px_0_#0e0f10] p-4 gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-black text-[#ffff55] tracking-wider">
              {tr('Minecraft 更衣室預覽')}
            </span>
            <span className="text-[11px] font-bold text-[#55ff55]">
              {tr('即時 3D 同步')}
            </span>
          </div>

          <div className="flex items-center justify-center bg-[#121315] border-2 border-black shadow-[inset_2px_2px_0_#26282b] py-2 min-h-[320px]">
            <Character3DPreview skinId={CUSTOM_SKIN_ID} skinOverride={previewSkin} />
          </div>
        </div>

        {/* Name + Template + Quick Random/Reset */}
        <div className="space-y-2.5">
          <div>
            <label className="block text-[11px] font-bold text-stone-300 mb-1">
              {tr('角色名稱 (顯示於遊戲內名牌)')}
            </label>
            <input
              type="text"
              maxLength={28}
              value={config.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder={tr('輸入角色名稱...')}
              className="w-full min-h-[40px] px-3 py-1.5 rounded-none bg-[#121315] border-2 border-black shadow-[inset_2px_2px_0_#2b2d30] text-xs font-bold text-white focus:outline-none focus:border-[#55ff55]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-stone-400 mr-1">
              {tr('套用基底範本：')}
            </span>
            {freeTemplates.map((tpl) => {
              const isKimonoTpl =
                tpl.id === 'kimono_female_hanabi' || tpl.id === 'kimono_male_ronin';
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setConfig((prev) => ({
                      ...skinToCustomConfig(tpl),
                      name: prev.name
                    }));
                  }}
                  className={`min-h-[32px] px-2.5 py-1 rounded-none border border-black text-[11px] font-bold cursor-pointer ${
                    isKimonoTpl
                      ? 'bg-[#4c1d2e] hover:bg-[#6b263e] text-[#ffdce5]'
                      : 'bg-[#313235] hover:bg-[#46484d] text-stone-200'
                  }`}
                >
                  {tpl.id === 'kimono_female_hanabi'
                    ? tr('日式女和服')
                    : tpl.id === 'kimono_male_ronin'
                    ? tr('日式男和服')
                    : tr(tpl.name).split(' ')[0]}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleRandomize}
              className={`min-h-[40px] px-3 py-2 flex items-center justify-center gap-1.5 text-xs ${MC_STONE_BTN}`}
            >
              <Dices className="h-4 w-4 text-[#ffff55] shrink-0" />
              <span>{tr('隨機生成外觀')}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className={`min-h-[40px] px-3 py-2 flex items-center justify-center gap-1.5 text-xs ${MC_STONE_BTN}`}
            >
              <RotateCcw className="h-4 w-4 text-stone-300 shrink-0" />
              <span>{tr('恢復預設')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Bedrock Dressing Room Category Tabs & Controls */}
      <div className="lg:col-span-7 flex flex-col justify-between bg-[#222326] border-2 border-black shadow-[inset_2px_2px_0_#46484d,inset_-2px_-2px_0_#131416] p-4 gap-4">
        <div className="space-y-4">
          {/* Sub-navigation Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'body', label: tr('身形與臉部'), icon: User },
              { id: 'outfit', label: tr('衣服與和服'), icon: Shirt },
              { id: 'outerwear', label: tr('外套與頭飾'), icon: Crown },
              { id: 'accessories', label: tr('隨身配件'), icon: Wand2 }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = section === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundManager.playButtonClick();
                    setSection(tab.id as CreatorSection);
                  }}
                  className={`min-h-[42px] px-2.5 py-2 flex items-center justify-center gap-1.5 text-xs font-black rounded-none border-2 border-black cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349,inset_-2px_-3px_0_#1e4612]'
                      : 'bg-[#36373b] hover:bg-[#484a4f] text-stone-200 shadow-[inset_2px_2px_0_#585a60,inset_-2px_-3px_0_#1e1f22]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Section 1: Body Frame, Hair Style, Eye Style, Facial Hair, Skin/Hair/Eye Colors */}
          {section === 'body' && (
            <div className="space-y-3 max-h-[410px] overflow-y-auto pr-1">
              <div className="bg-[#1b1c1e] border-2 border-black shadow-[inset_1px_1px_0_#383a3e] p-3 space-y-2">
                <div className="text-xs font-black text-stone-100">{tr('身形骨架 (Body Model)')}</div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'male', label: tr('經典寬臂身形 (Steve 4px)') },
                    { id: 'female', label: tr('纖細精巧身形 (Alex 3px)') }
                  ].map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        updateField('gender', g.id as 'male' | 'female');
                      }}
                      className={`min-h-[42px] px-3 py-2 text-xs font-bold border-2 border-black cursor-pointer ${
                        config.gender === g.id
                          ? 'bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349]'
                          : 'bg-[#323337] hover:bg-[#43454a] text-stone-200'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#1b1c1e] border-2 border-black shadow-[inset_1px_1px_0_#383a3e] p-3 space-y-2">
                <div className="text-xs font-black text-stone-100">{tr('髮型樣式 (Hair Style)')}</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'short', label: tr('俐落短髮') },
                    { id: 'spiky', label: tr('動感刺蝟頭') },
                    { id: 'bob', label: tr('清新鮑伯頭') },
                    { id: 'long', label: tr('飄逸長髮') },
                    { id: 'ponytail', label: tr('活力馬尾') },
                    { id: 'twintails', label: tr('雙馬尾') },
                    { id: 'samurai_bun', label: tr('武士髮髻') }
                  ].map((hs) => (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        updateField('hairStyle', hs.id as CustomCharacterConfig['hairStyle']);
                      }}
                      className={`min-h-[40px] px-2.5 py-2 text-xs font-bold border-2 border-black cursor-pointer ${
                        config.hairStyle === hs.id
                          ? 'bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349]'
                          : 'bg-[#323337] hover:bg-[#43454a] text-stone-200'
                      }`}
                    >
                      {hs.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#1b1c1e] border-2 border-black shadow-[inset_1px_1px_0_#383a3e] p-3 space-y-2">
                  <div className="text-xs font-black text-stone-100">{tr('眼型神韻 (Eye Style)')}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'auto', label: tr('預設眼型') },
                      { id: 'classic', label: tr('方塊經典') },
                      { id: 'anime', label: tr('亮采動漫') },
                      { id: 'cool', label: tr('銳利酷帥') }
                    ].map((es) => (
                      <button
                        key={es.id}
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          updateField('eyeStyle', es.id as CustomCharacterConfig['eyeStyle']);
                        }}
                        className={`min-h-[38px] px-2 py-1.5 text-xs font-bold border-2 border-black cursor-pointer ${
                          config.eyeStyle === es.id
                            ? 'bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349]'
                            : 'bg-[#323337] hover:bg-[#43454a] text-stone-200'
                        }`}
                      >
                        {es.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#1b1c1e] border-2 border-black shadow-[inset_1px_1px_0_#383a3e] p-3 space-y-2">
                  <div className="text-xs font-black text-stone-100">{tr('鬍鬚造型 (Facial Hair)')}</div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'none', label: tr('無鬍鬚') },
                      { id: 'goatee', label: tr('山羊鬍') },
                      { id: 'full_beard', label: tr('探險大鬍') }
                    ].map((fh) => (
                      <button
                        key={fh.id}
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          updateField('facialHair', fh.id as CustomCharacterConfig['facialHair']);
                        }}
                        className={`min-h-[38px] px-2 py-1.5 text-xs font-bold border-2 border-black cursor-pointer ${
                          config.facialHair === fh.id
                            ? 'bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349]'
                            : 'bg-[#323337] hover:bg-[#43454a] text-stone-200'
                        }`}
                      >
                        {fh.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <ColorSwatchRow
                label={tr('膚色 (Skin Tone)')}
                value={config.skinColor}
                swatches={SKIN_TONES}
                onChange={(hex) => updateField('skinColor', hex)}
              />
              <ColorSwatchRow
                label={tr('髮色 (Hair Color)')}
                value={config.hairColor}
                swatches={HAIR_COLORS}
                onChange={(hex) => updateField('hairColor', hex)}
              />
              <ColorSwatchRow
                label={tr('瞳孔顏色 (Eye Color)')}
                value={config.eyeColor}
                swatches={EYE_COLORS}
                onChange={(hex) => updateField('eyeColor', hex)}
              />
            </div>
          )}

          {/* Section 2: Outfit Cuts (including Female & Male Japanese Kimono) + Apparel Colors */}
          {section === 'outfit' && (
            <div className="space-y-3 max-h-[410px] overflow-y-auto pr-1">
              <div className="bg-[#1b1c1e] border-2 border-black shadow-[inset_1px_1px_0_#383a3e] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-stone-100">{tr('衣服與日式和服剪裁 (Outfit Cut)')}</span>
                  <span className="text-[11px] font-bold text-[#ffff55]">
                    {tr('含男女日式和服')}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'standard', label: tr('經典褲裝') },
                    { id: 'tunic', label: tr('冒險長衣') },
                    { id: 'hoodie', label: tr('連帽衛衣') },
                    { id: 'armor', label: tr('戰士鎧甲') },
                    { id: 'skirt', label: tr('百褶短裙') },
                    { id: 'dress', label: tr('典雅長裙') },
                    { id: 'kimono_female', label: tr('日式女和服 (振袖)') },
                    { id: 'kimono_male', label: tr('日式男和服 (紋付袴)') }
                  ].map((bs) => {
                    const active =
                      config.bodyStyle === bs.id ||
                      (bs.id === 'kimono_female' && config.bodyStyle === 'kimono');
                    return (
                      <button
                        key={bs.id}
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          setConfig((prev) => ({
                            ...prev,
                            bodyStyle: bs.id as CustomCharacterConfig['bodyStyle'],
                            gender:
                              bs.id === 'kimono_female'
                                ? 'female'
                                : bs.id === 'kimono_male'
                                ? 'male'
                                : prev.gender
                          }));
                        }}
                        className={`min-h-[42px] px-2 py-2 text-xs font-bold border-2 border-black cursor-pointer ${
                          active
                            ? 'bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349]'
                            : 'bg-[#323337] hover:bg-[#43454a] text-stone-200'
                        }`}
                      >
                        {bs.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <ColorSwatchRow
                label={tr('上衣 / 和服衣身顏色 (Shirt / Kimono)')}
                value={config.shirtColor}
                swatches={APPAREL_COLORS}
                onChange={(hex) => updateField('shirtColor', hex)}
              />
              <ColorSwatchRow
                label={tr('褲裝 / 長襪顏色 (Bottoms)')}
                value={config.pantsColor}
                swatches={APPAREL_COLORS}
                onChange={(hex) => updateField('pantsColor', hex)}
              />
              <ColorSwatchRow
                label={tr('腰帶 / 廣帶 Obi 飾邊顏色 (Belt / Obi)')}
                value={config.accentColor}
                swatches={APPAREL_COLORS}
                onChange={(hex) => updateField('accentColor', hex)}
              />
              {isSkirtOrKimono && (
                <ColorSwatchRow
                  label={tr('裙擺 / 袴服下擺色 (Skirt / Hakama)')}
                  value={config.skirtColor}
                  swatches={APPAREL_COLORS}
                  onChange={(hex) => updateField('skirtColor', hex)}
                />
              )}
              <ColorSwatchRow
                label={tr('鞋靴 / 木屐草履顏色 (Footwear)')}
                value={config.shoesColor}
                swatches={['#111827', '#3f3f46', '#5c4632', '#1b5e20', '#7f1d1d', '#fbbf24', '#f8fafc']}
                onChange={(hex) => updateField('shoesColor', hex)}
              />
            </div>
          )}

          {/* Section 3: Outerwear (Jacket, Trench, Haori, Cardigan) + Headwear (Hats, Masks, Ears) */}
          {section === 'outerwear' && (
            <div className="space-y-3 max-h-[410px] overflow-y-auto pr-1">
              <div className="bg-[#1b1c1e] border-2 border-black shadow-[inset_1px_1px_0_#383a3e] p-3 space-y-2.5">
                <div className="text-xs font-black text-stone-100">{tr('外套層樣式 (Outerwear Coat)')}</div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { id: 'none', label: tr('無外套') },
                    { id: 'jacket', label: tr('潮流夾克') },
                    { id: 'trench', label: tr('長版風衣') },
                    { id: 'haori', label: tr('日式羽織') },
                    { id: 'cardigan', label: tr('開襟毛衣') }
                  ].map((ow) => (
                    <button
                      key={ow.id}
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        updateField('outerwearStyle', ow.id as CustomCharacterConfig['outerwearStyle']);
                      }}
                      className={`min-h-[40px] px-2 py-2 text-xs font-bold border-2 border-black cursor-pointer ${
                        config.outerwearStyle === ow.id
                          ? 'bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349]'
                          : 'bg-[#323337] hover:bg-[#43454a] text-stone-200'
                      }`}
                    >
                      {ow.label}
                    </button>
                  ))}
                </div>
                {config.outerwearStyle !== 'none' && (
                  <ColorSwatchRow
                    label={tr('外套 / 羽織顏色 (Outerwear Color)')}
                    value={config.outerwearColor}
                    swatches={APPAREL_COLORS}
                    onChange={(hex) => updateField('outerwearColor', hex)}
                  />
                )}
              </div>

              <div className="bg-[#1b1c1e] border-2 border-black shadow-[inset_1px_1px_0_#383a3e] p-3 space-y-2.5">
                <div className="text-xs font-black text-stone-100">{tr('頭飾與帽子 (Headwear & Masks)')}</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'none', label: tr('無頭飾') },
                    { id: 'cap', label: tr('棒球鴨舌帽') },
                    { id: 'beanie', label: tr('保暖針織帽') },
                    { id: 'wizard_hat', label: tr('巫師尖帽') },
                    { id: 'kitsune_mask', label: tr('和風狐狸面具') },
                    { id: 'kasa', label: tr('日式浪人斗笠') },
                    { id: 'flower_crown', label: tr('花環頭飾') },
                    { id: 'headphones', label: tr('電競耳罩耳機') },
                    { id: 'cat_ears', label: tr('萌系立體貓耳') }
                  ].map((hw) => (
                    <button
                      key={hw.id}
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        updateField('headwearStyle', hw.id as CustomCharacterConfig['headwearStyle']);
                      }}
                      className={`min-h-[40px] px-2.5 py-2 text-xs font-bold border-2 border-black cursor-pointer ${
                        config.headwearStyle === hw.id
                          ? 'bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349]'
                          : 'bg-[#323337] hover:bg-[#43454a] text-stone-200'
                      }`}
                    >
                      {hw.label}
                    </button>
                  ))}
                </div>
                {config.headwearStyle !== 'none' && (
                  <ColorSwatchRow
                    label={tr('頭飾主色調 (Headwear Color)')}
                    value={config.headwearColor}
                    swatches={APPAREL_COLORS}
                    onChange={(hex) => updateField('headwearColor', hex)}
                  />
                )}
              </div>
            </div>
          )}

          {/* Section 4: 3D Accessories, Cape, Scarf, Backpack, Glasses */}
          {section === 'accessories' && (
            <div className="space-y-2.5 max-h-[410px] overflow-y-auto pr-1">
              {accessoryItems.map((acc) => {
                const enabled = Boolean(config[acc.key]);
                return (
                  <div
                    key={acc.key}
                    className={`border-2 border-black p-3 flex flex-wrap items-center justify-between gap-3 ${
                      enabled
                        ? 'bg-[#20331d] shadow-[inset_1px_1px_0_#498c35]'
                        : 'bg-[#1b1c1e] shadow-[inset_1px_1px_0_#383a3e]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-black text-white flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-[#ffff55] shrink-0" />
                        <span>{acc.label}</span>
                      </div>
                      <div className="text-[11px] text-stone-300 mt-0.5">{acc.desc}</div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {enabled && acc.colorKey && (
                        <input
                          type="color"
                          value={config[acc.colorKey]}
                          onChange={(e) => updateField(acc.colorKey!, e.target.value)}
                          title={tr('調整配件顏色')}
                          className="w-8 h-8 bg-transparent border-2 border-black cursor-pointer p-0"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          updateField(acc.key, !enabled);
                        }}
                        className={`min-h-[36px] px-3.5 py-1.5 text-xs font-black border-2 border-black cursor-pointer ${
                          enabled
                            ? 'bg-[#3c8527] text-white shadow-[inset_2px_2px_0_#6bc349]'
                            : 'bg-[#3a3b3f] hover:bg-[#4e5056] text-stone-200'
                        }`}
                      >
                        {enabled ? tr('已配戴 ✓') : tr('未配戴')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Save & Equip Action Bar */}
        <div className="pt-3 border-t-2 border-black flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-[11px] text-stone-300">
            {tr('儲存後立即於主選單、背包與 3D 遊戲世界生效')}
          </div>
          <button
            type="button"
            id="character-creator-save-btn"
            onClick={handleSaveAndEquip}
            className={`w-full sm:w-auto min-h-[44px] px-6 py-2.5 flex items-center justify-center gap-2 text-xs sm:text-sm tracking-wider ${MC_GREEN_BTN}`}
            style={{ textShadow: '2px 2px 0 #1b3d11' }}
          >
            <Check className="h-4 w-4 shrink-0" />
            <span>{tr('儲存並套用自訂角色')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
