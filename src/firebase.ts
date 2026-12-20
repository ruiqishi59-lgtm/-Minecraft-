import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  reauthenticateWithPopup,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  Firestore,
  doc,
  getDoc,
  getDocFromCache,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  persistentLocalCache,
  persistentMultipleTabManager,
  memoryLocalCache
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { DeviceCategory } from './utils/device';
import { GuestAgeProfile, getStoredGuestAgeProfile } from './utils/guestVerification';
import { BlockType, InventoryItem, WorldSaveData } from './types';
import { ChatReportReason, saveLocalChatReport } from './utils/chatModeration';
import { getDateLocaleCode, translateText } from './i18nContext';

export const ADMIN_EMAIL = 'ruiqishi59@gmail.com';

const app = initializeApp(firebaseConfig);
const firestoreDatabaseId =
  (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId || '(default)';

let firestoreInstance: Firestore;
try {
  firestoreInstance = initializeFirestore(
    app,
    {
      experimentalForceLongPolling: true,
      ignoreUndefinedProperties: true,
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
    },
    firestoreDatabaseId
  );
} catch {
  try {
    firestoreInstance = initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
        ignoreUndefinedProperties: true,
        localCache: memoryLocalCache()
      },
      firestoreDatabaseId
    );
  } catch {
    firestoreInstance = getFirestore(app, firestoreDatabaseId);
  }
}

export const db = firestoreInstance;
export const auth = getAuth(app);

// Google Workspace OAuth scopes (least privilege: only gmail.send for feedback delivery)
export const SCOPES = ['https://www.googleapis.com/auth/gmail.send'];

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));
provider.setCustomParameters({ prompt: 'select_account' });

// In-memory only cache for OAuth access token (never persisted to localStorage/sessionStorage)
let cachedGmailAccessToken: string | null = null;
let tokenAutoLockTimer: ReturnType<typeof setTimeout> | null = null;
let configuredAutoLockMinutes = 10;
let isSigningInFlow = false;

const tokenListeners = new Set<(hasToken: boolean) => void>();

function notifyTokenListeners() {
  const has = Boolean(cachedGmailAccessToken);
  tokenListeners.forEach((cb) => cb(has));
}

export const subscribeTokenState = (cb: (hasToken: boolean) => void) => {
  tokenListeners.add(cb);
  cb(Boolean(cachedGmailAccessToken));
  return () => {
    tokenListeners.delete(cb);
  };
};

function clearAutoLockTimer() {
  if (tokenAutoLockTimer !== null) {
    clearTimeout(tokenAutoLockTimer);
    tokenAutoLockTimer = null;
  }
}

export function setConfiguredAutoLockMinutes(minutes: number) {
  if ([0, 5, 10, 30].includes(minutes)) {
    configuredAutoLockMinutes = minutes;
    if (cachedGmailAccessToken) {
      scheduleTokenAutoLock();
    }
  }
}

function scheduleTokenAutoLock() {
  clearAutoLockTimer();
  if (!cachedGmailAccessToken || configuredAutoLockMinutes <= 0) return;
  tokenAutoLockTimer = setTimeout(() => {
    cachedGmailAccessToken = null;
    clearAutoLockTimer();
    notifyTokenListeners();
  }, configuredAutoLockMinutes * 60 * 1000);
}

function setInMemoryGmailToken(token: string | null) {
  cachedGmailAccessToken = token;
  if (token) {
    scheduleTokenAutoLock();
  } else {
    clearAutoLockTimer();
  }
  notifyTokenListeners();
}

export const getInMemoryGmailToken = (): string | null => {
  return cachedGmailAccessToken;
};

export const isVerifiedGoogleUser = (user: User | null | undefined): boolean => {
  if (!user || !user.email || !user.emailVerified) return false;
  return user.providerData.some((p) => p.providerId === 'google.com');
};

// Taiwan Ministry of Education (教育部 / 教育雲 / 各縣市與校院教育網) Google Workspace domains
const MOE_EMAIL_DOMAIN_REGEX = /^[a-z0-9._%+-]+@([a-z0-9-]+\.)*(edu\.tw|moe\.gov\.tw|k12ea\.gov\.tw)$/i;

export const isMoeEducationEmail = (email?: string | null): boolean => {
  if (!email) return false;
  return MOE_EMAIL_DOMAIN_REGEX.test(email.trim());
};

export const isVerifiedMoeEduUser = (user: User | null | undefined): boolean => {
  if (!isVerifiedGoogleUser(user)) return false;
  return isMoeEducationEmail(user?.email);
};

export const getMoeInstitutionLabel = (email?: string | null): string => {
  if (!email) return translateText('非教育部帳號');
  const lower = email.trim().toLowerCase();
  if (lower.endsWith('@mail.edu.tw') || lower.endsWith('@go.edu.tw') || lower.endsWith('@edu.tw')) {
    return translateText('教育部教育雲端帳號');
  }
  if (lower.endsWith('moe.gov.tw') || lower.endsWith('k12ea.gov.tw')) {
    return translateText('教育部 / 國教署機關帳號');
  }
  if (lower.endsWith('.edu.tw')) {
    return translateText('教育部縣市 / 校院教育帳號');
  }
  return translateText('一般個人帳號');
};

export const isAdminUser = (user: User | null | undefined): boolean => {
  if (!isVerifiedGoogleUser(user) || !user?.email) return false;
  return user.email.toLowerCase() === ADMIN_EMAIL;
};

export type AccountEditionScope =
  | 'admin_all'
  | 'education_only'
  | 'original_only'
  | 'guest_original'
  | 'guest_education';

export const getAccountEditionScope = (
  user: User | null | undefined,
  guestProfileOverride?: GuestAgeProfile | null
): AccountEditionScope => {
  if (isAdminUser(user)) return 'admin_all';
  if (isVerifiedMoeEduUser(user)) return 'education_only';
  if (isVerifiedGoogleUser(user)) return 'original_only';
  const guest = guestProfileOverride !== undefined ? guestProfileOverride : getStoredGuestAgeProfile();
  if (guest?.assignedEdition === 'education') {
    return 'guest_education';
  }
  return 'guest_original';
};

export const canAccessEducationEdition = (
  user: User | null | undefined,
  guestProfileOverride?: GuestAgeProfile | null
): boolean => {
  const scope = getAccountEditionScope(user, guestProfileOverride);
  return scope === 'admin_all' || scope === 'education_only' || scope === 'guest_education';
};

export const canAccessOriginalEdition = (
  user: User | null | undefined,
  guestProfileOverride?: GuestAgeProfile | null
): boolean => {
  const scope = getAccountEditionScope(user, guestProfileOverride);
  return scope === 'admin_all' || scope === 'original_only' || scope === 'guest_original';
};

