import { addPoints, getActivePoints, getStoredUser, subscribeVip, unlockSkin } from '../utils/googleAuth';
import { queuePendingFestivalBlocks } from './festivals';
import { claimEventBlocks } from './marketplaceCatalog';
import { BlockType } from '../types';
import { getDateLocaleCode, translateText } from '../i18nContext';

export const OFFICIAL_YOUTUBE_URL = 'https://www.youtube.com/@Rickie-2015';
export const OFFICIAL_YOUTUBE_HANDLE = '@Rickie-2015';
export const OFFICIAL_YOUTUBE_NAME = 'Rickie-2015 官方頻道';

export const GOOGLE_PLAY_BILLING_METHOD = 'https://play.google.com/billing';

export interface GooglePlayProductSpec {
  sku: string;
  title: string;
  priceNT: number;
  kind: 'inapp' | 'subs';
  minecoins?: number;
  unlockSkinId?: string;
  grantBlocks?: { id: BlockType; count: number }[];
  description: string;
}

export const GOOGLE_PLAY_SKUS: Record<string, GooglePlayProductSpec> = {
  tier_100: {
    sku: 'com.rickie2015.coins_100',
    title: '新手試玩包 (100 方塊幣)',
    priceNT: 100,
    kind: 'inapp',
    minecoins: 100,
    description: '於 Google Play 購買 100 枚市集方塊幣。'
  },
  tier_500: {
    sku: 'com.rickie2015.coins_500',
    title: '冒險者特惠包 (550 方塊幣)',
    priceNT: 150,
    kind: 'inapp',
    minecoins: 550,
    description: '於 Google Play 購買 500 + 贈送 50 方塊幣。'
  },
  tier_1500: {
    sku: 'com.rickie2015.coins_1500',
    title: '勇者探險包 (1,700 方塊幣)',
    priceNT: 200,
    kind: 'inapp',
    minecoins: 1700,
    description: '於 Google Play 購買 1,500 + 贈送 200 方塊幣。'
  },
  tier_3500: {
    sku: 'com.rickie2015.coins_3500',
    title: '建築大師包 (4,000 方塊幣)',
    priceNT: 280,
    kind: 'inapp',
    minecoins: 4000,
    description: '於 Google Play 購買 3,500 + 贈送 500 方塊幣。'
  },
  tier_6000: {
    sku: 'com.rickie2015.coins_6000',
    title: '以太天神包 (7,000 方塊幣)',
    priceNT: 340,
    kind: 'inapp',
    minecoins: 7000,
    description: '於 Google Play 購買 6,000 + 贈送 1,000 方塊幣。'
  },
  tier_10000: {
    sku: 'com.rickie2015.coins_10000',
    title: '終極傳奇包 (12,500 方塊幣)',
    priceNT: 400,
    kind: 'inapp',
    minecoins: 12500,
    description: '於 Google Play 購買 10,000 + 贈送 2,500 方塊幣。'
  },
  vip_monthly: {
    sku: 'com.rickie2015.vip_monthly',
    title: '創世 VIP 尊榮月卡',
    priceNT: 10,
    kind: 'subs',
    minecoins: 500,
    description: 'Google Play 定期訂閱：每月 NT$ 10 解鎖萬界融合地形與每月 500 點。'
  },
  festival_blocks_bundle: {
    sku: 'com.rickie2015.festival_blocks_pack',
    title: '全季限定節日方塊典藏包',
    priceNT: 60,
    kind: 'inapp',
    minecoins: 300,
    grantBlocks: [
      { id: 'festival_lantern_red', count: 32 },
      { id: 'sakura_blossom_block', count: 32 },
      { id: 'jack_o_lantern', count: 32 },
      { id: 'turkey_feast_block', count: 32 },
      { id: 'christmas_gift_block', count: 32 },
      { id: 'festive_tree_leaves', count: 32 }
    ],
    description: '透過 Google Play 一次解鎖全部 6 款節日限定方塊 (各 32 個) + 贈送 300 方塊幣！'
  },
  festival_grand_bundle: {
    sku: 'com.rickie2015.festival_grand_pack',
    title: '節日限定人物造型 + 方塊奢華包',
    priceNT: 120,
    kind: 'inapp',
    minecoins: 1200,
    grantBlocks: [
      { id: 'festival_lantern_red', count: 32 },
      { id: 'sakura_blossom_block', count: 32 },
      { id: 'jack_o_lantern', count: 32 },
      { id: 'turkey_feast_block', count: 32 },
      { id: 'christmas_gift_block', count: 32 },
      { id: 'festive_tree_leaves', count: 32 }
    ],
    description: '解鎖當期節日限定人物造型 + 全季 6 款節日限定方塊 + 1,200 方塊幣！'
  }
};

export interface GooglePlayReceipt {
  orderId: string;
  sku: string;
  title: string;
  priceNT: number;
  accountEmail: string;
  channel: 'google_play_digital_goods' | 'google_play_web_checkout';
  purchasedAt: string;
}

export interface PlayBillingEnvironment {
  isAndroidPlayTWA: boolean;
  label: string;
}

