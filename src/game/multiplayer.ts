import * as THREE from 'three';
import {
  RemotePlayer,
  ServerChatMessage,
  BlockType,
  PlayerInteractionAction
} from '../types';
import { VoxelWorld } from './world';
import { getSkinById, buildPlayerModel } from './skins';
import { soundManager } from './audio';
import { translateText } from '../i18nContext';
import { sanitizeChatText } from '../utils/chatModeration';

export interface MultiplayerConnectionStats {
  isConnected: boolean;
  peerCount: number;
  webrtcReadyCount: number;
  ping: number;
}

export interface PlayerInteractionEvent {
  fromId: string;
  fromName: string;
  action: PlayerInteractionAction;
  damage?: number;
  itemId?: string;
  itemName?: string;
  count?: number;
}

export interface MultiplayerCallbacks {
  onServerState?: (state: {
    serverId: string;
    serverName: string;
    worldType: string;
    seed: number;
    gameMode: string;
  }) => void;
  onPlayersUpdated?: (players: RemotePlayer[]) => void;
  onChatMessage?: (chat: ServerChatMessage) => void;
  onInteractionReceived?: (evt: PlayerInteractionEvent) => void;
  onConnectionStatsChanged?: (stats: MultiplayerConnectionStats) => void;
  onDisconnected?: (reason?: string) => void;
}

interface PeerConnectionEntry {
  pc: RTCPeerConnection;
  fastChannel: RTCDataChannel | null;
  reliableChannel: RTCDataChannel | null;
  pendingIce: RTCIceCandidateInit[];
  remoteDescSet: boolean;
}