export const signInWithGoogleFirebase = async (): Promise<{
  user: User;
  accessToken: string | null;
}> => {
  try {
    isSigningInFlow = true;
    const result = await signInWithPopup(auth, provider);
    if (!isVerifiedGoogleUser(result.user)) {
      await signOut(auth);
      throw new Error(translateText('僅限使用已驗證的 Google 帳號登入，已阻擋未驗證來源。'));
    }
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const accessToken = credential?.accessToken || null;
    if (accessToken) {
      setInMemoryGmailToken(accessToken);
    }
    return { user: result.user, accessToken };
  } catch (error) {
    console.error('Google Sign-In error:', error);
    throw error;
  } finally {
    isSigningInFlow = false;
  }
};

export const signInWithMoeEducationFirebase = async (
  loginHintEmail?: string
): Promise<{
  user: User;
  accessToken: string | null;
}> => {
  const moeProvider = new GoogleAuthProvider();
  SCOPES.forEach((scope) => moeProvider.addScope(scope));
  const customParams: Record<string, string> = { prompt: 'select_account' };
  const trimmedHint = loginHintEmail?.trim();
  if (trimmedHint && trimmedHint.includes('@')) {
    customParams.login_hint = trimmedHint;
  }
  moeProvider.setCustomParameters(customParams);

  try {
    isSigningInFlow = true;
    const result = await signInWithPopup(auth, moeProvider);
    if (!isVerifiedGoogleUser(result.user)) {
      await signOut(auth);
      throw new Error(translateText('僅限使用已驗證的 Google 教育帳號登入。'));
    }
    if (!isMoeEducationEmail(result.user.email)) {
      await signOut(auth);
      throw new Error(
        translateText(
          '您選擇的帳號 ({email}) 非教育部網域！教育版僅限使用 @mail.edu.tw、@go.edu.tw、@moe.gov.tw 或各縣市/學校 *.edu.tw 教育部帳號。',
          { email: result.user.email || translateText('未知') }
        )
      );
    }
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const accessToken = credential?.accessToken || null;
    if (accessToken) {
      setInMemoryGmailToken(accessToken);
    }
    return { user: result.user, accessToken };
  } catch (error) {
    console.error('MOE Education Google Sign-In error:', error);
    throw error;
  } finally {
    isSigningInFlow = false;
  }
};

export const reauthenticateWithGoogle = async (): Promise<{
  user: User;
  accessToken: string | null;
}> => {
  if (!auth.currentUser) {
    return signInWithGoogleFirebase();
  }
  try {
    isSigningInFlow = true;
    const result = await reauthenticateWithPopup(auth.currentUser, provider);
    if (!isVerifiedGoogleUser(result.user)) {
      await signOut(auth);
      throw new Error(translateText('身分重新驗證未通過（需使用已驗證的 Google 帳號）。'));
    }
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const accessToken = credential?.accessToken || null;
    if (accessToken) {
      setInMemoryGmailToken(accessToken);
    }
    return { user: result.user, accessToken };
  } catch (error) {
    console.error('Google Re-auth error:', error);
    throw error;
  } finally {
    isSigningInFlow = false;
  }
};

export const ensureGmailSendToken = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  if (auth.currentUser && isVerifiedGoogleUser(auth.currentUser) && cachedGmailAccessToken) {
    scheduleTokenAutoLock();
    return { user: auth.currentUser, accessToken: cachedGmailAccessToken };
  }
  const { user, accessToken } = await signInWithGoogleFirebase();
  if (!accessToken) {
    throw new Error(translateText('未能取得 Gmail 寄信授權存取權杖，請重新確認授權後再試。'));
  }
  return { user, accessToken };
};

export const revokeGmailAccessToken = async (): Promise<boolean> => {
  const token = cachedGmailAccessToken;
  setInMemoryGmailToken(null);
  if (!token) return true;
  try {
    await fetch('https://oauth2.googleapis.com/revoke', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: `token=${encodeURIComponent(token)}`
    });
    return true;
  } catch {
    return false;
  }
};

export const signOutFirebase = async (): Promise<void> => {
  await revokeGmailAccessToken();
  await signOut(auth);
};

export const subscribeAuthState = (
  callback: (user: User | null, hasGmailToken: boolean) => void
) => {
  return onAuthStateChanged(auth, (user) => {
    if (!user && !isSigningInFlow) {
      setInMemoryGmailToken(null);
    }
    callback(user, Boolean(cachedGmailAccessToken));
  });
};

// User Security Profile & Tamper-Evident Security Audit Log
export interface UserSecurityProfileDoc {
  uid: string;
  email: string;
  autoLockMinutes: number;
  requireReauthForSensitiveActions: boolean;
  lastVerifiedDevice: DeviceCategory;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export type SecurityEventType =
  | 'sign_in'
  | 'reauth_verified'
  | 'gmail_send'
  | 'admin_mail'
  | 'token_revoked'
  | 'settings_updated'
  | 'world_cloud_save'
  | 'world_cloud_delete'
  | 'chat_report';

export interface SecurityLogDoc {
  id: string;
  uid: string;
  eventType: SecurityEventType;
  deviceType: DeviceCategory;
  detail: string;
  createdAt: Timestamp | null;
}

export function isFirestoreOfflineError(error: unknown): boolean {
  if (!error) return false;
  if (typeof error === 'object') {
    const errObj = error as { code?: unknown; message?: unknown };
    const code = typeof errObj.code === 'string' ? errObj.code.toLowerCase() : '';
    const message = typeof errObj.message === 'string' ? errObj.message.toLowerCase() : '';
    if (
      code === 'unavailable' ||
      code.endsWith('/unavailable') ||
      message.includes('client is offline') ||
      message.includes('could not reach cloud firestore backend') ||
      message.includes('failed to get document because the client is offline')
    ) {
      return true;
    }
  }
  const raw = String(error).toLowerCase();
  return (
    raw.includes('client is offline') ||
    raw.includes('could not reach cloud firestore backend') ||
    raw.includes('unavailable')
  );
}

function parseUserSecurityProfileDoc(
  user: User,
  deviceType: DeviceCategory,
  data: Record<string, unknown>
): UserSecurityProfileDoc {
  const autoLockMinutes =
    typeof data.autoLockMinutes === 'number' && [0, 5, 10, 30].includes(data.autoLockMinutes)
      ? data.autoLockMinutes
      : 10;
  setConfiguredAutoLockMinutes(autoLockMinutes);
  return {
    uid: String(data.uid || user.uid),
    email: String(data.email || user.email?.toLowerCase() || ''),
    autoLockMinutes,
    requireReauthForSensitiveActions: Boolean(data.requireReauthForSensitiveActions),
    lastVerifiedDevice: (data.lastVerifiedDevice as DeviceCategory) || deviceType,
    createdAt: (data.createdAt as Timestamp | null) || null,
    updatedAt: (data.updatedAt as Timestamp | null) || null
  };
}

export async function ensureUserSecurityProfile(
  user: User,
  deviceType: DeviceCategory
): Promise<UserSecurityProfileDoc | null> {
  if (!isVerifiedGoogleUser(user) || !user.email) return null;
  const userRef = doc(db, 'users', user.uid);

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    try {
      const cached = await getDocFromCache(userRef);
      if (cached.exists()) {
        return parseUserSecurityProfileDoc(user, deviceType, cached.data());
      }
    } catch {
      // Cache miss while offline
    }
    return null;
  }

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email.toLowerCase(),
        autoLockMinutes: 10,
        requireReauthForSensitiveActions: true,
        lastVerifiedDevice: deviceType,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      configuredAutoLockMinutes = 10;
      return {
        uid: user.uid,
        email: user.email.toLowerCase(),
        autoLockMinutes: 10,
        requireReauthForSensitiveActions: true,
        lastVerifiedDevice: deviceType,
        createdAt: null,
        updatedAt: null
      };
    }
    return parseUserSecurityProfileDoc(user, deviceType, snap.data());
  } catch (err) {
    if (isFirestoreOfflineError(err)) {
      try {
        const cached = await getDocFromCache(userRef);
        if (cached.exists()) {
          return parseUserSecurityProfileDoc(user, deviceType, cached.data());
        }
      } catch {
        // Cache miss while offline
      }
      return null;
    }
    handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
  }
}

