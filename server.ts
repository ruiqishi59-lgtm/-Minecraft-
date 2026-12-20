import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { randomUUID } from 'crypto';
import { createServer as createViteServer } from 'vite';
import { WebSocketServer, WebSocket } from 'ws';
import { sanitizeChatText } from './src/utils/chatModeration';

const PORT = 3000;
const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

interface RoomPlayer {
  id: string;
  firebaseUid?: string;
  name: string;
  skinId: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  health: number;
  isSwinging?: boolean;
  isSneaking?: boolean;
  isFlying?: boolean;
  ws: WebSocket;
  lastPing: number;
}

interface GameRoom {
  id: string;
  name: string;
  ip: string;
  motd: string;
  worldType: 'default' | 'flat' | 'mountains' | 'heaven' | 'fusion';
  gameMode: 'survival' | 'creative';
  seed: number;
  maxPlayers: number;
  isOfficial?: boolean;
  isPrivate?: boolean;
  roomCode?: string;
  creatorName?: string;
  icon: string;
  tags: string[];
  players: Map<string, RoomPlayer>;
  worldModifications: Record<string, string>; // coordKey -> blockType
  chatHistory: Array<{ id: string; senderId: string; senderName: string; message: string; timestamp: string; isSystem?: boolean }>;
}

const gameRooms = new Map<string, GameRoom>();

function initDefaultRooms() {
  gameRooms.set('official_survival', {
    id: 'official_survival',
    name: '🌲 官方純淨生存大服 (Survival P2P)',
    ip: 'survival.rickie2015.net:25565',
    motd: '歡迎來到 24/7 原版多人探險生存！支援 WebRTC 即時位置同步、砍樹挖礦與玩家互動！',
    worldType: 'default',
    gameMode: 'survival',
    seed: 998877,
    maxPlayers: 100,
    isOfficial: true,
    icon: '🌲',
    tags: ['生存', '24/7在線', '村民貿易', 'PvE探險'],
    players: new Map(),
    worldModifications: {},
    chatHistory: [
      { id: 'c1', senderId: 'system', senderName: '伺服器主機', message: '歡迎來到官方生存大服！已啟用 5 秒無敵重生保護。', timestamp: '12:00', isSystem: true }
    ]
  });

  gameRooms.set('official_aether', {
    id: 'official_aether',
    name: '☁️ 以太天神浮島服 (Aether Sky Realm)',
    ip: 'aether.rickie2015.net:25565',
    motd: '浮島水晶雲海仙境！WebRTC 零延遲同遊、天使飛行羽翼與神廟尋寶！',
    worldType: 'heaven',
    gameMode: 'survival',
    seed: 88888,
    maxPlayers: 50,
    isOfficial: true,
    icon: '☁️',
    tags: ['天堂維度', '空島探險', 'WebRTC即時', '神廟尋寶'],
    players: new Map(),
    worldModifications: {},
    chatHistory: [
      { id: 'c2', senderId: 'system', senderName: '伺服器主機', message: '天堂浮島伺服器運作中，小心不要踩空掉落虛空！', timestamp: '12:00', isSystem: true }
    ]
  });

  gameRooms.set('official_creative', {
    id: 'official_creative',
    name: '🟩 無界自由創造建築服 (Creative World Guild)',
    ip: 'creative.rickie2015.net:25565',
    motd: '無限方塊無限可能！雙擊空格自由飛行，透過 WebRTC 與好友即時共建奇蹟！',
    worldType: 'flat',
    gameMode: 'creative',
    seed: 12345,
    maxPlayers: 50,
    isOfficial: true,
    icon: '🟩',
    tags: ['創造模式', '無限方塊', '自由飛行', '巨型建築'],
    players: new Map(),
    worldModifications: {},
    chatHistory: [
      { id: 'c3', senderId: 'system', senderName: '伺服器主機', message: '創造服所有人皆享有飛行與無限方塊特權，發揮你的想像力吧！', timestamp: '12:00', isSystem: true }
    ]
  });

  gameRooms.set('official_hardcore', {
    id: 'official_hardcore',
    name: '⚔️ 暗夜極限生存挑戰服 (Hardcore PvP/PvE)',
    ip: 'hardcore.rickie2015.net:25565',
    motd: '支持玩家即時切磋與並肩防禦！考驗團隊走位、方塊建築與武器鍛造！',
    worldType: 'mountains',
    gameMode: 'survival',
    seed: 777666,
    maxPlayers: 30,
    isOfficial: true,
    icon: '⚔️',
    tags: ['極限硬派', '骷髏狂潮', '懸崖峭壁', '戰鬥競技'],
    players: new Map(),
    worldModifications: {},
    chatHistory: [
      { id: 'c4', senderId: 'system', senderName: '伺服器主機', message: '天黑請務必組隊行動，骷髏射手將會在崇山峻嶺間猛烈伏擊！', timestamp: '12:00', isSystem: true }
    ]
  });
}