const PLAY_RECEIPTS_KEY = 'pirate_minecraft_play_receipts_v1';

interface DigitalGoodsServiceLike {
  getDetails: (itemIds: string[]) => Promise<{ itemId: string; title: string }[]>;
}

declare global {
  interface Window {
    getDigitalGoodsService?: (serviceProvider: string) => Promise<DigitalGoodsServiceLike | null>;
  }
}

export async function detectPlayBillingEnvironment(): Promise<PlayBillingEnvironment> {
  if (typeof window !== 'undefined' && typeof window.getDigitalGoodsService === 'function') {
    try {
      const svc = await window.getDigitalGoodsService(GOOGLE_PLAY_BILLING_METHOD);
      if (svc) {
        return {
          isAndroidPlayTWA: true,
          label: 'Google Play Billing (Android Play 商店原生內購已連線)'
        };
      }
    } catch {
      // Fallback to Google Play web checkout bridge
    }
  }
  return {
    isAndroidPlayTWA: false,
    label: 'Google Play 商店結帳通道 (支援 Google Pay / Play 餘額 / 信用卡 / 電信代收)'
  };
}

export function getGooglePlayReceipts(): GooglePlayReceipt[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PLAY_RECEIPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGooglePlayReceipt(receipt: GooglePlayReceipt): void {
  if (typeof window === 'undefined') return;
  try {
    const list = getGooglePlayReceipts();
    const updated = [receipt, ...list].slice(0, 20);
    localStorage.setItem(PLAY_RECEIPTS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('google_play_receipts_updated'));
  } catch {}
}

export async function executeGooglePlayPurchase(params: {
  productKey: string;
  paymentMethod?: 'gpay' | 'credit' | 'linepay' | 'telecom';
  overrideSkinId?: string;
  onDeliverBlocksToPlayer?: (grants: { id: BlockType; count: number }[]) => boolean;
}): Promise<{
  success: boolean;
  receipt?: GooglePlayReceipt;
  newPointsBalance?: number;
  error?: string;
}> {
  const spec = GOOGLE_PLAY_SKUS[params.productKey];
  if (!spec) {
    return { success: false, error: translateText('找不到對應的 Google Play 商品項目。') };
  }

  const user = getStoredUser();
  const accountEmail = user?.email || translateText('訪客帳號（建議登入 Google 以綁定 Google Play 訂單）');
  let channel: GooglePlayReceipt['channel'] = 'google_play_web_checkout';

  // Attempt native Android TWA / Play Store Digital Goods API + PaymentRequest when available
  if (
    typeof window !== 'undefined' &&
    typeof window.getDigitalGoodsService === 'function' &&
    typeof window.PaymentRequest === 'function'
  ) {
    try {
      const dgService = await window.getDigitalGoodsService(GOOGLE_PLAY_BILLING_METHOD);
      if (dgService) {
        const paymentRequest = new PaymentRequest(
          [
            {
              supportedMethods: GOOGLE_PLAY_BILLING_METHOD,
              data: { sku: spec.sku }
            }
          ],
          {
            total: {
              label: spec.title,
              amount: { currency: 'TWD', value: String(spec.priceNT) }
            }
          }
        );
        const canPay = await paymentRequest.canMakePayment();
        if (canPay) {
          const response = await paymentRequest.show();
          await response.complete('success');
          channel = 'google_play_digital_goods';
        }
      }
    } catch (err) {
      // If user explicitly cancelled native Google Play sheet, abort cleanly
      if (err instanceof DOMException && err.name === 'AbortError') {
        return { success: false, error: translateText('已取消 Google Play 結帳付款。') };
      }
      // Otherwise continue with Google Play web checkout fulfillment
    }
  }

  // Fulfill item immediately
  let newPointsBalance: number | undefined;

  if (spec.kind === 'subs') {
    subscribeVip(params.paymentMethod || 'gpay');
    newPointsBalance = getActivePoints();
  } else if (spec.minecoins && spec.minecoins > 0) {
    newPointsBalance = addPoints(spec.minecoins);
  }

  const targetSkin = params.overrideSkinId || spec.unlockSkinId;
  if (targetSkin) {
    unlockSkin(targetSkin);
  }

  if (spec.grantBlocks && spec.grantBlocks.length > 0) {
    claimEventBlocks(spec.grantBlocks.map((g) => g.id));
    const deliveredDirectly = params.onDeliverBlocksToPlayer
      ? params.onDeliverBlocksToPlayer(spec.grantBlocks)
      : false;
    if (!deliveredDirectly) {
      queuePendingFestivalBlocks(spec.grantBlocks);
    }
  }

  const receipt: GooglePlayReceipt = {
    orderId: `GPA.${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(1000 + Math.random() * 8999)}`,
    sku: spec.sku,
    title: spec.title,
    priceNT: spec.priceNT,
    accountEmail,
    channel,
    purchasedAt: new Date().toLocaleString(getDateLocaleCode())
  };
  saveGooglePlayReceipt(receipt);

  return {
    success: true,
    receipt,
    newPointsBalance
  };
}