export async function updateUserSecuritySettings(
  user: User,
  updates: {
    autoLockMinutes?: number;
    requireReauthForSensitiveActions?: boolean;
    lastVerifiedDevice?: DeviceCategory;
  }
): Promise<void> {
  if (!isVerifiedGoogleUser(user)) {
    throw new Error(translateText('需先通過 Google 帳號驗證才可更新安全設定。'));
  }
  const userRef = doc(db, 'users', user.uid);
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp()
  };
  if (typeof updates.autoLockMinutes === 'number' && [0, 5, 10, 30].includes(updates.autoLockMinutes)) {
    payload.autoLockMinutes = updates.autoLockMinutes;
    setConfiguredAutoLockMinutes(updates.autoLockMinutes);
  }
  if (typeof updates.requireReauthForSensitiveActions === 'boolean') {
    payload.requireReauthForSensitiveActions = updates.requireReauthForSensitiveActions;
  }
  if (updates.lastVerifiedDevice) {
    payload.lastVerifiedDevice = updates.lastVerifiedDevice;
  }
  try {
    await updateDoc(userRef, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
  }
}

export async function logSecurityEvent(
  user: User | null | undefined,
  eventType: SecurityEventType,
  deviceType: DeviceCategory,
  detail: string
): Promise<void> {
  if (!user || !isVerifiedGoogleUser(user)) return;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await ensureUserSecurityProfile(user, deviceType);
    }
    const logRef = doc(collection(db, 'users', user.uid, 'security_logs'));
    await setDoc(logRef, {
      uid: user.uid,
      eventType,
      deviceType,
      detail: detail.slice(0, 200) || eventType,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    console.warn('Security log write skipped:', err);
  }
}

// ============================================================
// Firestore Cloud World Saves (/users/{userId}/worlds/{worldId})
// ============================================================
const ALLOWED_WORLD_TYPES = new Set(['default', 'flat', 'mountains', 'heaven', 'fusion']);
const ALLOWED_GAME_MODES = new Set(['survival', 'creative']);
const ALLOWED_DIFFICULTIES = new Set(['peaceful', 'easy', 'normal', 'hard']);
const ALLOWED_WEATHERS = new Set(['clear', 'rain', 'thunder']);
const FORBIDDEN_BLOCK_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function normalizeCloudWorldId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `world_${Date.now()}`;
}

function sanitizeInventorySlot(slot: InventoryItem | null | undefined): Record<string, unknown> | null {
  if (!slot || typeof slot !== 'object') return null;
  const clean: Record<string, unknown> = {
    id: String(slot.id || '').slice(0, 64),
    name: String(slot.name || '').slice(0, 64),
    count: Math.max(1, Math.min(999, Math.floor(Number(slot.count) || 1))),
    maxStack: Math.max(1, Math.min(999, Math.floor(Number(slot.maxStack) || 64))),
    type:
      slot.type === 'tool' ||
      slot.type === 'material' ||
      slot.type === 'spawn_egg' ||
      slot.type === 'armor'
        ? slot.type
        : 'block',
    iconColor: String(slot.iconColor || '#888888').slice(0, 32)
  };
  if (slot.blockType) clean.blockType = String(slot.blockType).slice(0, 32);
  if (slot.toolType) clean.toolType = String(slot.toolType).slice(0, 16);
  if (slot.toolTier) clean.toolTier = String(slot.toolTier).slice(0, 16);
  if (typeof slot.damage === 'number' && Number.isFinite(slot.damage)) clean.damage = slot.damage;
  if (slot.armorSlot) clean.armorSlot = String(slot.armorSlot).slice(0, 16);
  if (slot.armorMaterial) clean.armorMaterial = String(slot.armorMaterial).slice(0, 16);
  if (typeof slot.defense === 'number' && Number.isFinite(slot.defense)) clean.defense = slot.defense;
  if (slot.spawnMobType) clean.spawnMobType = String(slot.spawnMobType).slice(0, 32);
  if (slot.eggSecondaryColor) clean.eggSecondaryColor = String(slot.eggSecondaryColor).slice(0, 32);
  if (slot.iconSymbol) clean.iconSymbol = String(slot.iconSymbol).slice(0, 16);
  return clean;
}

