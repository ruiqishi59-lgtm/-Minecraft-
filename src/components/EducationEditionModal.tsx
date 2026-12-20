import React, { useMemo, useState } from 'react';
import {
  Atom,
  Blocks,
  BookOpen,
  Box,
  Check,
  ChevronRight,
  Code2,
  FlaskConical,
  GraduationCap,
  Link2,
  PackagePlus,
  Play,
  RotateCcw,
  Settings as SettingsIcon,
  Trash2,
  X,
  PenLine,
  ShieldCheck
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { BiomeType, BlockType, BoardColorMode, BoardSize } from '../types';
import { soundManager } from '../game/audio';
import { addPoints } from '../utils/googleAuth';
import { canAccessOriginalEdition, getMoeInstitutionLabel, isAdminUser, isVerifiedMoeEduUser } from '../firebase';
import { useTr } from '../i18nContext';
import { ITEM_DEFINITIONS } from '../game/crafting';
import { ItemIcon } from './ItemIcon';

export interface RelativeBlockPlacement {
  dx: number;
  dy: number;
  dz: number;
  blockType: BlockType;
}

interface EducationEditionModalProps {
  isOpen: boolean;
  educationMode: boolean;
  isInWorld: boolean;
  linkedWorldName: string;
  playerPos: { x: number; y: number; z: number };
  currentBiome: BiomeType;
  authUser?: FirebaseUser | null;
  onSignInMoeAccount?: () => Promise<void> | void;
  isSigningInMoe?: boolean;
  moeAuthError?: string | null;
  onClose: () => void;
  onSwitchToOriginal: () => void;
  onEnableEducationMode: () => void;
  onOpenSettings: () => void;
  onGrantOriginalItems: (items: { id: string; count: number }[]) => {
    success: boolean;
    message: string;
  };
  onExecuteBuildInOriginalWorld: (blocks: RelativeBlockPlacement[]) => {
    success: boolean;
    placedCount: number;
    message: string;
  };
  onSpawnAndEditBoard?: (
    colorMode: BoardColorMode,
    size: BoardSize,
    text: string
  ) => {
    success: boolean;
    message: string;
  };
}

type EduTab = 'chemistry' | 'coding' | 'geometry' | 'stem' | 'boards' | 'edu_items';

type EduItemGroup = 'all' | 'science' | 'math_cs' | 'humanities';

interface EduCatalogEntry {
  id: string;
  subject: string;
  group: Exclude<EduItemGroup, 'all'>;
  kind: '方塊教具' | '隨身道具';
  summary: string;
  accent: string;
  count: number;
}

const EDU_ITEMS_CATALOG: EduCatalogEntry[] = [
  {
    id: 'globe_block',
    subject: '地理',
    group: 'humanities',
    kind: '方塊教具',
    summary: '認識七大洲、五大洋與緯經線分布的教室核心教具。',
    accent: 'border-sky-500/40 bg-sky-950/40 text-sky-300',
    count: 2
  },
  {
    id: 'microscope_block',
    subject: '生物',
    group: 'science',
    kind: '方塊教具',
    summary: '觀察細胞構造與微生物世界的光學實驗儀器。',
    accent: 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300',
    count: 2
  },
  {
    id: 'telescope_block',
    subject: '天文',
    group: 'science',
    kind: '方塊教具',
    summary: '夜間觀測星空、月球與行星運行的折射式望遠鏡。',
    accent: 'border-indigo-500/40 bg-indigo-950/40 text-indigo-300',
    count: 2
  },
  {
    id: 'chemistry_table',
    subject: '化學',
    group: 'science',
    kind: '方塊教具',
    summary: '擺放試管、燒瓶與反應試劑的專用實驗操作桌。',
    accent: 'border-cyan-500/40 bg-cyan-950/40 text-cyan-300',
    count: 2
  },
  {
    id: 'periodic_chart_block',
    subject: '化學',
    group: 'science',
    kind: '方塊教具',
    summary: '彩色分類展示元素週期與性質的教室掛圖方塊。',
    accent: 'border-teal-500/40 bg-teal-950/40 text-teal-300',
    count: 2
  },
  {
    id: 'dna_model_block',
    subject: '生物',
    group: 'science',
    kind: '方塊教具',
    summary: '呈現鹼基配對與雙螺旋結構的分子生物模型。',
    accent: 'border-fuchsia-500/40 bg-fuchsia-950/40 text-fuchsia-300',
    count: 2
  },
  {
    id: 'solar_model_block',
    subject: '天文',
    group: 'science',
    kind: '方塊教具',
    summary: '模擬八大行星繞日公轉軌道的太陽系教學模型。',
    accent: 'border-amber-500/40 bg-amber-950/40 text-amber-300',
    count: 2
  },
  {
    id: 'abacus_block',
    subject: '數學',
    group: 'math_cs',
    kind: '方塊教具',
    summary: '培養進位概念、心算思維與數感訓練的算盤計算台。',
    accent: 'border-orange-500/40 bg-orange-950/40 text-orange-300',
    count: 2
  },
  {
    id: 'robot_kit_block',
    subject: '資訊',
    group: 'math_cs',
    kind: '方塊教具',
    summary: '結合感測器與積木程式設計的創客機器人模組。',
    accent: 'border-lime-500/40 bg-lime-950/40 text-lime-300',
    count: 2
  },
  {
    id: 'easel_block',
    subject: '藝術',
    group: 'humanities',
    kind: '方塊教具',
    summary: '進行色彩學練習、風景寫生與海報創作的美術畫架。',
    accent: 'border-rose-500/40 bg-rose-950/40 text-rose-300',
    count: 2
  },
  {
    id: 'compass_table',
    subject: '地理',
    group: 'humanities',
    kind: '方塊教具',
    summary: '判讀東西南北方位與繪製校園地形圖的測繪桌。',
    accent: 'border-yellow-500/40 bg-yellow-950/40 text-yellow-300',
    count: 2
  },
  {
    id: 'music_metronome_block',
    subject: '音樂',
    group: 'humanities',
    kind: '方塊教具',
    summary: '學習節奏拍號與音準律動的課堂節拍器音樂台。',
    accent: 'border-violet-500/40 bg-violet-950/40 text-violet-300',
    count: 2
  },
  {
    id: 'notebook',
    subject: '探究',
    group: 'math_cs',
    kind: '隨身道具',
    summary: '隨時記錄觀察假設、實驗數據與課堂重點的筆記本。',
    accent: 'border-blue-500/40 bg-blue-950/40 text-blue-300',
    count: 2
  },
  {
    id: 'magnifying_glass',
    subject: '生態',
    group: 'science',
    kind: '隨身道具',
    summary: '戶外探索植物葉脈、礦石紋理與昆蟲細節的放大鏡。',
    accent: 'border-emerald-500/40 bg-emerald-950/40 text-emerald-300',
    count: 2
  },
  {
    id: 'diploma_scroll',
    subject: '表揚',
    group: 'humanities',
    kind: '隨身道具',
    summary: '頒發給完成專題研究與團隊任務的榮譽學習證書。',
    accent: 'border-amber-500/40 bg-amber-950/40 text-amber-300',
    count: 2
  }
];

interface ElementInfo {
  z: number;
  symbol: string;
  name: string;
  defaultNeutrons: number;
  category: string;
  accent: string;
}

const ELEMENTS: ElementInfo[] = [
  { z: 1, symbol: 'H', name: '氫 (Hydrogen)', defaultNeutrons: 0, category: '非金屬', accent: '#38bdf8' },
  { z: 2, symbol: 'He', name: '氦 (Helium)', defaultNeutrons: 2, category: '惰性氣體', accent: '#c084fc' },
  { z: 3, symbol: 'Li', name: '鋰 (Lithium)', defaultNeutrons: 4, category: '鹼金屬', accent: '#f472b6' },
  { z: 4, symbol: 'Be', name: '鈹 (Beryllium)', defaultNeutrons: 5, category: '鹼土金屬', accent: '#fb923c' },
  { z: 5, symbol: 'B', name: '硼 (Boron)', defaultNeutrons: 6, category: '類金屬', accent: '#a3e635' },
  { z: 6, symbol: 'C', name: '碳 (Carbon)', defaultNeutrons: 6, category: '非金屬', accent: '#94a3b8' },
  { z: 7, symbol: 'N', name: '氮 (Nitrogen)', defaultNeutrons: 7, category: '非金屬', accent: '#60a5fa' },
  { z: 8, symbol: 'O', name: '氧 (Oxygen)', defaultNeutrons: 8, category: '非金屬', accent: '#f87171' },
  { z: 9, symbol: 'F', name: '氟 (Fluorine)', defaultNeutrons: 10, category: '鹵素', accent: '#facc15' },
  { z: 10, symbol: 'Ne', name: '氖 (Neon)', defaultNeutrons: 10, category: '惰性氣體', accent: '#c084fc' },
  { z: 11, symbol: 'Na', name: '鈉 (Sodium)', defaultNeutrons: 12, category: '鹼金屬', accent: '#f472b6' },
  { z: 12, symbol: 'Mg', name: '鎂 (Magnesium)', defaultNeutrons: 12, category: '鹼土金屬', accent: '#fb923c' },
  { z: 13, symbol: 'Al', name: '鋁 (Aluminum)', defaultNeutrons: 14, category: '貧金屬', accent: '#cbd5e1' },
  { z: 14, symbol: 'Si', name: '矽 (Silicon)', defaultNeutrons: 14, category: '類金屬', accent: '#a3e635' },
  { z: 15, symbol: 'P', name: '磷 (Phosphorus)', defaultNeutrons: 16, category: '非金屬', accent: '#fbbf24' },
  { z: 16, symbol: 'S', name: '硫 (Sulfur)', defaultNeutrons: 16, category: '非金屬', accent: '#eab308' },
  { z: 17, symbol: 'Cl', name: '氯 (Chlorine)', defaultNeutrons: 18, category: '鹵素', accent: '#4ade80' },
  { z: 18, symbol: 'Ar', name: '氬 (Argon)', defaultNeutrons: 22, category: '惰性氣體', accent: '#c084fc' },
  { z: 19, symbol: 'K', name: '鉀 (Potassium)', defaultNeutrons: 20, category: '鹼金屬', accent: '#f472b6' },
  { z: 20, symbol: 'Ca', name: '鈣 (Calcium)', defaultNeutrons: 20, category: '鹼土金屬', accent: '#fb923c' },
  { z: 26, symbol: 'Fe', name: '鐵 (Iron)', defaultNeutrons: 30, category: '過渡金屬', accent: '#d97706' }
];

interface CompoundRecipe {
  id: string;
  formula: string;
  name: string;
  requires: { symbol: string; count: number }[];
  scienceNote: string;
  originalRewards: { id: string; label: string; count: number }[];
}

const COMPOUNDS: CompoundRecipe[] = [
  {
    id: 'silica_glass',
    formula: 'SiO₂',
    name: '二氧化矽晶體（石英與玻璃）',
    requires: [
      { symbol: 'Si', count: 1 },
      { symbol: 'O', count: 2 }
    ],
    scienceNote: '矽與兩個氧原子以共價網狀結構鍵結，高溫熔融冷卻後即形成透明玻璃與石英塊。',
    originalRewards: [
      { id: 'glass', label: '玻璃', count: 6 },
      { id: 'quartz_block', label: '平滑石英塊', count: 2 }
    ]
  },
  {
    id: 'diamond_lattice',
    formula: 'C (晶格)',
    name: '高壓四面體碳結晶（鑽石）',
    requires: [{ symbol: 'C', count: 4 }],
    scienceNote: '碳原子在高溫高壓下形成 sp³ 四面體共價晶格，構成自然界最堅硬的鑽石礦晶體。',
    originalRewards: [{ id: 'diamond_ore', label: '鑽石礦石', count: 2 }]
  },
  {
    id: 'iron_oxide',
    formula: 'Fe₂O₃',
    name: '氧化鐵礦石（赤鐵礦）',
    requires: [
      { symbol: 'Fe', count: 2 },
      { symbol: 'O', count: 3 }
    ],
    scienceNote: '鐵與氧氣結合形成穩定氧化鐵化合物，是地殼中煉鐵與紅石顏料的重要礦物來源。',
    originalRewards: [{ id: 'iron_ore', label: '鐵礦石', count: 4 }]
  },
  {
    id: 'phosphor_lantern',
    formula: 'P₄ + S',
    name: '化學發光照明體',
    requires: [
      { symbol: 'P', count: 2 },
      { symbol: 'S', count: 1 }
    ],
    scienceNote: '磷的化學放能反應可釋放可見光子，結合琉璃燈罩即可成為原版世界永久光源！',
    originalRewards: [
      { id: 'glowstone', label: '螢石', count: 2 },
      { id: 'lantern', label: '照明燈籠', count: 2 }
    ]
  },
  {
    id: 'saline_cryo',
    formula: 'NaCl + H₂O',
    name: '氯化鈉冷卻結晶體',
    requires: [
      { symbol: 'Na', count: 1 },
      { symbol: 'Cl', count: 1 },
      { symbol: 'H', count: 2 },
      { symbol: 'O', count: 1 }
    ],
    scienceNote: '鈉離子與氯離子在水分子極性作用下解離，可製成冷卻雪磚與實驗室彩繪玻璃。',
    originalRewards: [
      { id: 'snow_block', label: '雪方塊', count: 4 },
      { id: 'tinted_glass', label: '彩繪玻璃', count: 2 }
    ]
  },
  {
    id: 'black_powder',
    formula: 'KNO₃ + C + S',
    name: '古典反應火藥模組',
    requires: [
      { symbol: 'K', count: 1 },
      { symbol: 'N', count: 1 },
      { symbol: 'O', count: 3 },
      { symbol: 'C', count: 1 },
      { symbol: 'S', count: 1 }
    ],
    scienceNote: '氧化劑硝酸鉀 (KNO₃) 與燃料碳、硫發生快速氧化還原反應，釋放大量氣體膨脹能量。',
    originalRewards: [{ id: 'tnt', label: 'TNT 炸藥', count: 1 }]
  }
];

type CodeStep =
  | { kind: 'forward' }
  | { kind: 'left' }
  | { kind: 'right' }
  | { kind: 'up' }
  | { kind: 'down' }
  | { kind: 'place'; blockType: BlockType };

const CODE_BLOCK_PALETTE: { blockType: BlockType; label: string; color: string }[] = [
  { blockType: 'quartz_block', label: '平滑石英', color: '#e7e5e4' },
  { blockType: 'glass', label: '透明玻璃', color: '#7dd3fc' },
  { blockType: 'brick', label: '紅磚方塊', color: '#b45309' },
  { blockType: 'stone_bricks', label: '裝飾石磚', color: '#94a3b8' },
  { blockType: 'emerald_block', label: '綠寶石塊', color: '#10b981' },
  { blockType: 'glowstone', label: '螢石燈塊', color: '#facc15' },
  { blockType: 'planks', label: '橡木木板', color: '#d97706' }
];

const CODE_PRESETS: { name: string; steps: CodeStep[] }[] = [
  {
    name: '3×3 石英實驗平台',
    steps: [
      { kind: 'place', blockType: 'quartz_block' },
      { kind: 'forward' },
      { kind: 'place', blockType: 'quartz_block' },
      { kind: 'forward' },
      { kind: 'place', blockType: 'quartz_block' },
      { kind: 'right' },
      { kind: 'forward' },
      { kind: 'place', blockType: 'glowstone' },
      { kind: 'right' },
      { kind: 'forward' },
      { kind: 'place', blockType: 'quartz_block' },
      { kind: 'forward' },
      { kind: 'place', blockType: 'quartz_block' },
      { kind: 'left' },
      { kind: 'forward' },
      { kind: 'place', blockType: 'quartz_block' },
      { kind: 'left' },
      { kind: 'forward' },
      { kind: 'place', blockType: 'quartz_block' },
      { kind: 'forward' },
      { kind: 'place', blockType: 'quartz_block' }
    ]
  },
  {
    name: '階梯迴圈塔 (上升幾何)',
    steps: [
      { kind: 'place', blockType: 'stone_bricks' },
      { kind: 'forward' },
      { kind: 'up' },
      { kind: 'place', blockType: 'stone_bricks' },
      { kind: 'forward' },
      { kind: 'up' },
      { kind: 'place', blockType: 'stone_bricks' },
      { kind: 'right' },
      { kind: 'forward' },
      { kind: 'up' },
      { kind: 'place', blockType: 'emerald_block' },
      { kind: 'forward' },
      { kind: 'up' },
      { kind: 'place', blockType: 'glowstone' }
    ]
  },
  {
    name: '玻璃觀察雙柱門框',
    steps: [
      { kind: 'place', blockType: 'brick' },
      { kind: 'up' },
      { kind: 'place', blockType: 'glass' },
      { kind: 'up' },
      { kind: 'place', blockType: 'brick' },
      { kind: 'right' },
      { kind: 'forward' },
      { kind: 'place', blockType: 'glowstone' },
      { kind: 'forward' },
      { kind: 'place', blockType: 'brick' },
      { kind: 'down' },
      { kind: 'place', blockType: 'glass' },
      { kind: 'down' },
      { kind: 'place', blockType: 'brick' }
    ]
  }
];

interface StemQuestion {
  id: string;
  subject: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const STEM_QUESTIONS: StemQuestion[] = [
  {
    id: 'q1',
    subject: '化學反應',
    prompt: '在原版世界中製作透明玻璃需要沙子（主要成分是二氧化矽），其化學式為何？',
    options: ['CO₂', 'SiO₂', 'NaCl', 'Fe₂O₃'],
    correctIndex: 1,
    explanation: '沙子與石英的主要化學成分是二氧化矽 (SiO₂)，由 1 個矽原子與 2 個氧原子組成。'
  },
  {
    id: 'q2',
    subject: '空間幾何',
    prompt: '若你在原版世界建造一個「寬 4 × 深 3 × 高 5」的實心磚塊長方體，共需要多少個方塊？',
    options: ['12 個', '47 個', '60 個', '94 個'],
    correctIndex: 2,
    explanation: '體積公式 V = W × D × H = 4 × 3 × 5 = 60 個方塊；表面積則為 2×(12+20+15) = 94 個面。'
  },
  {
    id: 'q3',
    subject: '原子結構',
    prompt: '一個中性碳原子 (原子序 Z = 6) 擁有 6 個質子，它需要多少個電子才能保持電中性？',
    options: ['2 個電子', '4 個電子', '6 個電子', '12 個電子'],
    correctIndex: 2,
    explanation: '質子帶 +1 正電、電子帶 -1 負電，兩者數量相等 (6 = 6) 時淨電荷為 0，屬於電中性原子。'
  },
  {
    id: 'q4',
    subject: '程式邏輯',
    prompt: '若程式代理人重複執行「前進 1 格 → 放置方塊 → 右轉 90°」共 4 次，會在地上畫出什麼圖形？',
    options: ['一條直線', '封閉 2×2 正方形迴圈', '階梯斜坡', '直角三角形'],
    correctIndex: 1,
    explanation: '每次轉向 90° 執行 4 次總共旋轉 360°，正好回到原點形成封閉四邊形！'
  }
];

function getShellDistribution(electrons: number): number[] {
  const caps = [2, 8, 8, 8];
  const dist: number[] = [];
  let rem = Math.max(0, electrons);
  for (const cap of caps) {
    if (rem <= 0) break;
    const take = Math.min(cap, rem);
    dist.push(take);
    rem -= take;
  }
  return dist;
}

export const EducationEditionModal: React.FC<EducationEditionModalProps> = ({
  isOpen,
  educationMode,
  isInWorld,
  linkedWorldName,
  playerPos,
  currentBiome,
  authUser,
  onSignInMoeAccount,
  isSigningInMoe = false,
  moeAuthError = null,
  onClose,
  onSwitchToOriginal,
  onEnableEducationMode,
  onOpenSettings,
  onGrantOriginalItems,
  onExecuteBuildInOriginalWorld,
  onSpawnAndEditBoard
}) => {
  const { tr } = useTr();
  const [activeTab, setActiveTab] = useState<EduTab>('boards');
  const [eduItemGroup, setEduItemGroup] = useState<EduItemGroup>('all');
  const [statusBanner, setStatusBanner] = useState<{ ok: boolean; text: string } | null>(null);

  // Chemistry Lab state
  const [protons, setProtons] = useState<number>(6);
  const [neutrons, setNeutrons] = useState<number>(6);
  const [electrons, setElectrons] = useState<number>(6);
  const [elementTray, setElementTray] = useState<Record<string, number>>({
    Si: 2,
    O: 4,
    C: 4,
    H: 2,
    Na: 1,
    Cl: 1
  });

  // Code Builder state
  const [codeSteps, setCodeSteps] = useState<CodeStep[]>(CODE_PRESETS[0].steps);
  const [selectedCodeBlock, setSelectedCodeBlock] = useState<BlockType>('quartz_block');

  // Geometry Lab state
  const [geoW, setGeoW] = useState<number>(4);
  const [geoD, setGeoD] = useState<number>(3);
  const [geoH, setGeoH] = useState<number>(3);
  const [geoHollow, setGeoHollow] = useState<boolean>(true);
  const [geoBlock, setGeoBlock] = useState<BlockType>('glass');

  // STEM Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [stemClaimed, setStemClaimed] = useState<boolean>(false);

  // Blackboard / Whiteboard Studio state
  const [boardColor, setBoardColor] = useState<BoardColorMode>('black');
  const [boardSize, setBoardSize] = useState<BoardSize>('board');
  const [boardDraftText, setBoardDraftText] = useState<string>(() =>
    tr('【盜版Rickie 教育版課堂】\n1. 黑板 (黑底白字) & 白板 (白底黑字)\n2. 右鍵點擊世界中白板即可隨時改寫！')
  );

  const matchedElement = useMemo(
    () => ELEMENTS.find((e) => e.z === protons) || null,
    [protons]
  );

  const netCharge = protons - electrons;
  const shells = useMemo(() => getShellDistribution(electrons), [electrons]);

  const simulatedCodeTrace = useMemo(() => {
    let x = 0;
    let y = 0;
    let z = 0;
    let dir = 0; // 0: +Z (forward), 1: +X (right), 2: -Z, 3: -X
    const dirVectors = [
      { dx: 0, dz: 1 },
      { dx: 1, dz: 0 },
      { dx: 0, dz: -1 },
      { dx: -1, dz: 0 }
    ];
    const placements: RelativeBlockPlacement[] = [];
    const pathPoints: { x: number; z: number }[] = [{ x: 0, z: 0 }];

    for (const step of codeSteps) {
      if (step.kind === 'forward') {
        x += dirVectors[dir].dx;
        z += dirVectors[dir].dz;
        pathPoints.push({ x, z });
      } else if (step.kind === 'left') {
        dir = (dir + 3) % 4;
      } else if (step.kind === 'right') {
        dir = (dir + 1) % 4;
      } else if (step.kind === 'up') {
        y = Math.min(12, y + 1);
      } else if (step.kind === 'down') {
        y = Math.max(-4, y - 1);
      } else if (step.kind === 'place') {
        placements.push({ dx: x, dy: y, dz: z, blockType: step.blockType });
      }
    }
    return { placements, pathPoints, finalPos: { x, y, z }, dir };
  }, [codeSteps]);

  const geometryMetrics = useMemo(() => {
    const volume = geoW * geoD * geoH;
    const surfaceArea = 2 * (geoW * geoD + geoW * geoH + geoD * geoH);
    const innerVolume =
      geoHollow && geoW > 2 && geoD > 2 && geoH > 2
        ? (geoW - 2) * (geoD - 2) * (geoH - 2)
        : 0;
    const blocksNeeded = volume - innerVolume;
    return { volume, surfaceArea, blocksNeeded };
  }, [geoW, geoD, geoH, geoHollow]);

  const stemScore = useMemo(() => {
    return STEM_QUESTIONS.reduce((acc, q) => {
      return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
    }, 0);
  }, [selectedAnswers]);

  if (!isOpen) return null;

  const notify = (ok: boolean, text: string) => {
    setStatusBanner({ ok, text });
  };

  const handleSelectElementPreset = (el: ElementInfo) => {
    soundManager.playButtonClick();
    setProtons(el.z);
    setNeutrons(el.defaultNeutrons);
    setElectrons(el.z);
  };

  const handleStoreElement = () => {
    if (!matchedElement) {
      soundManager.playButtonClick();
      notify(false, tr('目前質子數 Z={z} 不在基礎元素庫中，請調整為 1–20 或 26 (鐵)。', { z: protons }));
      return;
    }
    soundManager.playCraftSuccess();
    setElementTray((prev) => ({
      ...prev,
      [matchedElement.symbol]: (prev[matchedElement.symbol] || 0) + 1
    }));
    notify(
      true,
      tr('已合成並收錄元素：{name} ({symbol})！', {
        name: tr(matchedElement.name),
        symbol: matchedElement.symbol
      })
    );
  };

  const handleSynthesizeCompound = (compound: CompoundRecipe) => {
    const hasAll = compound.requires.every((req) => (elementTray[req.symbol] || 0) >= req.count);
    if (!hasAll) {
      soundManager.playButtonClick();
      notify(
        false,
        tr('元素庫存不足以合成 {formula}，請先在上方構造並收錄所需元素。', {
          formula: compound.formula
        })
      );
      return;
    }

    const res = onGrantOriginalItems(
      compound.originalRewards.map((r) => ({ id: r.id, count: r.count }))
    );
    if (!res.success) {
      soundManager.playButtonClick();
      notify(false, tr(res.message));
      return;
    }

    soundManager.playCraftSuccess();
    setElementTray((prev) => {
      const next = { ...prev };
      for (const req of compound.requires) {
        next[req.symbol] = Math.max(0, (next[req.symbol] || 0) - req.count);
      }
      return next;
    });
    notify(
      true,
      tr('已合成 {formula} 並傳送至原版背包：{rewards}', {
        formula: compound.formula,
        rewards: compound.originalRewards.map((r) => `${tr(r.label)} ×${r.count}`).join('、')
      })
    );
  };

  const handleRunCodeInOriginalWorld = () => {
    if (simulatedCodeTrace.placements.length === 0) {
      soundManager.playButtonClick();
      notify(false, tr('程式指令清單中沒有「放置方塊」指令，請先加入放置動作。'));
      return;
    }
    const result = onExecuteBuildInOriginalWorld(simulatedCodeTrace.placements);
    if (result.success) {
      soundManager.playCraftSuccess();
    } else {
      soundManager.playButtonClick();
    }
    notify(result.success, tr(result.message));
  };

  const handleSpawnGeometryInOriginalWorld = () => {
    const blocks: RelativeBlockPlacement[] = [];
    const offsetX = -Math.floor(geoW / 2);
    for (let x = 0; x < geoW; x++) {
      for (let y = 0; y < geoH; y++) {
        for (let z = 0; z < geoD; z++) {
          const isEdge =
            x === 0 || x === geoW - 1 || y === 0 || y === geoH - 1 || z === 0 || z === geoD - 1;
          if (!geoHollow || isEdge) {
            blocks.push({ dx: offsetX + x, dy: y, dz: z, blockType: geoBlock });
          }
        }
      }
    }
    const result = onExecuteBuildInOriginalWorld(blocks);
    if (result.success) {
      soundManager.playCraftSuccess();
    } else {
      soundManager.playButtonClick();
    }
    notify(result.success, tr(result.message));
  };

  const handleClaimStemReward = () => {
    if (stemScore < STEM_QUESTIONS.length) {
      soundManager.playButtonClick();
      notify(
        false,
        tr('尚需答對全部 {count} 題才能領取原版滿分獎勵！', { count: STEM_QUESTIONS.length })
      );
      return;
    }
    if (stemClaimed) {
      notify(true, tr('你已領取過本次 STEM 滿分原版獎勵！'));
      return;
    }
    if (!educationMode) {
      addPoints(50);
    }
    const invRes = onGrantOriginalItems([
      { id: 'emerald_block', count: 2 },
      { id: 'bookshelf', count: 2 }
    ]);
    soundManager.playCraftSuccess();
    setStemClaimed(true);
    notify(
      true,
      educationMode
        ? invRes.success
          ? tr('恭喜全對！已將「綠寶石方塊 ×2、書架 ×2」教學獎勵方塊發放至世界背包！')
          : tr('恭喜全對！完成教育版 STEM 滿分學習認證（進入世界即可領取教學方塊）！')
        : invRes.success
        ? tr('恭喜全對！已發放「綠寶石方塊 ×2、書架 ×2」至你的原版世界背包，並累積 50 學習獎勵點數！')
        : tr('恭喜全對！已累積 50 學習獎勵點數至你的原版帳號（進入原版世界後即可搭配使用）。')
    );
  };

  const biomeDisplayLabel = tr(
    currentBiome === 'desert'
      ? '沙漠'
      : currentBiome === 'snow'
      ? '雪地'
      : currentBiome === 'swamp'
      ? '沼澤'
      : currentBiome === 'mountains'
      ? '山地'
      : currentBiome === 'forest'
      ? '森林'
      : currentBiome === 'heaven'
      ? '天堂'
      : '平原'
  );

  return (
    <div
      id="education-edition-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 sm:p-5 pt-safe pb-safe backdrop-blur-sm select-none"
      style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
    >
      <div className="relative flex h-[90dvh] max-h-[760px] w-full max-w-5xl flex-col border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden rounded-xl">
        {/* Top Bar: Clean 3-zone header linking Education Edition <-> Original Edition */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-950 px-5 py-3.5 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-600/20 border border-sky-500/40 text-sky-400">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-white whitespace-nowrap truncate">
                {tr('盜版Rickie 教育版 (Education Edition)')}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="flex items-center gap-1 text-emerald-400 font-medium">
                  <Link2 className="h-3.5 w-3.5" />
                  {tr('已連結原版：')}
                  <strong className="text-slate-200">{linkedWorldName}</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>{tr(isInWorld ? '原版世界同步中' : '主選單待機中')}</span>
                <span aria-hidden="true">·</span>
                <span>{tr(educationMode ? '教育模式已啟用' : '僅預覽實驗室')}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!educationMode ? (
              <button
                type="button"
                onClick={() => {
                  soundManager.playCraftSuccess();
                  onEnableEducationMode();
                  notify(true, tr('已於設定中啟用「教育版模式」，並維持與原版世界同步！'));
                }}
                className="min-h-[40px] rounded-lg border border-sky-500/60 bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-500 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {tr('啟用教育版模式')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  soundManager.playButtonClick();
                  onSwitchToOriginal();
                }}
                className="min-h-[40px] rounded-lg border border-amber-500/60 bg-amber-600/90 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-500 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {tr(
                  canAccessOriginalEdition(authUser) || isAdminUser(authUser)
                    ? '切換回原版模式'
                    : '🔐 切換一般帳號解鎖原版'
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundManager.playButtonClick();
                onOpenSettings();
              }}
              className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <SettingsIcon className="h-3.5 w-3.5" />
              <span>{tr('返回設定')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundManager.playButtonClick();
                onClose();
              }}
              aria-label={tr('關閉教育版視窗')}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:bg-rose-700 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* MOE Education Account Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-5 py-2.5 text-xs shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck
              className={`h-4 w-4 shrink-0 ${
                isVerifiedMoeEduUser(authUser) ? 'text-emerald-400' : 'text-amber-400'
              }`}
            />
            {isVerifiedMoeEduUser(authUser) ? (
              <span className="text-emerald-300 font-semibold truncate">
                {tr('● 已驗證教育部教育版帳號：{email} ({label})', {
                  email: authUser?.email || '',
                  label: tr(getMoeInstitutionLabel(authUser?.email))
                })}
              </span>
            ) : (
              <span className="text-amber-300 font-semibold">
                {tr('▲ 教育部帳號狀態：尚未登入 @mail.edu.tw / @go.edu.tw / *.edu.tw 教育帳號')}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {moeAuthError && <span className="text-rose-300 font-medium">{tr(moeAuthError)}</span>}
            {onSignInMoeAccount && (
              <button
                type="button"
                disabled={isSigningInMoe}
                onClick={() => {
                  soundManager.playButtonClick();
                  onSignInMoeAccount();
                }}
                className="min-h-[34px] rounded-lg border border-sky-400/70 bg-sky-700 hover:bg-sky-600 px-3 py-1 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                {tr(
                  isSigningInMoe
                    ? '驗證中...'
                    : isVerifiedMoeEduUser(authUser)
                    ? '🎓 切換教育部帳號'
                    : '🎓 使用教育部帳號登入'
                )}
              </button>
            )}
          </div>
        </div>

        {/* Segmented Module Tabs */}
        <nav className="grid grid-cols-2 sm:grid-cols-6 gap-1 border-b border-slate-800 bg-slate-900/95 p-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              setActiveTab('boards');
            }}
            className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'boards'
                ? 'bg-slate-100 text-slate-900 shadow-sm'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <PenLine className="h-4 w-4 shrink-0" />
            <span>{tr('白板與黑板')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              setActiveTab('chemistry');
            }}
            className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'chemistry'
                ? 'bg-sky-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <FlaskConical className="h-4 w-4 shrink-0" />
            <span>{tr('化學元素實驗室')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              setActiveTab('coding');
            }}
            className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'coding'
                ? 'bg-emerald-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Code2 className="h-4 w-4 shrink-0" />
            <span>{tr('方塊程式建造')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              setActiveTab('geometry');
            }}
            className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'geometry'
                ? 'bg-amber-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Box className="h-4 w-4 shrink-0" />
            <span>{tr('3D 幾何與座標')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              setActiveTab('stem');
            }}
            className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'stem'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Atom className="h-4 w-4 shrink-0" />
            <span>{tr('STEM 課題測驗')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              setActiveTab('edu_items');
            }}
            className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'edu_items'
                ? 'bg-teal-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span>{tr('教具與物品')}</span>
          </button>
        </nav>

        {/* Live Feedback Banner */}
        {statusBanner && (
          <div
            className={`flex items-center justify-between gap-3 border-b px-5 py-2.5 text-xs font-medium shrink-0 ${
              statusBanner.ok
                ? 'border-emerald-800 bg-emerald-950/80 text-emerald-200'
                : 'border-amber-800 bg-amber-950/80 text-amber-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="font-bold">
                {tr(statusBanner.ok ? '● 完成' : '▲ 提示')}
              </span>
              <span>{statusBanner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setStatusBanner(null)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              {tr('關閉')}
            </button>
          </div>
        )}

        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 touch-pan-y">
          {/* ========================================================== */}
          {/* TAB 1: CHEMISTRY LAB                                       */}
          {/* ========================================================== */}
          {activeTab === 'chemistry' && (
            <div className="space-y-6">
              {/* Two-zone split: Interactive Bohr Stage (left) + Particle Controls (right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Interactive Stage */}
                <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs text-slate-400">
                        {tr('元素構造器 · 原子序 Z = ')}{' '}
                        <span className="font-mono tabular-nums text-sky-300">{protons}</span>
                      </div>
                      <h2 className="mt-1 text-xl font-semibold text-white">
                        {matchedElement
                          ? tr(matchedElement.name)
                          : tr('未知同位素 (Z = {z})', { z: protons })}
                      </h2>
                    </div>

                    <div className="text-right font-mono tabular-nums">
                      <div
                        className="inline-flex h-12 w-12 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-xl font-bold"
                        style={{ color: matchedElement?.accent || '#94a3b8' }}
                      >
                        {matchedElement ? matchedElement.symbol : '?'}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400">
                        {tr('質量數 {mass}', { mass: protons + neutrons })}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Bohr Atom SVG */}
                  <div className="my-4 flex items-center justify-center">
                    <svg viewBox="0 0 260 260" className="h-56 w-56 sm:h-64 sm:w-64">
                      {/* Electron shells */}
                      {shells.map((count, shellIdx) => {
                        const radius = 44 + shellIdx * 24;
                        return (
                          <g key={shellIdx}>
                            <circle
                              cx="130"
                              cy="130"
                              r={radius}
                              fill="none"
                              stroke="rgba(56, 189, 248, 0.28)"
                              strokeWidth="1.5"
                              strokeDasharray="4 3"
                            />
                            {Array.from({ length: count }).map((_, eIdx) => {
                              const angle = (Math.PI * 2 * eIdx) / count - Math.PI / 2;
                              const ex = 130 + Math.cos(angle) * radius;
                              const ey = 130 + Math.sin(angle) * radius;
                              return (
                                <circle
                                  key={eIdx}
                                  cx={ex}
                                  cy={ey}
                                  r="4.5"
                                  fill="#38bdf8"
                                  stroke="#0f172a"
                                  strokeWidth="1.2"
                                />
                              );
                            })}
                          </g>
                        );
                      })}

                      {/* Nucleus cluster */}
                      <circle
                        cx="130"
                        cy="130"
                        r={Math.min(24, 10 + Math.sqrt(protons + neutrons) * 2)}
                        fill={matchedElement?.accent || '#64748b'}
                        opacity="0.22"
                      />
                      <circle
                        cx="130"
                        cy="130"
                        r="14"
                        fill="#1e293b"
                        stroke={matchedElement?.accent || '#94a3b8'}
                        strokeWidth="2"
                      />
                      <text
                        x="130"
                        y="134"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="12"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {matchedElement ? matchedElement.symbol : `Z${protons}`}
                      </text>
                    </svg>
                  </div>

                  {/* Scientific State Summary (never hue-only) */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-3 text-xs">
                    <div className="font-mono tabular-nums text-slate-300">
                      {tr('電子組態：')}[{shells.join(' · ') || '0'}]
                    </div>
                    <div
                      className={`font-semibold ${
                        netCharge === 0
                          ? 'text-emerald-400'
                          : netCharge > 0
                          ? 'text-amber-400'
                          : 'text-sky-400'
                      }`}
                    >
                      {netCharge === 0
                        ? tr('● 電中性原子 (淨電荷 0)')
                        : netCharge > 0
                        ? tr('▲ 陽離子 (+{q})', { q: netCharge })
                        : tr('▼ 陰離子 ({q})', { q: netCharge })}
                    </div>
                  </div>
                </div>

                {/* Control Deck */}
                <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-4">
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-white">{tr('次原子粒子參數')}</h3>

                    {/* Protons */}
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-rose-300 font-medium">{tr('質子 (Protons, +)')}</span>
                        <span className="font-mono tabular-nums text-white">{tr('{count} 個', { count: protons })}</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="26"
                        value={protons}
                        onChange={(e) => setProtons(Number(e.target.value))}
                        className="w-full accent-rose-500 cursor-pointer"
                      />
                    </div>

                    {/* Neutrons */}
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-slate-300 font-medium">{tr('中子 (Neutrons, 0)')}</span>
                        <span className="font-mono tabular-nums text-white">{tr('{count} 個', { count: neutrons })}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="32"
                        value={neutrons}
                        onChange={(e) => setNeutrons(Number(e.target.value))}
                        className="w-full accent-slate-400 cursor-pointer"
                      />
                    </div>

                    {/* Electrons */}
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-sky-300 font-medium">{tr('電子 (Electrons, -)')}</span>
                        <span className="font-mono tabular-nums text-white">{tr('{count} 個', { count: electrons })}</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="26"
                        value={electrons}
                        onChange={(e) => setElectrons(Number(e.target.value))}
                        className="w-full accent-sky-500 cursor-pointer"
                      />
                    </div>

                    {/* Quick Element Presets */}
                    <div>
                      <div className="text-xs text-slate-400 mb-2">{tr('快速選取常用元素：')}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {[1, 6, 7, 8, 11, 14, 15, 16, 17, 19, 26].map((z) => {
                          const el = ELEMENTS.find((item) => item.z === z)!;
                          const active = protons === z;
                          return (
                            <button
                              key={z}
                              type="button"
                              onClick={() => handleSelectElementPreset(el)}
                              className={`min-h-[36px] min-w-[40px] rounded border px-2 py-1 text-xs font-mono font-bold transition-colors cursor-pointer ${
                                active
                                  ? 'border-sky-400 bg-sky-600/30 text-white'
                                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                              }`}
                            >
                              {el.symbol}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleStoreElement}
                    className="w-full min-h-[44px] rounded-lg bg-sky-600 hover:bg-sky-500 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    {tr('收錄目前元素至合成台 ({symbol})', {
                      symbol: matchedElement ? matchedElement.symbol : tr('無法收錄')
                    })}
                  </button>
                </div>
              </div>

              {/* Compound Synthesizer linked to Original World Inventory */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      {tr('化合物反應台 · 合成後直接匯入原版背包')}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {tr('目前元素庫存：')}
                      {Object.entries(elementTray)
                        .filter(([, count]) => count > 0)
                        .map(([sym, count]) => `${sym}×${count}`)
                        .join(' · ') || tr('空')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {COMPOUNDS.map((comp) => {
                    const canMake = comp.requires.every(
                      (req) => (elementTray[req.symbol] || 0) >= req.count
                    );
                    return (
                      <div
                        key={comp.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-sm font-semibold text-white">{tr(comp.name)}</h4>
                            <span className="font-mono text-xs font-bold text-sky-300">
                              {tr(comp.formula)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                            {tr(comp.scienceNote)}
                          </p>
                          <div className="mt-2.5 text-xs text-slate-300 font-mono tabular-nums">
                            {tr('需要元素：')}
                            {comp.requires
                              .map((r) => `${r.symbol}×${r.count}`)
                              .join(' + ')}
                          </div>
                          <div className="mt-1 text-xs text-emerald-300 font-medium">
                            {tr('原版產物：')}
                            {comp.originalRewards
                              .map((r) => `${tr(r.label)} ×${r.count}`)
                              .join('、')}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSynthesizeCompound(comp)}
                          className={`min-h-[42px] w-full rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                            canMake
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              : 'border border-slate-700 bg-slate-900 text-slate-400 hover:bg-slate-800'
                          }`}
                        >
                          {tr(canMake ? '合成並傳送至原版背包' : '元素不足（點擊檢視缺口）')}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* TAB 2: CODE BUILDER (LINKED TO 3D WORLD)                   */}
          {/* ========================================================== */}
          {activeTab === 'coding' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Left Zone: Live Top-Down Agent Path Preview */}
              <div className="lg:col-span-6 flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      {tr('代理人建造路徑預覽 (俯視圖)')}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5 font-mono tabular-nums">
                      {tr('預計放置 {count} 個方塊 · 終點偏移 ({x}, {y}, {z})', {
                        count: simulatedCodeTrace.placements.length,
                        x: simulatedCodeTrace.finalPos.x,
                        y: simulatedCodeTrace.finalPos.y,
                        z: simulatedCodeTrace.finalPos.z
                      })}
                    </p>
                  </div>
                </div>

                {/* SVG Grid Preview */}
                <div className="my-4 flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 p-3">
                  <svg viewBox="-60 -60 120 120" className="h-64 w-64">
                    {/* Grid lines */}
                    {Array.from({ length: 13 }).map((_, idx) => {
                      const pos = (idx - 6) * 10;
                      return (
                        <g key={idx}>
                          <line
                            x1="-60"
                            y1={pos}
                            x2="60"
                            y2={pos}
                            stroke="rgba(148,163,184,0.12)"
                            strokeWidth="0.6"
                          />
                          <line
                            x1={pos}
                            y1="-60"
                            x2={pos}
                            y2="60"
                            stroke="rgba(148,163,184,0.12)"
                            strokeWidth="0.6"
                          />
                        </g>
                      );
                    })}

                    {/* Agent Path */}
                    <polyline
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="1.5"
                      strokeDasharray="2 2"
                      points={simulatedCodeTrace.pathPoints
                        .map((pt) => `${pt.x * 10},${-pt.z * 10}`)
                        .join(' ')}
                    />

                    {/* Placed Blocks */}
                    {simulatedCodeTrace.placements.map((b, i) => {
                      const pal = CODE_BLOCK_PALETTE.find((p) => p.blockType === b.blockType);
                      return (
                        <rect
                          key={i}
                          x={b.dx * 10 - 4}
                          y={-b.dz * 10 - 4}
                          width="8"
                          height="8"
                          rx="1"
                          fill={pal?.color || '#34d399'}
                          stroke="#0f172a"
                          strokeWidth="0.8"
                        />
                      );
                    })}

                    {/* Origin Marker */}
                    <circle cx="0" cy="0" r="3" fill="#f59e0b" />
                  </svg>
                </div>

                <button
                  type="button"
                  onClick={handleRunCodeInOriginalWorld}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-white" />
                  <span>{tr('在原版 3D 世界執行程式建造')}</span>
                </button>
              </div>

              {/* Right Zone: Code Blocks Sequence Builder */}
              <div className="lg:col-span-6 flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white">{tr('指令積木序列')}</h3>
                    <button
                      type="button"
                      onClick={() => {
                        soundManager.playButtonClick();
                        setCodeSteps([]);
                      }}
                      className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>{tr('清空')}</span>
                    </button>
                  </div>

                  {/* Presets */}
                  <div className="flex flex-wrap gap-1.5">
                    {CODE_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          setCodeSteps([...preset.steps]);
                        }}
                        className="min-h-[34px] rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-sky-300 hover:bg-slate-800 cursor-pointer"
                      >
                        {tr('範本：{name}', { name: tr(preset.name) })}
                      </button>
                    ))}
                  </div>

                  {/* Material selector + Add instruction buttons */}
                  <div className="space-y-2 border-t border-slate-800 pt-3">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="text-slate-400">{tr('選用方塊：')}</span>
                      {CODE_BLOCK_PALETTE.map((item) => (
                        <button
                          key={item.blockType}
                          type="button"
                          onClick={() => setSelectedCodeBlock(item.blockType)}
                          className={`rounded border px-2 py-1 text-[11px] cursor-pointer ${
                            selectedCodeBlock === item.blockType
                              ? 'border-emerald-400 bg-emerald-950 text-emerald-200 font-semibold'
                              : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {tr(item.label)}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setCodeSteps((p) => [...p, { kind: 'forward' }])}
                        className="min-h-[38px] rounded border border-sky-700/60 bg-sky-950/60 px-2 py-1.5 font-medium text-sky-200 hover:bg-sky-900/70 cursor-pointer"
                      >
                        {tr('+ 前進 1 格')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCodeSteps((p) => [...p, { kind: 'left' }])}
                        className="min-h-[38px] rounded border border-sky-700/60 bg-sky-950/60 px-2 py-1.5 font-medium text-sky-200 hover:bg-sky-900/70 cursor-pointer"
                      >
                        {tr('+ 左轉 90°')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCodeSteps((p) => [...p, { kind: 'right' }])}
                        className="min-h-[38px] rounded border border-sky-700/60 bg-sky-950/60 px-2 py-1.5 font-medium text-sky-200 hover:bg-sky-900/70 cursor-pointer"
                      >
                        {tr('+ 右轉 90°')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCodeSteps((p) => [...p, { kind: 'up' }])}
                        className="min-h-[38px] rounded border border-indigo-700/60 bg-indigo-950/60 px-2 py-1.5 font-medium text-indigo-200 hover:bg-indigo-900/70 cursor-pointer"
                      >
                        {tr('+ 上升 1 格')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCodeSteps((p) => [...p, { kind: 'down' }])}
                        className="min-h-[38px] rounded border border-indigo-700/60 bg-indigo-950/60 px-2 py-1.5 font-medium text-indigo-200 hover:bg-indigo-900/70 cursor-pointer"
                      >
                        {tr('+ 下降 1 格')}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCodeSteps((p) => [...p, { kind: 'place', blockType: selectedCodeBlock }])
                        }
                        className="min-h-[38px] rounded border border-emerald-600/70 bg-emerald-950/70 px-2 py-1.5 font-semibold text-emerald-200 hover:bg-emerald-900/80 cursor-pointer"
                      >
                        {tr('+ 放置方塊')}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Current Sequence List */}
                <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-800 bg-slate-900 p-2.5 space-y-1.5">
                  {codeSteps.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-500">
                      {tr('尚未加入程式積木，請點擊上方按鈕或載入範例。')}
                    </div>
                  ) : (
                    codeSteps.map((step, idx) => {
                      const label =
                        step.kind === 'forward'
                          ? tr('前進 1 格')
                          : step.kind === 'left'
                          ? tr('左轉 90°')
                          : step.kind === 'right'
                          ? tr('右轉 90°')
                          : step.kind === 'up'
                          ? tr('上升 1 格')
                          : step.kind === 'down'
                          ? tr('下降 1 格')
                          : tr('放置：{label}', {
                              label: tr(
                                CODE_BLOCK_PALETTE.find((b) => b.blockType === step.blockType)
                                  ?.label || step.blockType
                              )
                            });
                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-between rounded border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-mono tabular-nums text-slate-500">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span
                              className={
                                step.kind === 'place' ? 'text-emerald-300 font-medium' : 'text-sky-200'
                              }
                            >
                              {label}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setCodeSteps((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label={tr('刪除此指令')}
                            className="text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* TAB 3: 3D GEOMETRY & WORLD COORDINATES                     */}
          {/* ========================================================== */}
          {activeTab === 'geometry' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Isometric Voxel Volume Stage */}
              <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      {tr('立體幾何與原版世界座標儀表')}
                    </h2>
                    <div className="mt-1 text-xs text-slate-400 font-mono tabular-nums">
                      {tr('原版座標 (X, Y, Z)：({x}, {y}, {z}) · 群系：{biome}', {
                        x: Math.floor(playerPos.x),
                        y: Math.floor(playerPos.y),
                        z: Math.floor(playerPos.z),
                        biome: biomeDisplayLabel
                      })}
                    </div>
                  </div>
                </div>

                {/* Isometric Cuboid SVG Diagram */}
                <div className="my-4 flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/60 p-4">
                  {(() => {
                    const sx = geoW * 16;
                    const sy = geoD * 10;
                    const sz = geoH * 16;
                    const cx = 140;
                    const cy = 175;
                    const p0 = `${cx},${cy}`;
                    const p1 = `${cx + sx},${cy - sx * 0.45}`;
                    const p2 = `${cx + sx - sy},${cy - sx * 0.45 - sy * 0.55}`;
                    const p3 = `${cx - sy},${cy - sy * 0.55}`;

                    const t0 = `${cx},${cy - sz}`;
                    const t1 = `${cx + sx},${cy - sx * 0.45 - sz}`;
                    const t2 = `${cx + sx - sy},${cy - sx * 0.45 - sy * 0.55 - sz}`;
                    const t3 = `${cx - sy},${cy - sy * 0.55 - sz}`;

                    return (
                      <svg viewBox="0 0 280 210" className="h-52 w-full max-w-xs">
                        {/* Top Face */}
                        <polygon
                          points={`${t0} ${t1} ${t2} ${t3}`}
                          fill={geoHollow ? 'rgba(245, 158, 11, 0.25)' : 'rgba(245, 158, 11, 0.55)'}
                          stroke="#fbbf24"
                          strokeWidth="1.8"
                        />
                        {/* Left Front Face */}
                        <polygon
                          points={`${p3} ${p0} ${t0} ${t3}`}
                          fill={geoHollow ? 'rgba(56, 189, 248, 0.2)' : 'rgba(56, 189, 248, 0.42)'}
                          stroke="#38bdf8"
                          strokeWidth="1.8"
                        />
                        {/* Right Front Face */}
                        <polygon
                          points={`${p0} ${p1} ${t1} ${t0}`}
                          fill={geoHollow ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.42)'}
                          stroke="#34d399"
                          strokeWidth="1.8"
                        />
                      </svg>
                    );
                  })()}
                </div>

                {/* Tabular Math Readouts */}
                <div className="grid grid-cols-3 gap-3 border-t border-slate-800 pt-3 font-mono tabular-nums text-center">
                  <div className="rounded-lg bg-slate-900 p-2.5">
                    <div className="text-[11px] text-slate-400">{tr('體積 (W×D×H)')}</div>
                    <div className="mt-1 text-base font-bold text-amber-300">
                      {geometryMetrics.volume} m³
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-900 p-2.5">
                    <div className="text-[11px] text-slate-400">{tr('表面積')}</div>
                    <div className="mt-1 text-base font-bold text-sky-300">
                      {geometryMetrics.surfaceArea} m²
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-900 p-2.5">
                    <div className="text-[11px] text-slate-400">{tr('所需方塊數')}</div>
                    <div className="mt-1 text-base font-bold text-emerald-300">
                      {tr('{count} 塊', { count: geometryMetrics.blocksNeeded })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-4">
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-white">{tr('幾何尺寸參數')}</h3>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">{tr('寬度 W (X 軸)')}</span>
                      <span className="font-mono tabular-nums text-amber-300">{tr('{count} 格', { count: geoW })}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="6"
                      value={geoW}
                      onChange={(e) => setGeoW(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">{tr('深度 D (Z 軸)')}</span>
                      <span className="font-mono tabular-nums text-sky-300">{tr('{count} 格', { count: geoD })}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="6"
                      value={geoD}
                      onChange={(e) => setGeoD(Number(e.target.value))}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300">{tr('高度 H (Y 軸)')}</span>
                      <span className="font-mono tabular-nums text-emerald-300">{tr('{count} 格', { count: geoH })}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="6"
                      value={geoH}
                      onChange={(e) => setGeoH(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setGeoHollow(true)}
                      className={`flex-1 min-h-[38px] rounded-lg border text-xs font-medium cursor-pointer ${
                        geoHollow
                          ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                          : 'border-slate-700 bg-slate-900 text-slate-400'
                      }`}
                    >
                      {tr('空心外殼結構')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setGeoHollow(false)}
                      className={`flex-1 min-h-[38px] rounded-lg border text-xs font-medium cursor-pointer ${
                        !geoHollow
                          ? 'border-amber-400 bg-amber-950/60 text-amber-200'
                          : 'border-slate-700 bg-slate-900 text-slate-400'
                      }`}
                    >
                      {tr('實心填滿結構')}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {CODE_BLOCK_PALETTE.slice(0, 5).map((item) => (
                      <button
                        key={item.blockType}
                        type="button"
                        onClick={() => setGeoBlock(item.blockType)}
                        className={`rounded border px-2.5 py-1 text-xs cursor-pointer ${
                          geoBlock === item.blockType
                            ? 'border-amber-400 bg-amber-950 text-amber-200 font-semibold'
                            : 'border-slate-700 bg-slate-900 text-slate-300'
                        }`}
                      >
                        {tr(item.label)}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSpawnGeometryInOriginalWorld}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-amber-600 hover:bg-amber-500 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <Blocks className="h-4 w-4" />
                  <span>{tr('在原版世界生成此幾何立體 ({count} 塊)', { count: geometryMetrics.blocksNeeded })}</span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* TAB 0: MINECRAFT EDUCATION BLACKBOARD & WHITEBOARD STUDIO  */}
          {/* ========================================================== */}
          {activeTab === 'boards' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    {tr('教育版黑板與白板工作室 (Blackboard & Whiteboard)')}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    {tr('支援教育版經典黑白板系統：提供 1×1 小板、2×1 海報板、2×3 大型講台黑板與白板，放置後在 3D 世界右鍵點擊即可即時修改文字。')}
                  </p>
                </div>

                {/* Live Black / White Preview */}
                <div className="flex flex-1 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/70 p-4">
                  <div
                    className={`flex flex-col items-center justify-center rounded-md border-[6px] p-4 shadow-xl transition-all ${
                      boardColor === 'white'
                        ? 'border-slate-300 bg-slate-50 text-slate-900'
                        : 'border-[#7c5634] bg-[#161b1e] text-slate-50'
                    } ${
                      boardSize === 'slate'
                        ? 'w-52 min-h-[120px]'
                        : boardSize === 'poster'
                        ? 'w-full max-w-md min-h-[145px]'
                        : 'w-full max-w-lg min-h-[180px]'
                    }`}
                  >
                    <div className="whitespace-pre-wrap text-center font-bold text-sm leading-relaxed break-words max-w-full">
                      {boardDraftText.trim() || tr('請在右側輸入要寫在黑板 / 白板上的內容')}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const res = onGrantOriginalItems([
                        { id: 'chalkboard_black', count: 4 },
                        { id: 'whiteboard_white', count: 4 }
                      ]);
                      if (res.success) soundManager.playCraftSuccess();
                      else soundManager.playButtonClick();
                      notify(res.success, tr(res.message));
                    }}
                    className="flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <span>{tr('⬛⬜ 領取黑板 ×4 + 白板 ×4 到背包')}</span>
                  </button>

                  {onSpawnAndEditBoard && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = onSpawnAndEditBoard(boardColor, boardSize, boardDraftText);
                        if (res.success) soundManager.playCraftSuccess();
                        else soundManager.playButtonClick();
                        notify(res.success, tr(res.message));
                      }}
                      className="flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Play className="h-4 w-4 fill-white" />
                      <span>
                        {tr('在原版世界前方直接放置此{boardType}', {
                          boardType: tr(boardColor === 'white' ? '白板' : '黑板')
                        })}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950 p-5 space-y-4">
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-slate-300 mb-2">{tr('選擇黑白板樣式')}</div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundManager.playButtonClick();
                          setBoardColor('black');
                        }}
                        className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                          boardColor === 'black'
                            ? 'border-amber-400 bg-[#181c20] text-white'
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
                          setBoardColor('white');
                        }}
                        className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                          boardColor === 'white'
                            ? 'border-sky-400 bg-slate-100 text-slate-900'
                            : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                        }`}
                      >
                        <span className="inline-block h-3.5 w-3.5 rounded-sm border border-slate-400 bg-white" />
                        <span>{tr('白板 (白底黑字)')}</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-slate-300 mb-2">{tr('選擇板面尺寸')}</div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'slate' as BoardSize, label: tr('1×1 小板') },
                        { id: 'poster' as BoardSize, label: tr('2×1 海報板') },
                        { id: 'board' as BoardSize, label: tr('2×3 大板') }
                      ].map((sz) => (
                        <button
                          key={sz.id}
                          type="button"
                          onClick={() => {
                            soundManager.playButtonClick();
                            setBoardSize(sz.id);
                          }}
                          className={`min-h-[40px] rounded-lg border px-2 py-1.5 text-xs font-semibold cursor-pointer ${
                            boardSize === sz.id
                              ? 'border-emerald-400 bg-emerald-950/70 text-emerald-200'
                              : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                          }`}
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="edu-board-draft-text"
                      className="block text-xs font-semibold text-slate-300 mb-1.5"
                    >
                      {tr('預寫板面文字')}
                    </label>
                    <textarea
                      id="edu-board-draft-text"
                      rows={5}
                      maxLength={220}
                      value={boardDraftText}
                      onChange={(e) => setBoardDraftText(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed border-t border-slate-800 pt-3">
                  {tr('提示：你也可以在生存工作台用木板 + 煤炭合成黑板，或木板 + 石英合成白板；放在地上後對著板面右鍵就能隨時編輯黑白樣式與文字！')}
                </p>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* TAB 4: STEM CHALLENGES                                     */}
          {/* ========================================================== */}
          {activeTab === 'stem' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    {tr(
                      educationMode
                        ? '跨學科 STEM 挑戰 · 通關贈送教學方塊資源'
                        : '跨學科 STEM 挑戰 · 通關送原版資源與點數'
                    )}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {tr('目前答對進度：')}{' '}
                    <span className="font-mono tabular-nums font-bold text-emerald-300">
                      {stemScore} / {STEM_QUESTIONS.length}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleClaimStemReward}
                  className={`flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    stemScore === STEM_QUESTIONS.length && !stemClaimed
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Check className="h-4 w-4" />
                  <span>
                    {tr(
                      stemClaimed
                        ? '已領取滿分學習獎勵'
                        : educationMode
                        ? '領取 STEM 教學方塊獎勵'
                        : '領取原版滿分獎勵 (+50 點)'
                    )}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {STEM_QUESTIONS.map((q, idx) => {
                  const chosen = selectedAnswers[q.id];
                  const answered = chosen !== undefined;
                  const isCorrect = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>
                          0{idx + 1}. {tr(q.subject)}
                        </span>
                        {answered && (
                          <span className={isCorrect ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
                            {tr(isCorrect ? '● 答對' : '▲ 再試一次')}
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-medium text-white leading-relaxed">{tr(q.prompt)}</h3>

                      <div className="grid grid-cols-1 gap-1.5">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isRightOpt = optIdx === q.correctIndex;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() => {
                                soundManager.playButtonClick();
                                setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                              }}
                              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                                isSelected
                                  ? isRightOpt
                                    ? 'border-emerald-500 bg-emerald-950/70 text-emerald-200 font-semibold'
                                    : 'border-rose-500 bg-rose-950/70 text-rose-200 font-semibold'
                                  : 'border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
                              }`}
                            >
                              {tr(opt)}
                            </button>
                          );
                        })}
                      </div>

                      {answered && (
                        <p className="text-xs text-slate-400 leading-relaxed border-t border-slate-800 pt-2">
                          {tr(q.explanation)}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* TAB 5: EDUCATION ITEMS & CLASSROOM KITS                    */}
          {/* ========================================================== */}
          {activeTab === 'edu_items' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    {tr('教育版專屬教具與學習物品館')}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    {tr('包含 12 款可放置的跨學科教室方塊與 3 款隨身學習道具；開啟教育模式後也會同步顯示在背包「教育」分類與合成表中。')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const pack = EDU_ITEMS_CATALOG.map((entry) => ({
                      id: entry.id,
                      count: entry.count
                    }));
                    const res = onGrantOriginalItems(pack);
                    if (res.success) soundManager.playCraftSuccess();
                    else soundManager.playButtonClick();
                    notify(res.success, tr(res.message));
                  }}
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-teal-600 hover:bg-teal-500 px-4 py-2 text-xs font-semibold text-white shadow-sm cursor-pointer shrink-0"
                >
                  <PackagePlus className="h-4 w-4" />
                  <span>{tr('一鍵領取全套教具禮包 (15 種)')}</span>
                </button>
              </div>

              {/* Subject Filter Bar */}
              <div className="flex flex-wrap items-center gap-2">
                {([
                  { key: 'all', label: '全部教具 (15)' },
                  { key: 'science', label: '自然科學 (7)' },
                  { key: 'math_cs', label: '數理資訊 (3)' },
                  { key: 'humanities', label: '人文藝術 (5)' }
                ] as { key: EduItemGroup; label: string }[]).map((grp) => (
                  <button
                    key={grp.key}
                    type="button"
                    onClick={() => {
                      soundManager.playButtonClick();
                      setEduItemGroup(grp.key);
                    }}
                    className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      eduItemGroup === grp.key
                        ? 'border-teal-400 bg-teal-950/80 text-teal-200'
                        : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {tr(grp.label)}
                  </button>
                ))}
              </div>

              {/* Catalog Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {EDU_ITEMS_CATALOG.filter(
                  (entry) => eduItemGroup === 'all' || entry.group === eduItemGroup
                ).map((entry) => {
                  const def = ITEM_DEFINITIONS[entry.id];
                  if (!def) return null;
                  return (
                    <div
                      key={entry.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4 hover:border-slate-700 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 shadow-inner">
                          <ItemIcon item={def} size="lg" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${entry.accent}`}>
                              {tr(entry.subject)}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400">
                              {tr(entry.kind)}
                            </span>
                          </div>
                          <h3 className="mt-1 text-sm font-bold text-white truncate">
                            {tr(def.name)}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-slate-400">
                            {tr(entry.summary)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5">
                        <span className="text-[11px] font-mono text-slate-500">
                          {tr('每次領取')} ×{entry.count}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const res = onGrantOriginalItems([{ id: entry.id, count: entry.count }]);
                            if (res.success) soundManager.playCraftSuccess();
                            else soundManager.playButtonClick();
                            notify(res.success, tr(res.message));
                          }}
                          className="flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg border border-teal-500/50 bg-teal-900/50 hover:bg-teal-700 px-3 py-1 text-xs font-semibold text-teal-100 cursor-pointer transition-colors"
                        >
                          <PackagePlus className="h-3.5 w-3.5" />
                          <span>{tr('領取')} ×{entry.count}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Clean Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-slate-950 px-5 py-3 text-xs text-slate-400 shrink-0">
          <span>{tr('教育版與原版共用世界存檔與背包物品，隨時可從「遊戲設定」切換版本。')}</span>
          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              onClose();
            }}
            className="flex min-h-[38px] items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 px-4 py-1.5 font-medium text-white cursor-pointer"
          >
            <span>{tr('返回原版畫面')}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </footer>
      </div>
    </div>
  );
};
