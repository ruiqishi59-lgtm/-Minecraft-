import React, { useState, useEffect } from 'react';
import {
  Crown,
  Sparkles,
  CheckCircle2,
  X,
  CreditCard,
  Smartphone,
  ShieldCheck,
  Globe2,
  Coins,
  ArrowRight,
  Clock,
  Award,
  ShoppingBag
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../game/audio';
import {
  getVipStatus,
  cancelVip,
  VipSubscriptionInfo,
  getStoredUser
} from '../utils/googleAuth';
import {
  detectPlayBillingEnvironment,
  executeGooglePlayPurchase,
  GOOGLE_PLAY_SKUS
} from '../game/googlePlayBilling';
import { useTr } from '../i18nContext';

interface VipModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  requiredForWorld?: boolean;
}

export const VipModal: React.FC<VipModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  requiredForWorld = false
}) => {
  const { tr } = useTr();
  const [vipInfo, setVipInfo] = useState<VipSubscriptionInfo>(getVipStatus());
  const [selectedMethod, setSelectedMethod] = useState<'credit' | 'linepay' | 'gpay' | 'telecom'>('gpay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [playEnvLabel, setPlayEnvLabel] = useState<string>('正在驗證 Google Play 計費環境...');

  useEffect(() => {
    const update = () => {
      setVipInfo(getVipStatus());
    };
    update();
    if (isOpen) {
      detectPlayBillingEnvironment().then((env) => setPlayEnvLabel(env.label));
      setConfirmingCancel(false);
    }
    window.addEventListener('vip_status_updated', update);
    window.addEventListener('google_user_updated', update);
    return () => {
      window.removeEventListener('vip_status_updated', update);
      window.removeEventListener('google_user_updated', update);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const currentUser = getStoredUser();

  const handleSubscribe = async () => {
    setIsProcessing(true);
    soundManager.playButtonClick();

    const result = await executeGooglePlayPurchase({
      productKey: 'vip_monthly',
      paymentMethod: selectedMethod
    });

    setIsProcessing(false);
    if (result.success) {
      setVipInfo(getVipStatus());
      soundManager.playCraftSuccess();
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 }
      });
      setStatusNotice(
        tr('👑 Google Play 訂閱成功 ({order})！已解鎖「萬界融合神域」並贈送 500 方塊幣！', {
          order: result.receipt?.orderId || ''
        })
      );
      if (onSuccess) {
        setTimeout(() => {
          onSuccess();
        }, 1200);
      }
    } else if (result.error) {
      setStatusNotice(tr(result.error));
    }
  };

  const handleConfirmCancel = () => {
    cancelVip();
    setVipInfo(getVipStatus());
    setConfirmingCancel(false);
    soundManager.playButtonClick();
    setStatusNotice(tr('已取消 Google Play VIP 自動續訂。'));
    setTimeout(() => setStatusNotice(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-4 backdrop-blur-md font-mono select-none text-white animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-3xl border-2 border-amber-500/50 bg-[#151310] text-stone-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header with Golden Glow */}
        <div className="relative overflow-hidden border-b border-amber-500/30 bg-gradient-to-r from-amber-950 via-stone-900 to-amber-950 px-6 py-5">
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 text-stone-950 shadow-lg shadow-amber-500/30 font-black">
                <Crown className="h-7 w-7 fill-stone-950 stroke-stone-950" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-black text-amber-300 tracking-wider">
                    {tr('創世 VIP 會員特權')}
                  </h2>
                  <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-400/40">
                    {tr('Google Play 訂閱')}
                  </span>
                </div>
                <p className="text-xs text-stone-400 mt-0.5">
                  {tr('SKU: {sku} • 每月 NT$ 10', { sku: GOOGLE_PLAY_SKUS.vip_monthly.sku })}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="rounded-full p-2 text-stone-400 hover:bg-stone-800 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {/* Google Play Billing Status Banner */}
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-3.5 py-2.5 text-[11px] text-emerald-200 flex items-start gap-2.5">
            <ShoppingBag className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-emerald-300">{tr(playEnvLabel)}</div>
              <div className="text-stone-300 mt-0.5">
                {tr('結帳帳號：{email}', {
                  email: currentUser?.email || tr('未登入 Google 帳號（購買記錄將保存於本機）')
                })}
              </div>
            </div>
          </div>

          {requiredForWorld && !vipInfo.isActive && (
            <div className="rounded-2xl border border-amber-500/60 bg-amber-500/10 p-3.5 flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-xs">
                <div className="font-bold text-amber-300">{tr('需要創世 VIP 會員才能遊玩')}</div>
                <div className="text-stone-300 mt-0.5">
                  {tr('「萬界融合新地形」融合了所有世界的地貌，每月只需 NT$ 10 透過 Google Play 訂閱即可解鎖！')}
                </div>
              </div>
            </div>
          )}

          {/* Active Status Card */}
          {vipInfo.isActive && (
            <div className="rounded-2xl border-2 border-emerald-500/50 bg-emerald-950/30 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  <span className="font-bold text-sm text-emerald-300">{tr('您目前是有效創世 VIP 會員')}</span>
                </div>
                <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-300 border border-emerald-500/40">
                  {tr('尊榮特權生效中')}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-stone-300 border-t border-emerald-500/20 pt-2">
                <div className="flex items-center gap-1.5 text-stone-400">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{tr('剩餘有效期：')}</span>
                  <span className="font-bold text-emerald-300">{tr('{n} 天', { n: vipInfo.daysRemaining })}</span>
                </div>
                {!confirmingCancel ? (
                  <button
                    type="button"
                    onClick={() => setConfirmingCancel(true)}
                    className="text-stone-400 hover:text-red-400 underline text-[11px] cursor-pointer"
                  >
                    {tr('取消自動續訂')}
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmCancel}
                      className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white cursor-pointer"
                    >
                      {tr('確認取消')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingCancel(false)}
                      className="rounded bg-stone-700 px-2 py-0.5 text-[11px] text-stone-200 cursor-pointer"
                    >
                      {tr('保留')}
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={handleSubscribe}
                disabled={isProcessing}
                className="w-full min-h-[42px] flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 py-2.5 text-xs font-bold text-stone-950 hover:brightness-110 shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                <Crown className="h-4 w-4" />
                <span>{tr('透過 Google Play 續訂 1 個月 (+30天, NT$ 10)')}</span>
              </button>
            </div>
          )}

          {/* Pricing Card */}
          <div className="rounded-2xl border-2 border-amber-500/40 bg-gradient-to-br from-amber-950/40 via-stone-900 to-stone-950 p-4">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  {tr('銅板價暢享全宇宙')}
                </span>
                <h3 className="text-base font-black text-stone-100 mt-0.5">
                  {tr('Google Play 訂閱只要 NT$ 10 / 月')}
                </h3>
              </div>
              <div className="text-right">
                <div className="flex items-baseline gap-1">
                  <span className="text-xs text-stone-400">NT$</span>
                  <span className="text-3xl font-black text-amber-400">10</span>
                  <span className="text-xs text-stone-400">{tr('/ 月')}</span>
                </div>
                <div className="text-[10px] text-emerald-400 font-bold">{tr('隨時可取消 · 立即生效')}</div>
              </div>
            </div>
          </div>

          {/* Feature List */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider">
              {tr('會員專屬特權 (VIP Benefits)')}
            </h4>

            <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-stone-900/80 p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/40">
                <Globe2 className="h-5 w-5" />
              </div>
              <div className="text-xs space-y-0.5">
                <div className="font-bold text-stone-100">{tr('🌌 解鎖「萬界融合新地形 (Fusion)」')}</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  {tr('將超平坦平原、經典丘陵與村莊、高聳山脈、雲端浮空以太天島完全融為一體！')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                <Coins className="h-5 w-5" />
              </div>
              <div className="text-xs space-y-0.5">
                <div className="font-bold text-stone-100">{tr('🎁 每月贈送 500 點方塊幣')}</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  {tr('可直接購買節日限定人物造型、節日方塊組與各類地圖材質包。')}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-stone-800 bg-stone-900/60 p-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
                <Award className="h-5 w-5" />
              </div>
              <div className="text-xs space-y-0.5">
                <div className="font-bold text-stone-100">{tr('👑 專屬金色創世 VIP 王冠標記')}</div>
                <p className="text-stone-400 text-[11px] leading-relaxed">
                  {tr('在遊戲選單與個人檔案展示尊爵 VIP 會員徽章。')}
                </p>
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-stone-300">
              {tr('Google Play 付款方式 (每月 NT$ 10)')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'gpay', label: 'Google Play / GPay', icon: 'G' },
                { id: 'credit', label: tr('信用卡 / 簽帳卡'), icon: 'card' },
                { id: 'linepay', label: 'LINE Pay', icon: 'L' },
                { id: 'telecom', label: tr('電信帳單代收'), icon: 'phone' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMethod(m.id as 'credit' | 'linepay' | 'gpay' | 'telecom')}
                  className={`min-h-[42px] flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    selectedMethod === m.id
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-stone-800 bg-stone-900 text-stone-400 hover:border-stone-700'
                  }`}
                >
                  {m.icon === 'card' ? (
                    <CreditCard className="h-4 w-4 text-amber-400 shrink-0" />
                  ) : m.icon === 'phone' ? (
                    <Smartphone className="h-4 w-4 text-sky-400 shrink-0" />
                  ) : (
                    <span className="flex h-4 w-4 items-center justify-center rounded bg-emerald-600 text-[10px] text-white font-black shrink-0">
                      {m.icon}
                    </span>
                  )}
                  <span className="truncate">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {statusNotice && (
            <div className="rounded-xl border border-emerald-500/60 bg-emerald-950/60 p-3 text-center text-xs font-bold text-emerald-200">
              {statusNotice}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="border-t border-stone-800 bg-[#100f0d] px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-[11px] text-stone-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{tr('Google Play Billing 安全授權')}</span>
          </div>

          <button
            type="button"
            onClick={handleSubscribe}
            disabled={isProcessing}
            className="min-h-[44px] flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 px-5 py-2.5 font-black text-stone-950 text-xs sm:text-sm shadow-xl shadow-amber-500/20 hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-stone-950 border-t-transparent" />
                <span>{tr('Google Play 結帳中...')}</span>
              </div>
            ) : (
              <>
                <Crown className="h-4 w-4 fill-stone-950" />
                <span>{vipInfo.isActive ? tr('Play 續訂 (NT$ 10)') : tr('Google Play 開通 (NT$ 10)')}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