function buildValidatedCloudWorldPayload(user: User, world: WorldSaveData) {
  const safeId = normalizeCloudWorldId(world.id);
  const defaultWorldName = translateText('我的雲端世界');
  const safeName = (world.name || defaultWorldName).trim().slice(0, 64) || defaultWorldName;
  const safeGameMode = ALLOWED_GAME_MODES.has(world.gameMode) ? world.gameMode : 'survival';
  const safeDifficulty = world.difficulty && ALLOWED_DIFFICULTIES.has(world.difficulty) ? world.difficulty : 'normal';
  const safeWorldType = ALLOWED_WORLD_TYPES.has(world.worldType) ? world.worldType : 'default';
  const safeWeather = ALLOWED_WEATHERS.has(world.weather) ? world.weather : 'clear';
  const safeSeed = Number.isFinite(world.seed) ? Math.floor(world.seed) : 88888;
  const rawTime = Number.isFinite(world.timeOfDay) ? world.timeOfDay : 0.25;
  const safeTimeOfDay = Math.max(0, Math.min(1, rawTime > 1 ? (rawTime % 24) / 24 : rawTime));

  const rawInv = Array.isArray(world.player?.inventory) ? world.player.inventory.slice(0, 36) : [];
  const safeInventory: Array<Record<string, unknown> | null> = [];
  for (let i = 0; i < 36; i++) {
    safeInventory.push(sanitizeInventorySlot(rawInv[i]));
  }

  const safeModifiedBlocks: Record<string, string> = {};
  if (world.modifiedBlocks && typeof world.modifiedBlocks === 'object') {
    let count = 0;
    for (const [k, v] of Object.entries(world.modifiedBlocks)) {
      if (count >= 15000) break;
      if (FORBIDDEN_BLOCK_KEYS.has(k)) continue;
      if (/^-?\d+,-?\d+,-?\d+$/.test(k) && typeof v === 'string' && v.length > 0 && v.length <= 32) {
        safeModifiedBlocks[k] = v;
        count++;
      }
    }
  }

  const playerGameMode =
    world.player?.gameMode && ALLOWED_GAME_MODES.has(world.player.gameMode)
      ? world.player.gameMode
      : safeGameMode;

  const safeCustomWorldId =
    typeof world.customWorldId === 'string' && /^[a-z0-9_-]{2,48}$/i.test(world.customWorldId)
      ? world.customWorldId
      : null;
  const safeEnabledMods = Array.isArray(world.enabledMods)
    ? Array.from(
        new Set(
          world.enabledMods.filter(
            (m): m is string => typeof m === 'string' && /^[a-z0-9_-]{2,48}$/i.test(m)
          )
        )
      ).slice(0, 2)
    : [];
  const safeTexturePackId =
    typeof world.texturePackId === 'string' && /^[a-z0-9_-]{1,48}$/i.test(world.texturePackId)
      ? world.texturePackId
      : 'classic';

  return {
    id: safeId,
    uid: user.uid,
    version: 1,
    name: safeName,
    gameMode: safeGameMode,
    difficulty: safeDifficulty,
    worldType: safeWorldType,
    customWorldId: safeCustomWorldId,
    enabledMods: safeEnabledMods,
    texturePackId: safeTexturePackId,
    seed: safeSeed,
    timeOfDay: safeTimeOfDay,
    weather: safeWeather,
    player: {
      x: Number.isFinite(world.player?.x) ? world.player.x : 0,
      y: Number.isFinite(world.player?.y) ? world.player.y : 14,
      z: Number.isFinite(world.player?.z) ? world.player.z : 0,
      yaw: Number.isFinite(world.player?.yaw) ? world.player.yaw : 0,
      pitch: Number.isFinite(world.player?.pitch) ? world.player.pitch : 0,
      health: Number.isFinite(world.player?.health) ? Math.max(0, Math.min(20, world.player.health)) : 20,
      hunger: Number.isFinite(world.player?.hunger) ? Math.max(0, Math.min(20, world.player.hunger!)) : 20,
      gameMode: playerGameMode,
      inventory: safeInventory
    },
    modifiedBlocks: safeModifiedBlocks
  };
}