initDefaultRooms();

const sanitizeText = (val: unknown, fallback: string, maxLen: number): string => {
  if (typeof val !== 'string') return fallback;
  const cleaned = val.replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, maxLen);
  return cleaned || fallback;
};

const clampNumber = (val: unknown, fallback: number, min: number, max: number): number => {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
};

const ALLOWED_WORLD_TYPES = new Set(['default', 'flat', 'mountains', 'heaven', 'fusion']);
const ALLOWED_GAME_MODES = new Set(['survival', 'creative']);

function hasForbiddenProtoKeys(value: unknown, depth = 0): boolean {
  if (depth > 8 || !value || typeof value !== 'object') return false;
  if (Array.isArray(value)) {
    return value.some((item) => hasForbiddenProtoKeys(item, depth + 1));
  }
  const obj = value as Record<string, unknown>;
  for (const key of Object.keys(obj)) {
    if (FORBIDDEN_PROTO_KEYS.has(key)) return true;
    if (hasForbiddenProtoKeys(obj[key], depth + 1)) return true;
  }
  return false;
}

function getClientIp(req: http.IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  return (req.socket?.remoteAddress || 'unknown').slice(0, 64);
}

function isTrustedOrigin(originHeader: string | undefined, hostHeader: string | undefined): boolean {
  if (!originHeader) return true; // Same-origin navigations or server-side calls without Origin
  try {
    const parsedOrigin = new URL(originHeader);
    if (parsedOrigin.protocol !== 'https:' && parsedOrigin.protocol !== 'http:') {
      return false;
    }
    const originHost = parsedOrigin.host.toLowerCase();
    if (hostHeader && originHost === hostHeader.toLowerCase()) {
      return true;
    }
    const appUrl = process.env.APP_URL?.trim();
    if (appUrl) {
      try {
        if (originHost === new URL(appUrl).host.toLowerCase()) {
          return true;
        }
      } catch {
        // Ignore malformed APP_URL
      }
    }
    if (
      parsedOrigin.hostname === 'localhost' ||
      parsedOrigin.hostname === '127.0.0.1' ||
      parsedOrigin.hostname.endsWith('.run.app')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

interface RateBucket {
  count: number;
  resetAt: number;
}

function createRateLimiter(windowMs: number, maxRequests: number) {
  const buckets = new Map<string, RateBucket>();
  return (key: string): { allowed: boolean; retryAfterSec: number } => {
    const now = Date.now();
    if (buckets.size > 2000) {
      for (const [k, v] of buckets.entries()) {
        if (v.resetAt <= now) buckets.delete(k);
      }
    }
    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, retryAfterSec: 0 };
    }
    if (existing.count >= maxRequests) {
      return {
        allowed: false,
        retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
      };
    }
    existing.count += 1;
    return { allowed: true, retryAfterSec: 0 };
  };
}

function isValidSdpPayload(sdp: unknown): boolean {
  if (!sdp || typeof sdp !== 'object' || Array.isArray(sdp)) return false;
  const obj = sdp as Record<string, unknown>;
  if (obj.type !== 'offer' && obj.type !== 'answer') return false;
  if (typeof obj.sdp !== 'string' || obj.sdp.length === 0 || obj.sdp.length > 8192) return false;
  return !hasForbiddenProtoKeys(obj);
}

function isValidIceCandidatePayload(candidate: unknown): boolean {
  if (candidate === null || candidate === undefined) return true;
  if (typeof candidate !== 'object' || Array.isArray(candidate)) return false;
  const obj = candidate as Record<string, unknown>;
  if (typeof obj.candidate !== 'string' || obj.candidate.length > 1024) return false;
  if (obj.sdpMid !== undefined && obj.sdpMid !== null && (typeof obj.sdpMid !== 'string' || obj.sdpMid.length > 64)) {
    return false;
  }
  if (
    obj.sdpMLineIndex !== undefined &&
    obj.sdpMLineIndex !== null &&
    (typeof obj.sdpMLineIndex !== 'number' || !Number.isInteger(obj.sdpMLineIndex) || obj.sdpMLineIndex < 0 || obj.sdpMLineIndex > 32)
  ) {
    return false;
  }
  return !hasForbiddenProtoKeys(obj);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  const server = http.createServer(app);
  const enableHmr = process.env.ENABLE_HMR === 'true';

  const checkApiRateLimit = createRateLimiter(60_000, 90);
  const checkCreateRoomRateLimit = createRateLimiter(60_000, 8);

  // Security headers middleware (iframe-compatible CSP without X-Frame-Options)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(self)');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://www.gstatic.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' data: https://fonts.gstatic.com",
        "img-src 'self' data: blob: https://*.googleusercontent.com https://lh3.googleusercontent.com",
        "media-src 'self' data: blob:",
        "connect-src 'self' ws: wss: https://*.googleapis.com https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com https://oauth2.googleapis.com https://apis.google.com https://accounts.google.com https://www.gstatic.com",
        "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com",
        "worker-src 'self' blob:",
        "object-src 'none'",
        "base-uri 'self'"
      ].join('; ')
    );
    next();
  });

  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const ip = getClientIp(req);
    const rate = checkApiRateLimit(ip);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec));
      return res.status(429).json({ error: '請求過於頻繁，請稍候再試。' });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
      if (!isTrustedOrigin(req.headers.origin, req.headers.host)) {
        return res.status(403).json({ error: '拒絕來自未授權網域的請求。' });
      }
    }
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  // Reject malformed JSON or prototype-pollution keys
  app.use((err: Error & { status?: number }, _req: Request, res: Response, next: NextFunction) => {
    if (err && err.status === 400) {
      return res.status(400).json({ error: '無效的 JSON 請求格式。' });
    }
    if (err && err.status === 413) {
      return res.status(413).json({ error: '請求內容過大。' });
    }
    next(err);
  });

  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    if (req.body && hasForbiddenProtoKeys(req.body)) {
      return res.status(400).json({ error: '偵測到不安全的欄位名稱，已阻擋請求。' });
    }
    next();
  });

  // WebSocket Server Setup with strict payload cap, origin guard, and per-IP connection cap
  const wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 });
  const wsConnectionsPerIp = new Map<string, number>();

  server.on('upgrade', (req, socket, head) => {
    const reqPath = (req.url || '').split('?')[0];
    if (reqPath === '/ws') {
      if (!isTrustedOrigin(req.headers.origin, req.headers.host)) {
        socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
        socket.destroy();
        return;
      }
      const ip = getClientIp(req);
      const activeForIp = wsConnectionsPerIp.get(ip) || 0;
      if (activeForIp >= 12) {
        socket.write('HTTP/1.1 429 Too Many Requests\r\n\r\n');
        socket.destroy();
        return;
      }
      wss.handleUpgrade(req, socket, head, (ws) => {
        wsConnectionsPerIp.set(ip, activeForIp + 1);
        ws.once('close', () => {
          const current = wsConnectionsPerIp.get(ip) || 1;
          if (current <= 1) wsConnectionsPerIp.delete(ip);
          else wsConnectionsPerIp.set(ip, current - 1);
        });
        wss.emit('connection', ws, req);
      });
    } else if (!enableHmr) {
      // Explicitly close unexpected upgrade attempts when Vite HMR is disabled
      socket.destroy();
    }
  });

  wss.on('connection', (ws) => {
    let currentRoomId: string | null = null;
    let currentPlayerId: string | null = null;
    let msgWindowStart = Date.now();
    let msgWindowCount = 0;

    ws.on('message', (data) => {
      try {
        const now = Date.now();
        if (now - msgWindowStart > 1000) {
          msgWindowStart = now;
          msgWindowCount = 0;
        }
        msgWindowCount += 1;
        if (msgWindowCount > 90) {
          return;
        }

        const msg = JSON.parse(data.toString());
        if (!msg || typeof msg !== 'object' || Array.isArray(msg) || hasForbiddenProtoKeys(msg)) return;

        if (msg.type === 'join_server') {
          const requestedServerId = sanitizeText(msg.serverId, '', 64);
          if (!requestedServerId) return;

          const safePlayerName = sanitizeText(msg.playerName, '冒險家', 32);
          const safeSkinId = sanitizeText(msg.skinId, 'steve', 40).replace(/[^a-zA-Z0-9_-]/g, '') || 'steve';

          let room = gameRooms.get(requestedServerId);
          if (!room) {
            for (const r of gameRooms.values()) {
              if (r.roomCode && r.roomCode.toLowerCase() === requestedServerId.toLowerCase()) {
                room = r;
                break;
              }
            }
          }

          if (!room) {
            if (gameRooms.size >= 100) {
              ws.send(JSON.stringify({ type: 'error', message: '伺服器房間數量已達上限' }));
              return;
            }
            const customCode = requestedServerId.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24) || 'ROOM';
            const wt = typeof msg.worldType === 'string' && ALLOWED_WORLD_TYPES.has(msg.worldType) ? msg.worldType : 'default';
            const gm = typeof msg.gameMode === 'string' && ALLOWED_GAME_MODES.has(msg.gameMode) ? msg.gameMode : 'survival';
            room = {
              id: `custom_${customCode}`,
              name: `自訂房間 [${customCode}]`,
              ip: `custom.rickie2015.net:${Math.floor(Math.random() * 9000 + 20000)}`,
              motd: `玩家 ${safePlayerName} 創建的 WebRTC 線上多人房間`,
              worldType: wt as GameRoom['worldType'],
              gameMode: gm as GameRoom['gameMode'],
              seed: typeof msg.seed === 'number' && Number.isFinite(msg.seed) ? Math.floor(msg.seed) : Math.floor(Math.random() * 999999),
              maxPlayers: 20,
              isPrivate: true,
              roomCode: customCode,
              creatorName: safePlayerName,
              icon: '🎮',
              tags: ['私人房間', '好友同樂'],
              players: new Map(),
              worldModifications: {},
              chatHistory: []
            };
            gameRooms.set(room.id, room);
          }

          if (room.players.size >= room.maxPlayers) {
            ws.send(JSON.stringify({ type: 'error', message: '房間人數已滿' }));
            return;
          }

          currentRoomId = room.id;
          // Always generate playerId server-side so clients cannot hijack another player's session
          const assignedPlayerId = `p_${randomUUID()}`;
          currentPlayerId = assignedPlayerId;

          const safeFirebaseUid =
            typeof msg.firebaseUid === 'string'
              ? sanitizeText(msg.firebaseUid, '', 128).replace(/[^a-zA-Z0-9_-]/g, '')
              : undefined;

          const newPlayer: RoomPlayer = {
            id: assignedPlayerId,
            firebaseUid: safeFirebaseUid || undefined,
            name: safePlayerName,
            skinId: safeSkinId,
            x: clampNumber(msg.playerPos?.x, 0, -10000, 10000),
            y: clampNumber(msg.playerPos?.y, 16, -256, 512),
            z: clampNumber(msg.playerPos?.z, 0, -10000, 10000),
            yaw: clampNumber(msg.playerPos?.yaw, 0, -100, 100),
            pitch: clampNumber(msg.playerPos?.pitch, 0, -10, 10),
            health: clampNumber(msg.playerStats?.health, 20, 0, 20),
            isSwinging: false,
            isSneaking: false,
            isFlying: false,
            ws,
            lastPing: Date.now()
          };

          room.players.set(assignedPlayerId, newPlayer);

          // Prepare list of other players
          const otherPlayers = Array.from(room.players.values())
            .filter((p) => p.id !== assignedPlayerId)
            .map((p) => ({
              id: p.id,
              firebaseUid: p.firebaseUid,
              name: p.name,
              skinId: p.skinId,
              x: p.x,
              y: p.y,
              z: p.z,
              yaw: p.yaw,
              pitch: p.pitch,
              health: p.health,
              isSwinging: p.isSwinging,
              isSneaking: p.isSneaking,
              isFlying: p.isFlying
            }));

          // Send full current room state to joining player
          ws.send(JSON.stringify({
            type: 'server_state',
            serverId: room.id,
            serverName: room.name,
            worldType: room.worldType,
            gameMode: room.gameMode,
            seed: room.seed,
            yourPlayerId: currentPlayerId,
            players: otherPlayers,
            worldModifications: room.worldModifications,
            chatHistory: room.chatHistory.slice(-25)
          }));

          // Broadcast to other players in room
          const joinBroadcast = JSON.stringify({
            type: 'player_joined',
            player: {
              id: newPlayer.id,
              firebaseUid: newPlayer.firebaseUid,
              name: newPlayer.name,
              skinId: newPlayer.skinId,
              x: newPlayer.x,
              y: newPlayer.y,
              z: newPlayer.z,
              yaw: newPlayer.yaw,
              pitch: newPlayer.pitch,
              health: newPlayer.health
            }
          });

          const joinChat = {
            id: `sys_${Date.now()}`,
            senderId: 'system',
            senderName: '系統',
            message: `🎉 玩家 ${newPlayer.name} 加入了伺服器！`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isSystem: true
          };
          room.chatHistory.push(joinChat);
          const chatBroadcast = JSON.stringify({ type: 'chat_broadcast', chat: joinChat });

          room.players.forEach((p) => {
            if (p.id !== currentPlayerId && p.ws.readyState === WebSocket.OPEN) {
              p.ws.send(joinBroadcast);
              p.ws.send(chatBroadcast);
            }
          });
        } else if (msg.type === 'player_move') {
          if (!currentRoomId || !currentPlayerId) return;
          const room = gameRooms.get(currentRoomId);
          if (!room) return;
          const player = room.players.get(currentPlayerId);
          if (!player) return;

          player.x = clampNumber(msg.x, player.x, -10000, 10000);
          player.y = clampNumber(msg.y, player.y, -256, 512);
          player.z = clampNumber(msg.z, player.z, -10000, 10000);
          player.yaw = clampNumber(msg.yaw, player.yaw, -100, 100);
          player.pitch = clampNumber(msg.pitch, player.pitch, -10, 10);
          player.health = clampNumber(msg.health, player.health, 0, 20);
          player.isSwinging = Boolean(msg.isSwinging);
          player.isSneaking = Boolean(msg.isSneaking);
          player.isFlying = Boolean(msg.isFlying);

          const moveBroadcast = JSON.stringify({
            type: 'player_moved',
            id: currentPlayerId,
            x: player.x,
            y: player.y,
            z: player.z,
            yaw: player.yaw,
            pitch: player.pitch,
            health: player.health,
            isSwinging: player.isSwinging,
            isSneaking: player.isSneaking,
            isFlying: player.isFlying
          });

          room.players.forEach((p) => {
            if (p.id !== currentPlayerId && p.ws.readyState === WebSocket.OPEN) {
              p.ws.send(moveBroadcast);
            }
          });
        } else if (msg.type === 'block_change') {
          if (!currentRoomId || !currentPlayerId) return;
          const room = gameRooms.get(currentRoomId);
          if (!room) return;

          if (
            typeof msg.x !== 'number' || !Number.isFinite(msg.x) ||
            typeof msg.y !== 'number' || !Number.isFinite(msg.y) ||
            typeof msg.z !== 'number' || !Number.isFinite(msg.z)
          ) {
            return;
          }
          const bx = Math.floor(clampNumber(msg.x, 0, -2048, 2048));
          const by = Math.floor(clampNumber(msg.y, 0, -64, 256));
          const bz = Math.floor(clampNumber(msg.z, 0, -2048, 2048));
          const safeBlockType = sanitizeText(msg.blockType, 'air', 32).replace(/[^a-zA-Z0-9_]/g, '') || 'air';

          const key = `${bx},${by},${bz}`;
          room.worldModifications[key] = safeBlockType;

          const blockBroadcast = JSON.stringify({
            type: 'block_changed',
            eventId: typeof msg.eventId === 'string' ? msg.eventId.slice(0, 64) : undefined,
            x: bx,
            y: by,
            z: bz,
            blockType: safeBlockType,
            changedBy: currentPlayerId
          });

          room.players.forEach((p) => {
            if (p.id !== currentPlayerId && p.ws.readyState === WebSocket.OPEN) {
              p.ws.send(blockBroadcast);
            }
          });
        } else if (msg.type === 'host_world_blocks') {
          if (!currentRoomId || !currentPlayerId) return;
          const room = gameRooms.get(currentRoomId);
          if (!room || !Array.isArray(msg.blocks)) return;
          const batch = msg.blocks.slice(0, 200);
          for (const entry of batch) {
            if (!Array.isArray(entry) || entry.length < 2) continue;
            const rawKey = typeof entry[0] === 'string' ? entry[0].trim() : '';
            if (!/^-?\d+,-?\d+,-?\d+$/.test(rawKey)) continue;
            const safeBlockType = sanitizeText(entry[1], 'air', 32).replace(/[^a-zA-Z0-9_]/g, '') || 'air';
            if (Object.keys(room.worldModifications).length < 15000) {
              room.worldModifications[rawKey] = safeBlockType;
            }
          }
        } else if (msg.type === 'rtc_offer' || msg.type === 'rtc_answer' || msg.type === 'rtc_ice') {
          if (!currentRoomId || !currentPlayerId) return;
          const room = gameRooms.get(currentRoomId);
          if (!room) return;
          const targetId = sanitizeText(msg.targetId, '', 80);
          if (!targetId) return;
          if ((msg.type === 'rtc_offer' || msg.type === 'rtc_answer') && !isValidSdpPayload(msg.sdp)) {
            return;
          }
          if (msg.type === 'rtc_ice' && !isValidIceCandidatePayload(msg.candidate)) {
            return;
          }
          const targetPlayer = room.players.get(targetId);
          if (targetPlayer && targetPlayer.ws.readyState === WebSocket.OPEN) {
            targetPlayer.ws.send(JSON.stringify({
              type: msg.type,
              fromId: currentPlayerId,
              sdp: msg.sdp,
              candidate: msg.candidate
            }));
          }
        } else if (msg.type === 'player_interact') {
          if (!currentRoomId || !currentPlayerId) return;
          const room = gameRooms.get(currentRoomId);
          if (!room) return;
          const sender = room.players.get(currentPlayerId);
          if (!sender) return;

          const action = msg.action === 'wave' || msg.action === 'attack' || msg.action === 'gift' ? msg.action : 'wave';
          const targetId = msg.targetId ? sanitizeText(msg.targetId, '', 80) : undefined;
          const payload = JSON.stringify({
            type: 'player_interact',
            eventId: typeof msg.eventId === 'string' ? msg.eventId.slice(0, 64) : `evt_${Date.now()}`,
            fromId: currentPlayerId,
            fromName: sender.name,
            targetId,
            action,
            damage: action === 'attack' ? clampNumber(msg.damage, 2, 1, 12) : undefined,
            itemId: action === 'gift' && typeof msg.itemId === 'string' ? sanitizeText(msg.itemId, '', 48) : undefined,
            itemName: action === 'gift' && typeof msg.itemName === 'string' ? sanitizeText(msg.itemName, '', 48) : undefined,
            count: action === 'gift' ? clampNumber(msg.count, 1, 1, 16) : undefined
          });

          if (targetId && room.players.has(targetId)) {
            const target = room.players.get(targetId)!;
            if (target.ws.readyState === WebSocket.OPEN) {
              target.ws.send(payload);
            }
          } else {
            room.players.forEach((p) => {
              if (p.id !== currentPlayerId && p.ws.readyState === WebSocket.OPEN) {
                p.ws.send(payload);
              }
            });
          }
        } else if (msg.type === 'chat_message') {
          if (!currentRoomId || !currentPlayerId) return;
          const room = gameRooms.get(currentRoomId);
          if (!room) return;
          const player = room.players.get(currentPlayerId);
          if (!player) return;

          const rawSafeMsg = sanitizeText(msg.message, '', 150);
          if (!rawSafeMsg) return;
          const { cleanText: safeChatMsg } = sanitizeChatText(rawSafeMsg);

          const rawChatId = typeof msg.chatId === 'string' ? sanitizeText(msg.chatId, '', 64).replace(/[^a-zA-Z0-9_-]/g, '') : '';
          const chat = {
            id: rawChatId || `msg_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            senderId: currentPlayerId,
            senderName: player.name,
            message: safeChatMsg,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            isSystem: false
          };
          room.chatHistory.push(chat);
          if (room.chatHistory.length > 100) room.chatHistory.shift();

          const broadcast = JSON.stringify({ type: 'chat_broadcast', chat });
          room.players.forEach((p) => {
            if (p.ws.readyState === WebSocket.OPEN) {
              p.ws.send(broadcast);
            }
          });
        } else if (msg.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
        }
      } catch (err) {
        console.error('WebSocket message error:', err);
      }
    });

    ws.on('close', () => {
      if (currentRoomId && currentPlayerId) {
        const room = gameRooms.get(currentRoomId);
        if (room) {
          const departing = room.players.get(currentPlayerId);
          room.players.delete(currentPlayerId);

          if (departing) {
            const leaveBroadcast = JSON.stringify({
              type: 'player_left',
              id: currentPlayerId,
              name: departing.name
            });

            const leaveChat = {
              id: `sys_${Date.now()}`,
              senderId: 'system',
              senderName: '系統',
              message: `👋 玩家 ${departing.name} 離開了伺服器。`,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isSystem: true
            };
            room.chatHistory.push(leaveChat);
            const chatBroadcast = JSON.stringify({ type: 'chat_broadcast', chat: leaveChat });

            room.players.forEach((p) => {
              if (p.ws.readyState === WebSocket.OPEN) {
                p.ws.send(leaveBroadcast);
                p.ws.send(chatBroadcast);
              }
            });
          }
        }
      }
    });
  });

  // REST API Endpoints for Servers List and Server Creation
  app.get('/api/servers', (req, res) => {
    const list = Array.from(gameRooms.values()).map((r) => ({
      id: r.id,
      name: r.name,
      ip: r.ip,
      motd: r.motd,
      worldType: r.worldType,
      gameMode: r.gameMode,
      seed: r.seed,
      maxPlayers: r.maxPlayers,
      onlineCount: r.players.size,
      ping: Math.floor(Math.random() * 15 + 14), // 14-29ms low ping
      isOfficial: r.isOfficial,
      isPrivate: r.isPrivate,
      roomCode: r.roomCode,
      creatorName: r.creatorName,
      icon: r.icon,
      tags: r.tags
    }));
    res.json({ servers: list });
  });

  app.post('/api/servers/create', (req, res) => {
    const createRate = checkCreateRoomRateLimit(getClientIp(req));
    if (!createRate.allowed) {
      res.setHeader('Retry-After', String(createRate.retryAfterSec));
      return res.status(429).json({ error: '建立房間過於頻繁，請稍候再試。' });
    }
    if (gameRooms.size >= 100) {
      return res.status(429).json({ error: '房間數量已達伺服器上限' });
    }
    const rawBody = req.body && typeof req.body === 'object' ? req.body : {};
    const safeName = sanitizeText(rawBody.name, '', 48);
    const safeCreator = sanitizeText(rawBody.creatorName, '房主', 32);
    const worldType = (
      typeof rawBody.worldType === 'string' && ALLOWED_WORLD_TYPES.has(rawBody.worldType)
        ? rawBody.worldType
        : 'default'
    ) as GameRoom['worldType'];
    const gameMode = (
      typeof rawBody.gameMode === 'string' && ALLOWED_GAME_MODES.has(rawBody.gameMode)
        ? rawBody.gameMode
        : 'survival'
    ) as GameRoom['gameMode'];
    const isPrivate = Boolean(rawBody.isPrivate);

    const seed =
      typeof rawBody.seed === 'number' && Number.isFinite(rawBody.seed)
        ? Math.floor(rawBody.seed)
        : Math.floor(Math.random() * 999999);
    const roomCode = `ROOM-${Math.floor(Math.random() * 8999 + 1000)}`;
    const id = `custom_${roomCode}`;
    const newRoom: GameRoom = {
      id,
      name: safeName || `自訂房間 [${roomCode}]`,
      ip: `custom.rickie2015.net:${Math.floor(Math.random() * 9000 + 20000)}`,
      motd: `${safeCreator} 的 WebRTC 多人冒險房間！歡迎大家一起來蓋建築互動！`,
      worldType,
      gameMode,
      seed,
      maxPlayers: 20,
      isOfficial: false,
      isPrivate,
      roomCode,
      creatorName: safeCreator,
      icon: worldType === 'heaven' ? '☁️' : (worldType === 'flat' ? '🟩' : '🌲'),
      tags: ['自訂服', gameMode === 'creative' ? '創造' : '生存', '多人連線'],
      players: new Map(),
      worldModifications: {},
      chatHistory: [
        {
          id: 'init_msg',
          senderId: 'system',
          senderName: '系統',
          message: `房間建立成功！房間代碼是 【${roomCode}】，複製代碼給朋友即可連線同遊！`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isSystem: true
        }
      ]
    };
    gameRooms.set(id, newRoom);
    res.json({ success: true, server: { ...newRoom, players: undefined } });
  });

  // Google Play Trusted Web Activity (TWA) Digital Asset Links
  app.get('/.well-known/assetlinks.json', (_req, res) => {
    const packageName = (process.env.ANDROID_PACKAGE_NAME || 'com.rickie2015.voxelworld')
      .trim()
      .replace(/[^a-zA-Z0-9._]/g, '') || 'com.rickie2015.voxelworld';
    const rawFingerprints = (process.env.ANDROID_ASSETLINKS_SHA256 || '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => /^[0-9A-Fa-f]{2}(:[0-9A-Fa-f]{2}){31}$/.test(s));

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');

    if (rawFingerprints.length > 0) {
      return res.json([
        {
          relation: ['delegate_permission/common.handle_all_urls'],
          target: {
            namespace: 'android_app',
            package_name: packageName,
            sha256_cert_fingerprints: rawFingerprints
          }
        }
      ]);
    }

    const candidates = [
      path.join(process.cwd(), 'public', '.well-known', 'assetlinks.json'),
      path.join(process.cwd(), 'dist', '.well-known', 'assetlinks.json')
    ];
    for (const filePath of candidates) {
      if (fs.existsSync(filePath)) {
        return res.sendFile(filePath);
      }
    }
    return res.json([
      {
        relation: ['delegate_permission/common.handle_all_urls'],
        target: {
          namespace: 'android_app',
          package_name: packageName,
          sha256_cert_fingerprints: ['REPLACE_WITH_YOUR_GOOGLE_PLAY_APP_SIGNING_SHA256_FINGERPRINT']
        }
      }
    ]);
  });

  // Google Play Console mandatory public Privacy Policy & Account Deletion URLs
  const sendStaticLegalPage = (res: Response, filename: string) => {
    const candidates =
      process.env.NODE_ENV === 'production'
        ? [path.join(process.cwd(), 'dist', filename), path.join(process.cwd(), 'public', filename)]
        : [path.join(process.cwd(), 'public', filename), path.join(process.cwd(), 'dist', filename)];
    for (const filePath of candidates) {
      if (fs.existsSync(filePath)) {
        return res.sendFile(filePath);
      }
    }
    return res.status(404).send('Not Found');
  };

  app.get(['/privacy', '/privacy-policy'], (_req, res) => {
    sendStaticLegalPage(res, 'privacy-policy.html');
  });

  app.get(['/delete-account', '/data-deletion'], (_req, res) => {
    sendStaticLegalPage(res, 'delete-account.html');
  });

  // Public read-only game metadata for external link readers / public webpage inspection
  app.get('/public-info.json', (_req, res) => {
    const publicUrl =
      (process.env.APP_URL || 'https://ais-pre-4sktivaexdlfh5pjkpm4y2-858324016659.asia-east1.run.app').replace(/\/+$/, '');
    res.json({
      name: '盜版Rickie -2015 - 方塊沙盒世界',
      shortName: 'Rickie2015',
      publicUrl,
      installableSoftware: true,
      googlePlayReady: true,
      packageId: process.env.ANDROID_PACKAGE_NAME || 'com.rickie2015.voxelworld',
      privacyPolicyUrl: `${publicUrl}/privacy`,
      dataDeletionUrl: `${publicUrl}/delete-account`,
      assetLinksUrl: `${publicUrl}/.well-known/assetlinks.json`,
      platforms: ['Windows', 'macOS', 'Android', 'iOS', 'Web'],
      features: [
        '3D Voxel Sandbox (Survival / Creative / Aether Heaven / Sun / Moon / Cosmos)',
        'WebRTC Real-Time Multiplayer & In-Game Chat',
        'Friends & World Invitations',
        'Education Edition (Blackboard / Whiteboard, Chemistry & 15 Classroom Items)',
        'PWA Standalone Desktop & Mobile Software Install',
        'Android Trusted Web Activity (TWA) & Google Play Billing Integration'
      ]
    });
  });

  // Health check API
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok'
    });
  });

  // Vite middleware setup (HMR & Vite WS disabled by default behind proxy unless ENABLE_HMR=true)
  if (process.env.NODE_ENV !== 'production') {
    if (!enableHmr) {
      app.get('/@vite/client', (_req, res) => {
        res.setHeader('Cache-Control', 'no-store');
        res.type('application/javascript').send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if (typeof document !== 'undefined') {
  document.querySelectorAll('style[data-vite-dev-id]').forEach((el) => {
    sheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute('data-vite-dev-id'), el);
  });
}
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id="' + CSS.escape(id) + '"]').forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {}
  };
}
export function injectQuery(url, queryToInject) {
  if (!url || (url[0] !== '.' && url[0] !== '/')) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export class ErrorOverlay extends HTMLElement {}
`);
      });
    }
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: enableHmr ? undefined : false,
        hmr: enableHmr ? { server } : false,
        watch: enableHmr ? {} : null
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