interface RemotePlayerEntry {
  info: RemotePlayer;
  mesh: THREE.Group;
  nameTag: THREE.Sprite;
  reactionSprite: THREE.Sprite;
  reactionTimer: number;
  waveTimer: number;
  targetPos: THREE.Vector3;
  targetYaw: number;
  targetPitch: number;
  animTime: number;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
};

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  public isConnected: boolean = false;
  public currentServerId: string | null = null;
  public currentServerName: string = '';
  public myPlayerId: string | null = null;
  public myPlayerName: string = '';
  public ping: number = 20;

  // Scene & World references
  private scene: THREE.Scene;
  private world: VoxelWorld;

  // Remote player 3D representations
  public remotePlayers: Map<string, RemotePlayerEntry> = new Map();

  // WebRTC Peer-to-Peer Mesh connections keyed by remote player ID
  private peers: Map<string, PeerConnectionEntry> = new Map();

  // Event deduplication for hybrid WebRTC + WebSocket delivery
  private recentEventIds: Set<string> = new Set();

  public chatMessages: ServerChatMessage[] = [];
  public callbacks: MultiplayerCallbacks = {};

  private lastMoveSendTime: number = 0;
  private lastWsFallbackTime: number = 0;
  private pingInterval: ReturnType<typeof setInterval> | null = null;
  private pingStartTime: number = 0;

  constructor(scene: THREE.Scene, world: VoxelWorld) {
    this.scene = scene;
    this.world = world;
    this.myPlayerName = translateText('冒險家');
  }

  public connect(
    serverId: string,
    playerInfo: {
      id?: string;
      firebaseUid?: string;
      name: string;
      skinId: string;
      x: number;
      y: number;
      z: number;
      yaw: number;
      pitch: number;
      health: number;
      gameMode: 'survival' | 'creative';
      worldType?: string;
      seed?: number;
    },
    callbacks: MultiplayerCallbacks = {}
  ): Promise<boolean> {
    this.disconnect();
    this.callbacks = callbacks;
    this.currentServerId = serverId;
    this.myPlayerName = playerInfo.name || translateText('冒險家');

    return new Promise((resolve) => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      let settled = false;

      try {
        const socket = new WebSocket(wsUrl);
        this.ws = socket;

        socket.onopen = () => {
          this.isConnected = true;
          socket.send(
            JSON.stringify({
              type: 'join_server',
              serverId,
              playerId: playerInfo.id,
              firebaseUid: playerInfo.firebaseUid,
              playerName: playerInfo.name,
              skinId: playerInfo.skinId,
              worldType: playerInfo.worldType,
              gameMode: playerInfo.gameMode,
              seed: playerInfo.seed,
              playerPos: {
                x: playerInfo.x,
                y: playerInfo.y,
                z: playerInfo.z,
                yaw: playerInfo.yaw,
                pitch: playerInfo.pitch
              },
              playerStats: {
                health: playerInfo.health,
                gameMode: playerInfo.gameMode
              }
            })
          );

          this.startPingInterval();
          this.emitStats();
          if (!settled) {
            settled = true;
            resolve(true);
          }
        };

        socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            this.handleMessage(data);
          } catch (e) {
            console.error('Failed to parse multiplayer message', e);
          }
        };

        socket.onerror = (err) => {
          console.warn('Multiplayer WebSocket error:', err);
          if (!settled) {
            settled = true;
            resolve(false);
          }
        };

        socket.onclose = () => {
          const wasConnected = this.isConnected;
          this.isConnected = false;
          this.cleanupAllPeers();
          this.clearAllRemotePlayers();
          this.stopPingInterval();
          this.emitStats();
          if (wasConnected && this.callbacks.onDisconnected) {
            this.callbacks.onDisconnected(translateText('連線已中斷'));
          }
          if (!settled) {
            settled = true;
            resolve(false);
          }
        };
      } catch (err) {
        console.error('Failed to establish WebSocket connection:', err);
        if (!settled) {
          settled = true;
          resolve(false);
        }
      }
    });
  }

  private createEventId(prefix: string): string {
    return `${prefix}_${this.myPlayerId || 'p'}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  private recordEventId(eventId?: string): boolean {
    if (!eventId) return true;
    if (this.recentEventIds.has(eventId)) return false;
    this.recentEventIds.add(eventId);
    if (this.recentEventIds.size > 300) {
      const oldest = this.recentEventIds.values().next().value;
      if (oldest) this.recentEventIds.delete(oldest);
    }
    return true;
  }

  private emitStats() {
    if (!this.callbacks.onConnectionStatsChanged) return;
    let webrtcReadyCount = 0;
    this.peers.forEach((entry) => {
      if (
        entry.fastChannel?.readyState === 'open' ||
        entry.reliableChannel?.readyState === 'open'
      ) {
        webrtcReadyCount++;
      }
    });
    this.callbacks.onConnectionStatsChanged({
      isConnected: this.isConnected,
      peerCount: this.remotePlayers.size,
      webrtcReadyCount,
      ping: this.ping
    });
  }

  private sendSignal(payload: Record<string, unknown>) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }

  private ensurePeerConnection(remoteId: string): PeerConnectionEntry | null {
    if (typeof RTCPeerConnection === 'undefined') return null;
    const existing = this.peers.get(remoteId);
    if (existing) return existing;

    const pc = new RTCPeerConnection(RTC_CONFIG);
    const entry: PeerConnectionEntry = {
      pc,
      fastChannel: null,
      reliableChannel: null,
      pendingIce: [],
      remoteDescSet: false
    };
    this.peers.set(remoteId, entry);

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.sendSignal({
          type: 'rtc_ice',
          targetId: remoteId,
          candidate: event.candidate.toJSON()
        });
      }
    };

    pc.onconnectionstatechange = () => {
      const state = pc.connectionState;
      const remote = this.remotePlayers.get(remoteId);
      const isRtcUp =
        state === 'connected' &&
        (entry.fastChannel?.readyState === 'open' ||
          entry.reliableChannel?.readyState === 'open');
      if (remote && remote.info.rtcConnected !== isRtcUp) {
        remote.info.rtcConnected = isRtcUp;
        this.updateNameTag(
          remote.nameTag,
          remote.info.name,
          remote.info.health,
          Boolean(remote.info.rtcConnected)
        );
        this.notifyPlayersChanged();
      }
      this.emitStats();
    };

    pc.ondatachannel = (event) => {
      this.attachDataChannel(remoteId, entry, event.channel);
    };

    return entry;
  }

  private attachDataChannel(
    remoteId: string,
    entry: PeerConnectionEntry,
    channel: RTCDataChannel
  ) {
    if (channel.label === 'fast') {
      entry.fastChannel = channel;
    } else {
      entry.reliableChannel = channel;
    }

    channel.onopen = () => {
      const remote = this.remotePlayers.get(remoteId);
      if (remote) {
        remote.info.rtcConnected = true;
        this.updateNameTag(remote.nameTag, remote.info.name, remote.info.health, true);
        this.notifyPlayersChanged();
      }
      this.emitStats();
    };

    channel.onclose = () => {
      const remote = this.remotePlayers.get(remoteId);
      const stillOpen =
        entry.fastChannel?.readyState === 'open' ||
        entry.reliableChannel?.readyState === 'open';
      if (remote && remote.info.rtcConnected !== stillOpen) {
        remote.info.rtcConnected = stillOpen;
        this.updateNameTag(remote.nameTag, remote.info.name, remote.info.health, stillOpen);
        this.notifyPlayersChanged();
      }
      this.emitStats();
    };

    channel.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        // Tag sender from verified peer channel so peers cannot spoof another peer's id
        if (data && typeof data === 'object') {
          data._peerId = remoteId;
          this.handleMessage(data);
        }
      } catch {
        // Ignore malformed DataChannel frame
      }
    };
  }

  private async initiatePeerOffer(remoteId: string) {
    if (!this.myPlayerId || this.myPlayerId >= remoteId) return;
    const entry = this.ensurePeerConnection(remoteId);
    if (!entry) return;

    try {
      if (!entry.fastChannel) {
        const fast = entry.pc.createDataChannel('fast', {
          ordered: false,
          maxRetransmits: 0
        });
        this.attachDataChannel(remoteId, entry, fast);
      }
      if (!entry.reliableChannel) {
        const reliable = entry.pc.createDataChannel('reliable', {
          ordered: true
        });
        this.attachDataChannel(remoteId, entry, reliable);
      }

      const offer = await entry.pc.createOffer();
      await entry.pc.setLocalDescription(offer);
      this.sendSignal({
        type: 'rtc_offer',
        targetId: remoteId,
        sdp: entry.pc.localDescription
      });
    } catch (err) {
      console.warn('WebRTC createOffer failed, WS relay remains active:', err);
    }
  }

  private async handleRtcOffer(fromId: string, sdp: RTCSessionDescriptionInit) {
    const entry = this.ensurePeerConnection(fromId);
    if (!entry || !sdp) return;
    try {
      await entry.pc.setRemoteDescription(new RTCSessionDescription(sdp));
      entry.remoteDescSet = true;
      await this.flushPendingIce(entry);

      const answer = await entry.pc.createAnswer();
      await entry.pc.setLocalDescription(answer);
      this.sendSignal({
        type: 'rtc_answer',
        targetId: fromId,
        sdp: entry.pc.localDescription
      });
    } catch (err) {
      console.warn('WebRTC handleOffer failed:', err);
    }
  }

  private async handleRtcAnswer(fromId: string, sdp: RTCSessionDescriptionInit) {
    const entry = this.peers.get(fromId);
    if (!entry || !sdp) return;
    try {
      await entry.pc.setRemoteDescription(new RTCSessionDescription(sdp));
      entry.remoteDescSet = true;
      await this.flushPendingIce(entry);
    } catch (err) {
      console.warn('WebRTC handleAnswer failed:', err);
    }
  }

  private async handleRtcIce(fromId: string, candidate: RTCIceCandidateInit) {
    if (!candidate) return;
    const entry = this.ensurePeerConnection(fromId);
    if (!entry) return;
    try {
      if (entry.remoteDescSet) {
        await entry.pc.addIceCandidate(new RTCIceCandidate(candidate));
      } else {
        entry.pendingIce.push(candidate);
      }
    } catch {
      // Ignore stale ICE candidate
    }
  }

  private async flushPendingIce(entry: PeerConnectionEntry) {
    const queued = entry.pendingIce.splice(0, entry.pendingIce.length);
    for (const c of queued) {
      try {
        await entry.pc.addIceCandidate(new RTCIceCandidate(c));
      } catch {
        // Ignore invalid queued ICE
      }
    }
  }

  private cleanupPeer(remoteId: string) {
    const entry = this.peers.get(remoteId);
    if (!entry) return;
    try {
      entry.fastChannel?.close();
    } catch {}
    try {
      entry.reliableChannel?.close();
    } catch {}
    try {
      entry.pc.close();
    } catch {}
    this.peers.delete(remoteId);
    this.emitStats();
  }

  private cleanupAllPeers() {
    Array.from(this.peers.keys()).forEach((id) => this.cleanupPeer(id));
  }

  private handleMessage(data: any) {
    switch (data.type) {
      case 'server_state': {
        this.myPlayerId = data.yourPlayerId;
        this.currentServerName = data.serverName;
        this.chatMessages = Array.isArray(data.chatHistory)
          ? data.chatHistory.map((m: ServerChatMessage) => ({
              ...m,
              message: m.isSystem ? m.message : sanitizeChatText(String(m.message || '')).cleanText
            }))
          : [];

        if (data.worldModifications) {
          Object.entries(data.worldModifications).forEach(([k, blockType]) => {
            const [x, y, z] = k.split(',').map(Number);
            this.world.setBlock(x, y, z, blockType as BlockType, false);
          });
        }

        if (Array.isArray(data.players)) {
          data.players.forEach((p: RemotePlayer) => {
            if (p.id !== this.myPlayerId) {
              this.addRemotePlayer(p);
              void this.initiatePeerOffer(p.id);
            }
          });
        }

        if (this.callbacks.onServerState) {
          this.callbacks.onServerState({
            serverId: data.serverId,
            serverName: data.serverName,
            worldType: data.worldType,
            seed: data.seed,
            gameMode: data.gameMode
          });
        }
        this.emitStats();
        break;
      }

      case 'player_joined': {
        if (data.player && data.player.id !== this.myPlayerId) {
          this.addRemotePlayer(data.player);
          void this.initiatePeerOffer(data.player.id);
          soundManager.playButtonClick();
        }
        break;
      }

      case 'rtc_offer': {
        if (data.fromId && data.sdp) {
          void this.handleRtcOffer(data.fromId, data.sdp);
        }
        break;
      }

      case 'rtc_answer': {
        if (data.fromId && data.sdp) {
          void this.handleRtcAnswer(data.fromId, data.sdp);
        }
        break;
      }

      case 'rtc_ice': {
        if (data.fromId && data.candidate) {
          void this.handleRtcIce(data.fromId, data.candidate);
        }
        break;
      }

      case 'player_moved': {
        const senderId = data._peerId || data.id;
        const p = this.remotePlayers.get(senderId);
        if (p) {
          p.targetPos.set(data.x, data.y, data.z);
          p.targetYaw = data.yaw ?? p.targetYaw;
          p.targetPitch = data.pitch ?? p.targetPitch;
          p.info.x = data.x;
          p.info.y = data.y;
          p.info.z = data.z;
          p.info.yaw = p.targetYaw;
          p.info.pitch = p.targetPitch;
          const prevHealth = p.info.health;
          p.info.health = data.health ?? p.info.health;
          p.info.isSwinging = Boolean(data.isSwinging);
          p.info.isSneaking = Boolean(data.isSneaking);
          p.info.isFlying = Boolean(data.isFlying);
          p.info.heldItemId = data.heldItemId || p.info.heldItemId;

          if (p.info.health !== prevHealth) {
            this.updateNameTag(
              p.nameTag,
              p.info.name,
              p.info.health,
              Boolean(p.info.rtcConnected)
            );
          }
        }
        break;
      }

      case 'block_changed': {
        if (!this.recordEventId(data.eventId)) return;
        if (data.x !== undefined && data.y !== undefined && data.z !== undefined) {
          this.world.setBlock(data.x, data.y, data.z, data.blockType, true);
        }
        break;
      }

      case 'player_interact': {
        if (!this.recordEventId(data.eventId)) return;
        const fromId = data._peerId || data.fromId;
        if (!fromId || fromId === this.myPlayerId) return;
        // Ignore targeted interactions meant for another player
        if (data.targetId && data.targetId !== this.myPlayerId) return;

        const remote = this.remotePlayers.get(fromId);
        const fromName = remote?.info.name || data.fromName || translateText('玩家');
        const action: PlayerInteractionAction =
          data.action === 'attack' || data.action === 'gift' ? data.action : 'wave';

        if (remote) {
          if (action === 'wave') {
            remote.waveTimer = 1.8;
            this.showReactionBubble(remote, translateText('👋 哈囉！'), '#fde047');
          } else if (action === 'gift') {
            remote.waveTimer = 1.2;
            const giftLabel = data.itemName ? translateText(data.itemName) : translateText('禮物');
            this.showReactionBubble(remote, `🎁 ${giftLabel}`, '#6ee7b7');
          } else if (action === 'attack') {
            this.showReactionBubble(remote, translateText('⚔️ 攻擊！'), '#fca5a5');
          }
        }

        if (this.callbacks.onInteractionReceived) {
          this.callbacks.onInteractionReceived({
            fromId,
            fromName,
            action,
            damage: data.damage,
            itemId: data.itemId,
            itemName: data.itemName,
            count: data.count
          });
        }
        break;
      }

      case 'player_left': {
        this.removeRemotePlayer(data.id);
        break;
      }

      case 'chat_broadcast': {
        if (data.chat && data.chat.id) {
          if (!this.recordEventId(`chat_${data.chat.id}`)) return;
          const sanitizedChat: ServerChatMessage = {
            ...data.chat,
            message: data.chat.isSystem
              ? String(data.chat.message || '')
              : sanitizeChatText(String(data.chat.message || '')).cleanText
          };
          this.chatMessages.push(sanitizedChat);
          if (this.chatMessages.length > 80) this.chatMessages.shift();
          const sender = this.remotePlayers.get(sanitizedChat.senderId);
          if (sender && !sanitizedChat.isSystem) {
            this.showReactionBubble(sender, `💬 ${String(sanitizedChat.message).slice(0, 12)}`, '#ffffff');
          }
          if (this.callbacks.onChatMessage) {
            this.callbacks.onChatMessage(sanitizedChat);
          }
        }
        break;
      }

      case 'pong': {
        this.ping = Math.max(5, Date.now() - this.pingStartTime);
        this.emitStats();
        break;
      }
    }
  }

  private createNameTag(name: string, health: number, rtcConnected: boolean): THREE.Sprite {
    const canvas = document.createElement('canvas');
    canvas.width = 280;
    canvas.height = 68;
    const ctx = canvas.getContext('2d')!;

    this.drawNameTagCanvas(ctx, name, health, rtcConnected);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(1.65, 0.4, 1);
    sprite.position.set(0, 2.25, 0);
    return sprite;
  }

  private drawNameTagCanvas(
    ctx: CanvasRenderingContext2D,
    name: string,
    health: number,
    rtcConnected: boolean
  ) {
    ctx.clearRect(0, 0, 280, 68);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.68)';
    ctx.beginPath();
    ctx.roundRect(8, 6, 264, 54, 8);
    ctx.fill();

    ctx.strokeStyle = rtcConnected
      ? 'rgba(52, 211, 153, 0.75)'
      : 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const label = rtcConnected ? `⚡ ${name}` : name;
    ctx.fillStyle = rtcConnected ? '#a7f3d0' : '#ffffff';
    ctx.font = 'bold 21px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label.slice(0, 16), 140, 32);

    const hpRatio = Math.max(0, Math.min(1, health / 20));
    ctx.fillStyle = '#222222';
    ctx.fillRect(42, 42, 196, 8);

    ctx.fillStyle =
      hpRatio > 0.5 ? '#44bd32' : hpRatio > 0.25 ? '#e1b12c' : '#e84118';
    ctx.fillRect(42, 42, 196 * hpRatio, 8);
  }

  private updateNameTag(
    sprite: THREE.Sprite,
    name: string,
    health: number,
    rtcConnected: boolean
  ) {
    const mat = sprite.material as THREE.SpriteMaterial;
    if (mat.map && mat.map.image) {
      const canvas = mat.map.image as HTMLCanvasElement;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        this.drawNameTagCanvas(ctx, name, health, rtcConnected);
        mat.map.needsUpdate = true;
      }
    }
  }

  private createReactionSprite(): THREE.Sprite {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 56;
    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(1.6, 0.35, 1);
    sprite.position.set(0, 2.75, 0);
    sprite.visible = false;
    return sprite;
  }

  private showReactionBubble(
    remote: RemotePlayerEntry,
    text: string,
    color: string
  ) {
    const mat = remote.reactionSprite.material as THREE.SpriteMaterial;
    const canvas = mat.map?.image as HTMLCanvasElement | undefined;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, 256, 56);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(10, 6, 236, 44, 10);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, 128, 35);

    if (mat.map) mat.map.needsUpdate = true;
    mat.opacity = 1;
    remote.reactionSprite.position.set(0, 2.7, 0);
    remote.reactionSprite.visible = true;
    remote.reactionTimer = 2.4;
  }

  private addRemotePlayer(info: RemotePlayer) {
    if (this.remotePlayers.has(info.id)) return;

    const skin = getSkinById(info.skinId || 'steve');
    const mesh = buildPlayerModel(skin);
    mesh.position.set(info.x, info.y, info.z);

    const nameTag = this.createNameTag(info.name, info.health, Boolean(info.rtcConnected));
    mesh.add(nameTag);

    const reactionSprite = this.createReactionSprite();
    mesh.add(reactionSprite);

    this.scene.add(mesh);

    this.remotePlayers.set(info.id, {
      info: { ...info },
      mesh,
      nameTag,
      reactionSprite,
      reactionTimer: 0,
      waveTimer: 0,
      targetPos: new THREE.Vector3(info.x, info.y, info.z),
      targetYaw: info.yaw || 0,
      targetPitch: info.pitch || 0,
      animTime: 0
    });

    this.notifyPlayersChanged();
    this.emitStats();
  }

  private removeRemotePlayer(id: string) {
    this.cleanupPeer(id);
    const p = this.remotePlayers.get(id);
    if (p) {
      this.scene.remove(p.mesh);
      this.remotePlayers.delete(id);
      this.notifyPlayersChanged();
      this.emitStats();
    }
  }

  private clearAllRemotePlayers() {
    this.remotePlayers.forEach((p) => {
      this.scene.remove(p.mesh);
    });
    this.remotePlayers.clear();
    this.notifyPlayersChanged();
  }

  private notifyPlayersChanged() {
    if (this.callbacks.onPlayersUpdated) {
      const list = Array.from(this.remotePlayers.values()).map((p) => p.info);
      this.callbacks.onPlayersUpdated(list);
    }
  }

  // Smoothly interpolate remote players & animate walking, sneaking, flying, punching, and waving
  public update(delta: number) {
    if (!this.isConnected) return;

    this.remotePlayers.forEach((p) => {
      const targetPosAdjusted = p.targetPos.clone();
      if (p.info.isSneaking) {
        targetPosAdjusted.y -= 0.14;
      } else if (p.info.isFlying) {
        targetPosAdjusted.y += Math.sin(Date.now() * 0.005) * 0.08;
      }

      const dist = p.mesh.position.distanceTo(targetPosAdjusted);
      const isMoving = dist > 0.035;
      p.mesh.position.lerp(targetPosAdjusted, Math.min(1.0, delta * 14));

      // Shortest-angle yaw lerp
      let yawDiff = p.targetYaw - p.mesh.rotation.y;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      p.mesh.rotation.y += yawDiff * Math.min(1.0, delta * 12);

      if (isMoving) {
        p.animTime += delta * 12;
      } else {
        p.animTime = 0;
      }

      const head =
        p.mesh.getObjectByName('player_head') || p.mesh.children[0];
      const body =
        p.mesh.getObjectByName('player_body') || p.mesh.children[1];
      const leftArm =
        p.mesh.getObjectByName('arm_l') || p.mesh.children[2];
      const rightArm =
        p.mesh.getObjectByName('arm_r') || p.mesh.children[3];
      const leftLeg =
        p.mesh.getObjectByName('leg_l') || p.mesh.children[4];
      const rightLeg =
        p.mesh.getObjectByName('leg_r') || p.mesh.children[5];

      if (head) {
        head.rotation.x = THREE.MathUtils.lerp(
          head.rotation.x,
          THREE.MathUtils.clamp(-p.targetPitch, -1.1, 1.1),
          Math.min(1.0, delta * 14)
        );
      }
      if (body) {
        const targetBodyTilt = p.info.isSneaking ? 0.25 : p.info.isFlying ? 0.14 : 0;
        body.rotation.x = THREE.MathUtils.lerp(
          body.rotation.x,
          targetBodyTilt,
          Math.min(1.0, delta * 10)
        );
      }

      if (leftLeg && rightLeg) {
        if (p.info.isFlying) {
          leftLeg.rotation.x = 0.25;
          rightLeg.rotation.x = 0.15;
        } else {
          leftLeg.rotation.x = Math.sin(p.animTime) * 0.55;
          rightLeg.rotation.x = -Math.sin(p.animTime) * 0.55;
        }
      }

      if (p.waveTimer > 0) {
        p.waveTimer = Math.max(0, p.waveTimer - delta);
      }

      if (leftArm && rightArm) {
        if (p.waveTimer > 0) {
          leftArm.rotation.x = -Math.sin(p.animTime) * 0.3;
          rightArm.rotation.x = -2.35;
          rightArm.rotation.z = -0.35 + Math.sin(Date.now() * 0.018) * 0.45;
        } else if (p.info.isSwinging) {
          rightArm.rotation.z = 0;
          rightArm.rotation.x = -Math.PI / 3 + Math.sin(Date.now() * 0.024) * 0.65;
          leftArm.rotation.x = -Math.sin(p.animTime) * 0.5;
        } else {
          rightArm.rotation.z = 0;
          leftArm.rotation.x = -Math.sin(p.animTime) * 0.5;
          rightArm.rotation.x = Math.sin(p.animTime) * 0.5;
        }
      }

      if (p.reactionTimer > 0) {
        p.reactionTimer = Math.max(0, p.reactionTimer - delta);
        p.reactionSprite.position.y += delta * 0.18;
        const rMat = p.reactionSprite.material as THREE.SpriteMaterial;
        rMat.opacity = Math.min(1, p.reactionTimer * 1.2);
        if (p.reactionTimer <= 0) {
          p.reactionSprite.visible = false;
        }
      }
    });
  }

  public sendHostWorldBlocks(modifications: Map<string, BlockType>) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || modifications.size === 0) return;
    const entries = Array.from(modifications.entries());
    const batchSize = 150;
    for (let i = 0; i < entries.length; i += batchSize) {
      this.ws.send(
        JSON.stringify({
          type: 'host_world_blocks',
          blocks: entries.slice(i, i + batchSize)
        })
      );
    }
  }

  // Raycast local player crosshair against remote players' 3D hitboxes
  public raycastRemotePlayer(
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    maxDistance: number = 4.2
  ): { player: RemotePlayer; distance: number } | null {
    if (!this.isConnected || this.remotePlayers.size === 0) return null;

    const ray = new THREE.Ray(origin, dir.clone().normalize());
    const hitPoint = new THREE.Vector3();
    let best: { player: RemotePlayer; distance: number } | null = null;

    this.remotePlayers.forEach((entry) => {
      const pos = entry.mesh.position;
      const box = new THREE.Box3(
        new THREE.Vector3(pos.x - 0.42, pos.y, pos.z - 0.42),
        new THREE.Vector3(pos.x + 0.42, pos.y + 1.92, pos.z + 0.42)
      );
      if (ray.intersectBox(box, hitPoint)) {
        const distance = origin.distanceTo(hitPoint);
        if (distance <= maxDistance && (!best || distance < best.distance)) {
          best = { player: entry.info, distance };
        }
      }
    });

    return best;
  }

  // Send local movement primarily via WebRTC DataChannels, falling back to WS relay for non-RTC peers
  public sendPlayerMove(
    pos: THREE.Vector3,
    yaw: number,
    pitch: number,
    health: number,
    isSwinging: boolean = false,
    isSneaking: boolean = false,
    isFlying: boolean = false,
    heldItemId?: string
  ) {
    if (!this.isConnected) return;

    const now = Date.now();
    if (now - this.lastMoveSendTime < 40) return; // ~25Hz over P2P
    this.lastMoveSendTime = now;

    const payloadObj = {
      type: 'player_moved',
      id: this.myPlayerId,
      x: Math.round(pos.x * 100) / 100,
      y: Math.round(pos.y * 100) / 100,
      z: Math.round(pos.z * 100) / 100,
      yaw: Math.round(yaw * 100) / 100,
      pitch: Math.round(pitch * 100) / 100,
      health,
      isSwinging,
      isSneaking,
      isFlying,
      heldItemId
    };
    const serializedP2P = JSON.stringify(payloadObj);

    let needsWsFallback = false;
    this.remotePlayers.forEach((_remote, remoteId) => {
      const entry = this.peers.get(remoteId);
      if (entry?.fastChannel && entry.fastChannel.readyState === 'open') {
        try {
          entry.fastChannel.send(serializedP2P);
        } catch {
          needsWsFallback = true;
        }
      } else {
        needsWsFallback = true;
      }
    });

    // Also update authoritative server room coordinates every 200ms (or immediately for peers still negotiating WebRTC)
    if (
      this.ws &&
      this.ws.readyState === WebSocket.OPEN &&
      (needsWsFallback || now - this.lastWsFallbackTime >= 250)
    ) {
      this.lastWsFallbackTime = now;
      this.ws.send(
        JSON.stringify({
          type: 'player_move',
          x: payloadObj.x,
          y: payloadObj.y,
          z: payloadObj.z,
          yaw: payloadObj.yaw,
          pitch: payloadObj.pitch,
          health: payloadObj.health,
          isSwinging: payloadObj.isSwinging,
          isSneaking: payloadObj.isSneaking,
          isFlying: payloadObj.isFlying
        })
      );
    }
  }

  // Broadcast block change over WebRTC reliable DataChannels AND authoritative WebSocket room state
  public sendBlockChange(x: number, y: number, z: number, blockType: BlockType) {
    if (!this.isConnected) return;
    const bx = Math.floor(x);
    const by = Math.floor(y);
    const bz = Math.floor(z);
    const eventId = this.createEventId('blk');

    const p2pPayload = JSON.stringify({
      type: 'block_changed',
      eventId,
      x: bx,
      y: by,
      z: bz,
      blockType
    });

    this.peers.forEach((entry) => {
      if (entry.reliableChannel && entry.reliableChannel.readyState === 'open') {
        try {
          entry.reliableChannel.send(p2pPayload);
        } catch {}
      }
    });

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'block_change',
          eventId,
          x: bx,
          y: by,
          z: bz,
          blockType
        })
      );
    }
  }

  // Send direct player-to-player interaction (wave / attack / gift) over WebRTC reliable DataChannel + WS fallback
  public sendPlayerInteract(
    action: PlayerInteractionAction,
    targetId?: string,
    extra?: { damage?: number; itemId?: string; itemName?: string; count?: number }
  ) {
    if (!this.isConnected) return;
    const eventId = this.createEventId('int');
    const msgObj = {
      type: 'player_interact',
      eventId,
      fromId: this.myPlayerId,
      targetId,
      action,
      damage: extra?.damage,
      itemId: extra?.itemId,
      itemName: extra?.itemName,
      count: extra?.count
    };
    const serialized = JSON.stringify(msgObj);

    let sentOverRtcToAllNeeded = true;
    if (targetId) {
      const entry = this.peers.get(targetId);
      if (entry?.reliableChannel && entry.reliableChannel.readyState === 'open') {
        try {
          entry.reliableChannel.send(serialized);
        } catch {
          sentOverRtcToAllNeeded = false;
        }
      } else {
        sentOverRtcToAllNeeded = false;
      }
    } else {
      this.remotePlayers.forEach((_remote, remoteId) => {
        const entry = this.peers.get(remoteId);
        if (entry?.reliableChannel && entry.reliableChannel.readyState === 'open') {
          try {
            entry.reliableChannel.send(serialized);
          } catch {
            sentOverRtcToAllNeeded = false;
          }
        } else {
          sentOverRtcToAllNeeded = false;
        }
      });
    }

    if ((!sentOverRtcToAllNeeded || this.remotePlayers.size === 0) && this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(serialized);
    }
  }

  public sendChatMessage(message: string): { hadProfanity: boolean } {
    if (!this.isConnected) return { hadProfanity: false };
    const trimmedRaw = message?.trim().slice(0, 150);
    if (!trimmedRaw) return { hadProfanity: false };

    const { cleanText: trimmed, hadProfanity } = sanitizeChatText(trimmedRaw);

    const chatId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const chatObj: ServerChatMessage = {
      id: chatId,
      senderId: this.myPlayerId || 'local',
      senderName: this.myPlayerName,
      message: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSystem: false
    };

    // Optimistic local append with deduplication so WS echo doesn't duplicate
    if (this.recordEventId(`chat_${chatId}`)) {
      this.chatMessages.push(chatObj);
      if (this.chatMessages.length > 80) this.chatMessages.shift();
      this.callbacks.onChatMessage?.(chatObj);
    }

    // Deliver instantaneously via open WebRTC reliable DataChannels
    const p2pPayload = JSON.stringify({
      type: 'chat_broadcast',
      chat: chatObj
    });
    this.peers.forEach((entry) => {
      if (entry.reliableChannel && entry.reliableChannel.readyState === 'open') {
        try {
          entry.reliableChannel.send(p2pPayload);
        } catch {}
      }
    });

    // Also send via WS for authoritative server chat history & non-RTC peers
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'chat_message',
          chatId,
          message: trimmed
        })
      );
    }

    return { hadProfanity };
  }

  private startPingInterval() {
    this.stopPingInterval();
    this.pingInterval = setInterval(() => {
      if (this.isConnected && this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.pingStartTime = Date.now();
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, 3000);
  }

  private stopPingInterval() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  public disconnect() {
    this.stopPingInterval();
    this.cleanupAllPeers();
    if (this.ws) {
      try {
        this.ws.close();
      } catch {}
      this.ws = null;
    }
    this.isConnected = false;
    this.currentServerId = null;
    this.currentServerName = '';
    this.myPlayerId = null;
    this.recentEventIds.clear();
    this.clearAllRemotePlayers();
    this.emitStats();
  }
}