export async function saveWorldToCloud(
  user: User,
  world: WorldSaveData,
  deviceType: DeviceCategory
): Promise<WorldSaveData> {
  if (!isVerifiedGoogleUser(user)) {
    throw new Error(translateText('請先完成 Google 帳號登入驗證，才可安全同步世界進度至雲端。'));
  }
  await ensureUserSecurityProfile(user, deviceType);

  const payload = buildValidatedCloudWorldPayload(user, world);
  const worldPath = `users/${user.uid}/worlds/${payload.id}`;
  const worldRef = doc(db, 'users', user.uid, 'worlds', payload.id);

  try {
    const existingSnap = await getDoc(worldRef);
    if (existingSnap.exists()) {
      await updateDoc(worldRef, {
        name: payload.name,
        gameMode: payload.gameMode,
        difficulty: payload.difficulty,
        worldType: payload.worldType,
        customWorldId: payload.customWorldId,
        enabledMods: payload.enabledMods,
        texturePackId: payload.texturePackId,
        timeOfDay: payload.timeOfDay,
        weather: payload.weather,
        player: payload.player,
        modifiedBlocks: payload.modifiedBlocks,
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(worldRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, worldPath);
  }

  await logSecurityEvent(user, 'world_cloud_save', deviceType, translateText('同步世界進度至雲端：{name}', { name: payload.name }));

  return {
    ...world,
    id: payload.id,
    name: payload.name,
    enabledMods: payload.enabledMods,
    texturePackId: payload.texturePackId,
    savedAt: new Date().toLocaleString(getDateLocaleCode()),
    cloudSynced: true
  };
}

export function subscribeCloudWorlds(
  user: User,
  onWorlds: (worlds: WorldSaveData[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (!isVerifiedGoogleUser(user)) {
    onWorlds([]);
    return () => {};
  }

  const worldsPath = `users/${user.uid}/worlds`;
  const q = query(collection(db, 'users', user.uid, 'worlds'), where('uid', '==', user.uid));

  return onSnapshot(
    q,
    (snap) => {
      const list: Array<{ world: WorldSaveData; sortMs: number }> = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data();
        const createdTs = data.createdAt as Timestamp | undefined;
        const updatedTs = data.updatedAt as Timestamp | undefined;
        const sortMs = updatedTs?.toMillis?.() ?? createdTs?.toMillis?.() ?? Date.now();
        const p = (data.player || {}) as Record<string, unknown>;
        const rawInv = Array.isArray(p.inventory) ? p.inventory : [];
        const inventory: (InventoryItem | null)[] = Array.from({ length: 36 }, (_, idx) => {
          const slot = rawInv[idx];
          return slot && typeof slot === 'object' ? (slot as InventoryItem) : null;
        });

        const modifiedBlocks: Record<string, BlockType> = {};
        if (data.modifiedBlocks && typeof data.modifiedBlocks === 'object') {
          for (const [k, v] of Object.entries(data.modifiedBlocks as Record<string, unknown>)) {
            if (!FORBIDDEN_BLOCK_KEYS.has(k) && typeof v === 'string') {
              modifiedBlocks[k] = v as BlockType;
            }
          }
        }

        const world: WorldSaveData = {
          id: String(data.id || docSnap.id),
          version: Number(data.version || 1),
          name: String(data.name || translateText('雲端世界')),
          gameMode: (data.gameMode as WorldSaveData['gameMode']) || 'survival',
          difficulty: (data.difficulty as WorldSaveData['difficulty']) || 'normal',
          worldType: (data.worldType as WorldSaveData['worldType']) || 'default',
          customWorldId: typeof data.customWorldId === 'string' ? data.customWorldId : undefined,
          enabledMods: Array.isArray(data.enabledMods)
            ? data.enabledMods.filter((m): m is string => typeof m === 'string').slice(0, 2)
            : undefined,
          texturePackId: typeof data.texturePackId === 'string' ? data.texturePackId : undefined,
          seed: Number(data.seed || 88888),
          createdAt: createdTs?.toDate ? createdTs.toDate().toLocaleString(getDateLocaleCode()) : new Date().toLocaleString(getDateLocaleCode()),
          savedAt: updatedTs?.toDate ? updatedTs.toDate().toLocaleString(getDateLocaleCode()) : new Date().toLocaleString(getDateLocaleCode()),
          timeOfDay: typeof data.timeOfDay === 'number' ? data.timeOfDay : 0.25,
          weather: (data.weather as WorldSaveData['weather']) || 'clear',
          player: {
            x: typeof p.x === 'number' ? p.x : 0,
            y: typeof p.y === 'number' ? p.y : 14,
            z: typeof p.z === 'number' ? p.z : 0,
            yaw: typeof p.yaw === 'number' ? p.yaw : 0,
            pitch: typeof p.pitch === 'number' ? p.pitch : 0,
            health: typeof p.health === 'number' ? p.health : 20,
            hunger: typeof p.hunger === 'number' ? p.hunger : 20,
            inventory,
            gameMode: (p.gameMode as WorldSaveData['gameMode']) || ((data.gameMode as WorldSaveData['gameMode']) || 'survival')
          },
          modifiedBlocks,
          cloudSynced: true
        };
        list.push({ world, sortMs });
      });

      list.sort((a, b) => b.sortMs - a.sortMs);
      onWorlds(list.map((item) => item.world));
    },
    (err) => {
      if (isFirestoreOfflineError(err)) {
        onError?.(new Error(translateText('目前處於離線狀態，待連線恢復後將自動同步雲端世界。')));
        return;
      }
      try {
        handleFirestoreError(err, OperationType.LIST, worldsPath);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(translateText('讀取雲端世界存檔失敗')));
      }
    }
  );
}

export async function renameWorldInCloud(
  user: User,
  worldId: string,
  newName: string
): Promise<void> {
  if (!isVerifiedGoogleUser(user)) return;
  const safeId = normalizeCloudWorldId(worldId);
  const safeName = newName.trim().slice(0, 64);
  if (!safeName) return;
  const worldPath = `users/${user.uid}/worlds/${safeId}`;
  const worldRef = doc(db, 'users', user.uid, 'worlds', safeId);
  try {
    const snap = await getDoc(worldRef);
    if (snap.exists()) {
      await updateDoc(worldRef, {
        name: safeName,
        updatedAt: serverTimestamp()
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, worldPath);
  }
}

export async function deleteWorldFromCloud(
  user: User,
  worldId: string,
  deviceType: DeviceCategory
): Promise<void> {
  if (!isVerifiedGoogleUser(user)) return;
  const safeId = normalizeCloudWorldId(worldId);
  const worldPath = `users/${user.uid}/worlds/${safeId}`;
  const worldRef = doc(db, 'users', user.uid, 'worlds', safeId);
  try {
    const snap = await getDoc(worldRef);
    if (snap.exists()) {
      await deleteDoc(worldRef);
      await logSecurityEvent(user, 'world_cloud_delete', deviceType, translateText('刪除雲端世界存檔：{id}', { id: safeId }));
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, worldPath);
  }
}

// ============================================================
// Friends, Social Presence & World Invites System
// ============================================================
export interface PlayerProfileDoc {
  uid: string;
  displayName: string;
  friendCode: string;
  skinId: string;
  isOnline: boolean;
  activeRoomId: string;
  activeRoomCode: string;
  activeWorldName: string;
  activeWorldType: 'none' | 'default' | 'flat' | 'mountains' | 'heaven' | 'fusion';
  activeGameMode: 'none' | 'survival' | 'creative';
  activeSeed: number;
  updatedAtMs: number;
}

export interface AccountLookupResult {
  uid: string;
  displayName: string;
  friendCode: string;
  skinId: string;
}

export interface FriendshipDoc {
  id: string;
  userA: string;
  userB: string;
  requesterUid: string;
  recipientUid: string;
  requesterName: string;
  recipientName: string;
  requesterSkinId: string;
  recipientSkinId: string;
  status: 'pending' | 'accepted';
  createdAtMs: number;
  updatedAtMs: number;
}

export interface WorldInviteDoc {
  id: string;
  friendshipId: string;
  fromUid: string;
  fromName: string;
  fromSkinId: string;
  toUid: string;
  toName: string;
  roomId: string;
  roomCode: string;
  worldName: string;
  worldType: WorldSaveData['worldType'];
  gameMode: 'survival' | 'creative';
  seed: number;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  createdAtMs: number;
  updatedAtMs: number;
}

const ALLOWED_PRESENCE_WORLD_TYPES = new Set(['none', 'default', 'flat', 'mountains', 'heaven', 'fusion']);
const ALLOWED_PRESENCE_MODES = new Set(['none', 'survival', 'creative']);

function sanitizeDisplayName(raw: string | null | undefined, fallback = translateText('冒險家')): string {
  const cleaned = String(raw || '').replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 64);
  return cleaned || fallback;
}

function sanitizeSkinId(raw: string | null | undefined): string {
  const cleaned = String(raw || 'steve').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  return cleaned || 'steve';
}

export async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function computeFriendCode(uid: string): Promise<string> {
  const hex = await sha256Hex(`rickie_friend_${uid}`);
  return `RK-${hex.slice(0, 6).toUpperCase()}`;
}

export function getCanonicalFriendshipId(uid1: string, uid2: string): string {
  const [userA, userB] = [uid1, uid2].sort();
  return `${userA}__${userB}`;
}

export async function syncMyPlayerProfile(
  user: User,
  options: {
    skinId?: string;
    isOnline: boolean;
    activeRoomId?: string;
    activeRoomCode?: string;
    activeWorldName?: string;
    activeWorldType?: 'none' | 'default' | 'flat' | 'mountains' | 'heaven' | 'fusion';
    activeGameMode?: 'none' | 'survival' | 'creative';
    activeSeed?: number;
  }
): Promise<PlayerProfileDoc | null> {
  if (!isVerifiedGoogleUser(user) || !user.email) return null;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;

  const displayName = sanitizeDisplayName(user.displayName || user.email.split('@')[0], translateText('冒險家'));
  const friendCode = await computeFriendCode(user.uid);
  const skinId = sanitizeSkinId(options.skinId);
  const activeRoomId = String(options.activeRoomId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  const activeRoomCode = String(options.activeRoomCode || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  const activeWorldName = String(options.activeWorldName || '').replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 64);
  const activeWorldType =
    options.activeWorldType && ALLOWED_PRESENCE_WORLD_TYPES.has(options.activeWorldType)
      ? options.activeWorldType
      : 'none';
  const activeGameMode =
    options.activeGameMode && ALLOWED_PRESENCE_MODES.has(options.activeGameMode)
      ? options.activeGameMode
      : 'none';
  const activeSeed = Number.isFinite(options.activeSeed) ? Math.floor(Number(options.activeSeed)) : 0;

  const profileRef = doc(db, 'player_profiles', user.uid);

  try {
    const snap = await getDoc(profileRef);
    if (!snap.exists()) {
      await setDoc(profileRef, {
        uid: user.uid,
        displayName,
        friendCode,
        skinId,
        isOnline: Boolean(options.isOnline),
        activeRoomId,
        activeRoomCode,
        activeWorldName,
        activeWorldType,
        activeGameMode,
        activeSeed,
        updatedAt: serverTimestamp()
      });
    } else {
      await updateDoc(profileRef, {
        displayName,
        skinId,
        isOnline: Boolean(options.isOnline),
        activeRoomId,
        activeRoomCode,
        activeWorldName,
        activeWorldType,
        activeGameMode,
        activeSeed,
        updatedAt: serverTimestamp()
      });
    }

    // Keep exact non-enumerable lookup keys synchronized (hashed email + friendCode)
    const emailHash = await sha256Hex(user.email.trim().toLowerCase());
    const lookupKeys = [`email_${emailHash}`, `code_${friendCode}`];
    for (const key of lookupKeys) {
      const lookupRef = doc(db, 'account_lookup', key);
      const lookupSnap = await getDoc(lookupRef);
      if (!lookupSnap.exists()) {
        await setDoc(lookupRef, {
          uid: user.uid,
          displayName,
          friendCode,
          skinId,
          updatedAt: serverTimestamp()
        });
      } else if (lookupSnap.data().uid === user.uid) {
        await updateDoc(lookupRef, {
          displayName,
          friendCode,
          skinId,
          updatedAt: serverTimestamp()
        });
      }
    }

    return {
      uid: user.uid,
      displayName,
      friendCode,
      skinId,
      isOnline: Boolean(options.isOnline),
      activeRoomId,
      activeRoomCode,
      activeWorldName,
      activeWorldType,
      activeGameMode,
      activeSeed,
      updatedAtMs: Date.now()
    };
  } catch (err) {
    console.warn('Player profile sync warning:', err);
    return null;
  }
}

export async function lookupAccountForFriend(
  user: User,
  queryInput: string
): Promise<AccountLookupResult | null> {
  if (!isVerifiedGoogleUser(user)) {
    throw new Error(translateText('請先登入 Google / 教育版帳號才可搜尋與加好友。'));
  }

  const trimmed = queryInput.trim();
  if (!trimmed) return null;

  try {
    if (trimmed.includes('@')) {
      const emailHash = await sha256Hex(trimmed.toLowerCase());
      const snap = await getDoc(doc(db, 'account_lookup', `email_${emailHash}`));
      if (!snap.exists()) return null;
      const d = snap.data();
      return {
        uid: String(d.uid),
        displayName: String(d.displayName || translateText('冒險家')),
        friendCode: String(d.friendCode || ''),
        skinId: String(d.skinId || 'steve')
      };
    }

    // Try friend code (normalize optional RK- prefix)
    const upper = trimmed.toUpperCase().replace(/[^A-Z0-9-]/g, '');
    const candidates = upper.startsWith('RK-') ? [upper] : [`RK-${upper}`, upper];
    for (const codeCandidate of candidates) {
      if (codeCandidate.length < 4 || codeCandidate.length > 24) continue;
      const snap = await getDoc(doc(db, 'account_lookup', `code_${codeCandidate}`));
      if (snap.exists()) {
        const d = snap.data();
        return {
          uid: String(d.uid),
          displayName: String(d.displayName || translateText('冒險家')),
          friendCode: String(d.friendCode || codeCandidate),
          skinId: String(d.skinId || 'steve')
        };
      }
    }

    // Fallback: direct UID lookup if formatted like Firebase UID
    if (/^[a-zA-Z0-9_-]{20,128}$/.test(trimmed)) {
      const profSnap = await getDoc(doc(db, 'player_profiles', trimmed));
      if (profSnap.exists()) {
        const d = profSnap.data();
        return {
          uid: String(d.uid),
          displayName: String(d.displayName || translateText('冒險家')),
          friendCode: String(d.friendCode || ''),
          skinId: String(d.skinId || 'steve')
        };
      }
    }

    return null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'account_lookup');
  }
}

export async function getPlayerProfileByUid(uid: string): Promise<PlayerProfileDoc | null> {
  if (!uid || !/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) return null;
  const path = `player_profiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'player_profiles', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    const updatedTs = d.updatedAt as Timestamp | undefined;
    return {
      uid: String(d.uid || uid),
      displayName: String(d.displayName || translateText('冒險家')),
      friendCode: String(d.friendCode || ''),
      skinId: String(d.skinId || 'steve'),
      isOnline: Boolean(d.isOnline),
      activeRoomId: String(d.activeRoomId || ''),
      activeRoomCode: String(d.activeRoomCode || ''),
      activeWorldName: String(d.activeWorldName || ''),
      activeWorldType: (d.activeWorldType as PlayerProfileDoc['activeWorldType']) || 'none',
      activeGameMode: (d.activeGameMode as PlayerProfileDoc['activeGameMode']) || 'none',
      activeSeed: Number(d.activeSeed || 0),
      updatedAtMs: updatedTs?.toMillis?.() ?? Date.now()
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function sendFriendRequest(
  user: User,
  target: { uid: string; displayName: string; skinId?: string },
  mySkinId: string
): Promise<string> {
  if (!isVerifiedGoogleUser(user)) {
    throw new Error(translateText('請先登入 Google / 教育版帳號。'));
  }
  if (!target.uid || target.uid === user.uid) {
    throw new Error(translateText('無法將自己加為好友！'));
  }

  const [userA, userB] = [user.uid, target.uid].sort();
  const friendshipId = `${userA}__${userB}`;
  const path = `friendships/${friendshipId}`;

  const myName = sanitizeDisplayName(user.displayName || user.email?.split('@')[0], translateText('冒險家'));
  const targetName = sanitizeDisplayName(target.displayName, translateText('冒險家'));

  try {
    await setDoc(doc(db, 'friendships', friendshipId), {
      id: friendshipId,
      userA,
      userB,
      requesterUid: user.uid,
      recipientUid: target.uid,
      requesterName: myName,
      recipientName: targetName,
      requesterSkinId: sanitizeSkinId(mySkinId),
      recipientSkinId: sanitizeSkinId(target.skinId),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return friendshipId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function acceptFriendRequest(
  user: User,
  friendshipId: string,
  mySkinId: string
): Promise<void> {
  if (!isVerifiedGoogleUser(user)) return;
  const path = `friendships/${friendshipId}`;
  const myName = sanitizeDisplayName(user.displayName || user.email?.split('@')[0], translateText('冒險家'));
  try {
    await updateDoc(doc(db, 'friendships', friendshipId), {
      status: 'accepted',
      recipientName: myName,
      recipientSkinId: sanitizeSkinId(mySkinId),
      updatedAt: serverTimestamp()
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeOrDeclineFriendship(
  user: User,
  friendshipId: string
): Promise<void> {
  if (!isVerifiedGoogleUser(user)) return;
  const path = `friendships/${friendshipId}`;
  try {
    await deleteDoc(doc(db, 'friendships', friendshipId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function subscribeFriendships(
  user: User,
  onFriendships: (list: FriendshipDoc[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (!isVerifiedGoogleUser(user)) {
    onFriendships([]);
    return () => {};
  }

  const mapA = new Map<string, FriendshipDoc>();
  const mapB = new Map<string, FriendshipDoc>();

  const emitMerged = () => {
    const combined = new Map<string, FriendshipDoc>();
    mapA.forEach((v, k) => combined.set(k, v));
    mapB.forEach((v, k) => combined.set(k, v));
    const arr = Array.from(combined.values()).sort((a, b) => b.updatedAtMs - a.updatedAtMs);
    onFriendships(arr);
  };

  const mapSnap = (docSnap: { id: string; data: () => Record<string, unknown> }): FriendshipDoc => {
    const d = docSnap.data();
    const createdTs = d.createdAt as Timestamp | undefined;
    const updatedTs = d.updatedAt as Timestamp | undefined;
    return {
      id: String(d.id || docSnap.id),
      userA: String(d.userA || ''),
      userB: String(d.userB || ''),
      requesterUid: String(d.requesterUid || ''),
      recipientUid: String(d.recipientUid || ''),
      requesterName: String(d.requesterName || translateText('冒險家')),
      recipientName: String(d.recipientName || translateText('冒險家')),
      requesterSkinId: String(d.requesterSkinId || 'steve'),
      recipientSkinId: String(d.recipientSkinId || 'steve'),
      status: d.status === 'accepted' ? 'accepted' : 'pending',
      createdAtMs: createdTs?.toMillis?.() ?? Date.now(),
      updatedAtMs: updatedTs?.toMillis?.() ?? Date.now()
    };
  };

  const unsubA = onSnapshot(
    query(collection(db, 'friendships'), where('userA', '==', user.uid)),
    (snap) => {
      mapA.clear();
      snap.forEach((ds) => {
        const item = mapSnap(ds);
        mapA.set(item.id, item);
      });
      emitMerged();
    },
    (err) => {
      if (isFirestoreOfflineError(err)) {
        onError?.(new Error(translateText('目前處於離線狀態，待連線恢復後將自動載入好友清單。')));
        return;
      }
      try {
        handleFirestoreError(err, OperationType.LIST, 'friendships');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(translateText('讀取好友清單失敗')));
      }
    }
  );

  const unsubB = onSnapshot(
    query(collection(db, 'friendships'), where('userB', '==', user.uid)),
    (snap) => {
      mapB.clear();
      snap.forEach((ds) => {
        const item = mapSnap(ds);
        mapB.set(item.id, item);
      });
      emitMerged();
    },
    (err) => {
      if (isFirestoreOfflineError(err)) {
        onError?.(new Error(translateText('目前處於離線狀態，待連線恢復後將自動載入好友清單。')));
        return;
      }
      try {
        handleFirestoreError(err, OperationType.LIST, 'friendships');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(translateText('讀取好友清單失敗')));
      }
    }
  );

  return () => {
    unsubA();
    unsubB();
  };
}

export function subscribeFriendProfiles(
  friendUids: string[],
  onProfiles: (profiles: Record<string, PlayerProfileDoc>) => void
): () => void {
  const uniqueUids = Array.from(new Set(friendUids.filter((u) => /^[a-zA-Z0-9_-]{1,128}$/.test(u))));
  if (uniqueUids.length === 0) {
    onProfiles({});
    return () => {};
  }

  const profileMap: Record<string, PlayerProfileDoc> = {};
  const unsubs = uniqueUids.map((uid) =>
    onSnapshot(
      doc(db, 'player_profiles', uid),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          const updatedTs = d.updatedAt as Timestamp | undefined;
          profileMap[uid] = {
            uid: String(d.uid || uid),
            displayName: String(d.displayName || translateText('冒險家')),
            friendCode: String(d.friendCode || ''),
            skinId: String(d.skinId || 'steve'),
            isOnline: Boolean(d.isOnline),
            activeRoomId: String(d.activeRoomId || ''),
            activeRoomCode: String(d.activeRoomCode || ''),
            activeWorldName: String(d.activeWorldName || ''),
            activeWorldType: (d.activeWorldType as PlayerProfileDoc['activeWorldType']) || 'none',
            activeGameMode: (d.activeGameMode as PlayerProfileDoc['activeGameMode']) || 'none',
            activeSeed: Number(d.activeSeed || 0),
            updatedAtMs: updatedTs?.toMillis?.() ?? 0
          };
        } else {
          delete profileMap[uid];
        }
        onProfiles({ ...profileMap });
      },
      (err) => {
        console.warn(`Friend profile listener error (${uid}):`, err);
      }
    )
  );

  return () => {
    unsubs.forEach((fn) => fn());
  };
}

export async function sendWorldInvite(
  user: User,
  params: {
    friendshipId: string;
    toUid: string;
    toName: string;
    fromSkinId: string;
    roomId: string;
    roomCode: string;
    worldName: string;
    worldType: WorldSaveData['worldType'];
    gameMode: 'survival' | 'creative';
    seed: number;
  }
): Promise<string> {
  if (!isVerifiedGoogleUser(user)) {
    throw new Error(translateText('請先登入帳號後才可邀請好友。'));
  }
  const inviteId = `inv_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `world_invites/${inviteId}`;

  const fromName = sanitizeDisplayName(user.displayName || user.email?.split('@')[0], translateText('冒險家'));
  const toName = sanitizeDisplayName(params.toName, translateText('好友'));
  const roomId = params.roomId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  const roomCode = params.roomCode.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  const worldName = params.worldName.replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 64) || translateText('冒險世界');
  const worldType = ALLOWED_WORLD_TYPES.has(params.worldType) ? params.worldType : 'default';
  const gameMode = ALLOWED_GAME_MODES.has(params.gameMode) ? params.gameMode : 'survival';
  const seed = Number.isFinite(params.seed) ? Math.floor(params.seed) : 88888;

  try {
    await setDoc(doc(db, 'world_invites', inviteId), {
      id: inviteId,
      friendshipId: params.friendshipId,
      fromUid: user.uid,
      fromName,
      fromSkinId: sanitizeSkinId(params.fromSkinId),
      toUid: params.toUid,
      toName,
      roomId,
      roomCode,
      worldName,
      worldType,
      gameMode,
      seed,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return inviteId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function respondToWorldInvite(
  user: User,
  inviteId: string,
  decision: 'accepted' | 'declined' | 'expired'
): Promise<void> {
  if (!isVerifiedGoogleUser(user)) return;
  const path = `world_invites/${inviteId}`;
  try {
    await updateDoc(doc(db, 'world_invites', inviteId), {
      status: decision,
      updatedAt: serverTimestamp()
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export function subscribeIncomingWorldInvites(
  user: User,
  onInvites: (invites: WorldInviteDoc[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (!isVerifiedGoogleUser(user)) {
    onInvites([]);
    return () => {};
  }

  return onSnapshot(
    query(
      collection(db, 'world_invites'),
      where('toUid', '==', user.uid),
      where('status', '==', 'pending')
    ),
    (snap) => {
      const list: WorldInviteDoc[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        const createdTs = d.createdAt as Timestamp | undefined;
        const updatedTs = d.updatedAt as Timestamp | undefined;
        list.push({
          id: String(d.id || docSnap.id),
          friendshipId: String(d.friendshipId || ''),
          fromUid: String(d.fromUid || ''),
          fromName: String(d.fromName || translateText('好友')),
          fromSkinId: String(d.fromSkinId || 'steve'),
          toUid: String(d.toUid || user.uid),
          toName: String(d.toName || ''),
          roomId: String(d.roomId || ''),
          roomCode: String(d.roomCode || ''),
          worldName: String(d.worldName || translateText('冒險世界')),
          worldType: (d.worldType as WorldSaveData['worldType']) || 'default',
          gameMode: (d.gameMode as 'survival' | 'creative') || 'survival',
          seed: Number(d.seed || 88888),
          status: (d.status as WorldInviteDoc['status']) || 'pending',
          createdAtMs: createdTs?.toMillis?.() ?? Date.now(),
          updatedAtMs: updatedTs?.toMillis?.() ?? Date.now()
        });
      });
      list.sort((a, b) => b.createdAtMs - a.createdAtMs);
      onInvites(list);
    },
    (err) => {
      if (isFirestoreOfflineError(err)) {
        onError?.(new Error(translateText('目前處於離線狀態，待連線恢復後將自動載入世界邀請。')));
        return;
      }
      try {
        handleFirestoreError(err, OperationType.LIST, 'world_invites');
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(translateText('讀取世界邀請失敗')));
      }
    }
  );
}

// ============================================================
// Chat Moderation Reports (/chat_reports/{reportId})
// ============================================================
export interface ChatReportInput {
  reportedPlayerId: string;
  reportedUid?: string;
  reportedName: string;
  roomId?: string;
  mode: 'multiplayer' | 'singleplayer';
  reason: ChatReportReason;
  messageSnippet: string;
  details?: string;
  reporterNameFallback?: string;
}

export async function submitChatReport(
  user: User | null | undefined,
  input: ChatReportInput,
  deviceType: DeviceCategory = 'desktop'
): Promise<{ reportId: string; syncedToCloud: boolean }> {
  const reportId = `rpt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 128);

  const safeReportedPlayerId = (input.reportedPlayerId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 128);
  const safeReportedUid = (input.reportedUid || '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 128);
  const safeReportedName = (input.reportedName || translateText('未知玩家')).trim().slice(0, 64) || 'Player';
  const safeRoomId = (input.roomId || '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
  const safeMode: 'multiplayer' | 'singleplayer' =
    input.mode === 'multiplayer' ? 'multiplayer' : 'singleplayer';
  const safeReason: ChatReportReason =
    input.reason === 'profanity' ||
    input.reason === 'harassment' ||
    input.reason === 'spam'
      ? input.reason
      : 'other';
  const safeSnippet = (input.messageSnippet || '-').trim().slice(0, 200) || '-';
  const safeDetails = (input.details || '').trim().slice(0, 300);

  let syncedToCloud = false;

  if (user && isVerifiedGoogleUser(user)) {
    const safeReporterName =
      (user.displayName || input.reporterNameFallback || user.email?.split('@')[0] || translateText('冒險家'))
        .trim()
        .slice(0, 64) || 'Player';
    const path = `chat_reports/${reportId}`;

    try {
      await setDoc(doc(db, 'chat_reports', reportId), {
        id: reportId,
        reporterUid: user.uid,
        reporterName: safeReporterName,
        reportedPlayerId: safeReportedPlayerId,
        reportedUid: safeMode === 'singleplayer' ? '' : safeReportedUid === user.uid ? '' : safeReportedUid,
        reportedName: safeReportedName,
        roomId: safeRoomId,
        mode: safeMode,
        reason: safeReason,
        messageSnippet: safeSnippet,
        details: safeDetails,
        status: 'open',
        adminNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      syncedToCloud = true;
      void logSecurityEvent(
        user,
        'chat_report',
        deviceType,
        translateText('已提交聊天室違規檢舉：{target}', { target: safeReportedName })
      );
    } catch (err) {
      if (!isFirestoreOfflineError(err)) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
  }

  saveLocalChatReport({
    id: reportId,
    reportedPlayerId: safeReportedPlayerId,
    reportedUid: safeReportedUid,
    reportedName: safeReportedName,
    roomId: safeRoomId,
    mode: safeMode,
    reason: safeReason,
    messageSnippet: safeSnippet,
    details: safeDetails,
    createdAtIso: new Date().toISOString(),
    syncedToCloud
  });

  return { reportId, syncedToCloud };
}

// Startup Firestore connection validation (per error-handling-and-sdk reference)
async function testConnection() {
  if (typeof window === 'undefined') return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      console.warn('Firestore client is currently offline; cloud sync will resume when online.');
    }
  }
}

if (typeof window !== 'undefined') {
  const runConnectionCheck = () => {
    void testConnection();
  };
  if (document.readyState === 'complete') {
    runConnectionCheck();
  } else {
    window.addEventListener('load', runConnectionCheck, { once: true });
  }
  window.addEventListener('online', () => {
    void testConnection();
  });
}

// Structured Firestore Error Handler (per error-handling-and-sdk reference)
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
