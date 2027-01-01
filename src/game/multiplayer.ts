import Peer, { DataConnection, MediaConnection } from 'peerjs';
import { EmoteKind, InventoryItem, MicMode, PingCategory } from './types';

export const MAX_MP_PLAYERS = 5;
export const MP_ROOM_PREFIX = 'lastward-room-';
const DEVICE_UUID_KEY = 'lastward_device_uuid_v1';
const MP_BACKUP_PREFIX = 'lastward_mp_backup_v1_';

export const PLAYER_COLORS = [
  '#4ad0b2', // Player 1 (Host) - Teal
  '#e8b25a', // Player 2 - Amber
  '#e06e6e', // Player 3 - Crimson
  '#6ea8e8', // Player 4 - Slate Blue
  '#a6cc72', // Player 5 - Olive
];

export function getOrCreateDeviceUuid(): string {
  try {
    let id = localStorage.getItem(DEVICE_UUID_KEY);
    if (!id) {
      id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `lw_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(DEVICE_UUID_KEY, id);
    }
    return id;
  } catch {
    return `lw_mem_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export interface PlayerPosePayload {
  id: string;
  slot: number; // 1..5
  name: string;
  color: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  floorIdx: number;
  crouching: boolean;
  flashlightOn: boolean;
  hiding: boolean;
  downed?: boolean;
  downedLeft?: number;
  carriedById?: string | null;
  ridingGurneyId?: string | null;
  boosted?: boolean;
  carryingRecallDevice?: boolean;
  banished?: boolean;
}

export interface PersistedPlayerState {
  deviceUuid: string;
  slot: number;
  name: string;
  color: string;
  pose?: { x: number; y: number; z: number; yaw: number; pitch: number; floorIdx: number };
  inventory: (InventoryItem | null)[];
  deaths: number;
  banished: boolean;
  connected: boolean;
  updatedAt: number;
}

export interface MultiplayerMember {
  id: string;
  deviceUuid?: string;
  slot: number;
  name: string;
  color: string;
  isHost: boolean;
  deaths?: number;
  banished?: boolean;
}

export type WorldSyncEvent =
  | { kind: 'door'; doorId: string; unlocked: boolean; open: boolean; lockType?: string; planksRemoved?: boolean }
  | { kind: 'container'; containerId: string; open: boolean }
  | { kind: 'item_pickup'; uid: string }
  | { kind: 'panel'; panelId: string; open: boolean }
  | { kind: 'car'; partId: string; unlocked: boolean; open: boolean; broken: boolean }
  | { kind: 'generator'; running: boolean; hasGear: boolean; hasBattery: boolean }
  | { kind: 'gate'; planksRemoved: boolean; chainCut: boolean; elecDisabled: boolean; padlockRemoved: boolean; open: boolean }
  | { kind: 'faucet'; faucetId: string; running: boolean }
  | { kind: 'fuse_box'; boxId: string; powered: boolean }
  | { kind: 'fridge'; fridgeId: string; open: boolean }
  | { kind: 'revive'; targetId: string }
  | { kind: 'carry'; carrierId: string; targetId: string | null }
  | { kind: 'gurney_state'; gurneyId: string; x: number; z: number; rotY: number; floorIdx: number; riderId: string | null; corpseThrown: boolean }
  | { kind: 'blood_respawn'; uids: string[] }
  | { kind: 'recall_part'; uid: string; total: number }
  | { kind: 'recall_complete'; carrierId: string }
  | { kind: 'recall_revive'; targetUuid: string; targetSlot: number }
  | { kind: 'shove'; targetId: string; dirX: number; dirZ: number }
  | { kind: 'boost'; boosterId: string; targetId: string; active: boolean }
  | { kind: 'throw_arc'; item: InventoryItem; startX: number; startY: number; startZ: number; vx: number; vy: number; vz: number; floorIdx: number }
  | { kind: 'safe_box'; boxId: string; items: InventoryItem[] }
  | { kind: 'intercom'; senderId: string; active: boolean }
  | { kind: 'player_banished'; deviceUuid: string; slot: number; banished: boolean; deaths: number }
  | { kind: 'player_state_save'; state: PersistedPlayerState }
  | { kind: 'emote'; playerId: string; emote: EmoteKind }
  | { kind: 'ping'; id: string; x: number; y: number; z: number; floorIdx: number; category: PingCategory; color: string; senderName: string }
  | { kind: 'roof_door_push'; progress: number; opened: boolean }
  | { kind: 'gorilla_hit'; hp: number }
  | { kind: 'gorilla_dead'; dropX: number; dropZ: number }
  | { kind: 'zombie_spawn' }
  | { kind: 'tripwire_cut'; wireId: string }
  | { kind: 'floor_collapse'; floorHoleId: string }
  | { kind: 'door_barricade'; doorId: string; barricaded: boolean }
  | { kind: 'mimic_laugh' }
  | { kind: 'escaped' };

type WireMessage =
  | { type: 'join_req'; name: string; deviceUuid: string }
  | {
      type: 'join_ack';
      member: MultiplayerMember;
      members: MultiplayerMember[];
      started: boolean;
      events: WorldSyncEvent[];
      restoredState?: PersistedPlayerState;
      persistedMap?: PersistedPlayerState[];
    }
  | { type: 'join_reject'; reason: 'full' | 'invalid' }
  | { type: 'members_update'; members: MultiplayerMember[] }
  | { type: 'start_game' }
  | { type: 'pose'; pose: PlayerPosePayload }
  | { type: 'poses_batch'; poses: PlayerPosePayload[] }
  | { type: 'world_event'; event: WorldSyncEvent; senderId: string }
  | { type: 'voice_mode'; senderId: string; mode: MicMode; intercomActive: boolean };

export interface MultiplayerCallbacks {
  onStatusChange: (status: 'idle' | 'creating' | 'joining' | 'lobby' | 'playing' | 'error', error?: string) => void;
  onMembersChange: (members: MultiplayerMember[], selfId: string, roomCode: string, isHost: boolean) => void;
  onGameStarted: (isDropIn: boolean, selfSlot: number, restoredState?: PersistedPlayerState) => void;
  onRemotePoses: (poses: PlayerPosePayload[]) => void;
  onRemoteWorldEvent: (event: WorldSyncEvent) => void;
  onVoiceStateChange?: (micOn: boolean, speakerOn: boolean, micMode?: MicMode, intercomActive?: boolean) => void;
}

function generateRoomCode(): string {
  return String(Math.floor(100 + Math.random() * 900));
}

/**
 * Real PeerJS Cloud P2P Multiplayer Manager (2–5 players, 3-digit room code).
 * - Device UUID persistence: disconnected players hide temporarily and return to exact spot/avatar/tools even if renamed.
 * - Host Migration backup: clients cache ledger & persisted players in localStorage so the world continues if host leaves.
 * - WebRTC Voice with headset/speakerphone hot-switch (`devicechange`), 2 modes (`team` | `radio`), and Intercom echo.
 */
export class MultiplayerManager {
  private peer: Peer | null = null;
  private isHost = false;
  private roomCode = '';
  private selfId = '';
  private selfUuid = getOrCreateDeviceUuid();
  private selfSlot = 1;
  private selfName = 'لاعب 1';
  private started = false;
  private members: MultiplayerMember[] = [];
  private peerToUuid = new Map<string, string>();
  private persistedPlayers = new Map<string, PersistedPlayerState>();
  private hostConns = new Map<string, DataConnection>();
  private clientConn: DataConnection | null = null;
  private latestPoses = new Map<string, PlayerPosePayload>();
  private eventLedger: WorldSyncEvent[] = [];
  private relayTimer: number | null = null;
  private migrationTimer: number | null = null;
  private disposed = false;
  private readonly callbacks: MultiplayerCallbacks;

  // WebRTC PeerJS Voice Chat across all floors with subtle echo + Intercom PA mode
  private localStream: MediaStream | null = null;
  private mediaCalls = new Map<string, MediaConnection>();
  private voiceCtx: AudioContext | null = null;
  private voiceSpeakerGain: GainNode | null = null;
  private voiceNodes = new Map<
    string,
    {
      src: MediaStreamAudioSourceNode;
      dry: GainNode;
      echoSend: GainNode;
      intercomFilter: BiquadFilterNode;
      intercomWet: GainNode;
      delay: DelayNode;
      feedback: GainNode;
      audioEl: HTMLAudioElement;
    }
  >();
  private remoteIntercomPeers = new Set<string>();
  private micEnabled = false;
  private micMode: MicMode = 'team';
  private intercomBroadcasting = false;
  private chatSpeakerEnabled = true;

  private readonly handleDeviceChange = (): void => {
    if (this.disposed || !this.micEnabled) return;
    // Re-acquire active audio device when Bluetooth/wired headset connects or disconnects
    this.reacquireMicStream().catch(() => {});
  };

  constructor(callbacks: MultiplayerCallbacks) {
    this.callbacks = callbacks;
    try {
      navigator.mediaDevices?.addEventListener?.('devicechange', this.handleDeviceChange);
    } catch {
      // ignore if mediaDevices unavailable
    }
  }

  get active(): boolean {
    return this.peer !== null && !this.disposed && (this.isHost || this.clientConn !== null);
  }

  get roleIsHost(): boolean {
    return this.isHost;
  }

  get currentRoomCode(): string {
    return this.roomCode;
  }

  get currentMembers(): MultiplayerMember[] {
    return this.members;
  }

  get localMemberId(): string {
    return this.selfId;
  }

  get localDeviceUuid(): string {
    return this.selfUuid;
  }

  get selfSlotNumber(): number {
    return this.selfSlot;
  }

  get localMemberName(): string {
    return this.selfName;
  }

  get localMemberColor(): string {
    return PLAYER_COLORS[(this.selfSlot - 1) % PLAYER_COLORS.length];
  }

  get isMicOn(): boolean {
    return this.micEnabled;
  }

  get currentMicMode(): MicMode {
    return this.micMode;
  }

  get isIntercomBroadcasting(): boolean {
    return this.intercomBroadcasting;
  }

  get isChatSpeakerOn(): boolean {
    return this.chatSpeakerEnabled;
  }

  getPersistedPlayerStates(): PersistedPlayerState[] {
    return Array.from(this.persistedPlayers.values());
  }

  private getPeerConfig() {
    return {
      debug: 0,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
        ],
      },
    };
  }

  private saveLocalBackup(): void {
    if (!this.roomCode) return;
    try {
      const payload = {
        eventLedger: this.eventLedger.slice(-260),
        persistedPlayers: Array.from(this.persistedPlayers.values()),
        started: this.started,
        updatedAt: Date.now(),
      };
      localStorage.setItem(`${MP_BACKUP_PREFIX}${this.roomCode}`, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }

  private loadLocalBackup(code: string): {
    eventLedger: WorldSyncEvent[];
    persistedPlayers: PersistedPlayerState[];
    started: boolean;
  } | null {
    try {
      const raw = localStorage.getItem(`${MP_BACKUP_PREFIX}${code}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      return {
        eventLedger: Array.isArray(parsed.eventLedger) ? parsed.eventLedger : [],
        persistedPlayers: Array.isArray(parsed.persistedPlayers) ? parsed.persistedPlayers : [],
        started: Boolean(parsed.started),
      };
    } catch {
      return null;
    }
  }

  createRoom(displayName: string, attempt = 0, existingCode?: string): void {
    this.leaveRoom(false);
    this.disposed = false;
    this.isHost = true;
    this.started = false;
    const code = existingCode || generateRoomCode();
    this.roomCode = code;

    // Restore backup if re-hosting same code
    const backup = existingCode ? this.loadLocalBackup(code) : null;
    this.eventLedger = backup ? [...backup.eventLedger] : [];
    this.persistedPlayers.clear();
    if (backup) {
      for (const p of backup.persistedPlayers) {
        this.persistedPlayers.set(p.deviceUuid, p);
      }
      this.started = backup.started;
    }
    this.latestPoses.clear();
    this.peerToUuid.clear();

    const peerId = `${MP_ROOM_PREFIX}${code}`;
    this.callbacks.onStatusChange('creating');

    const peer = new Peer(peerId, this.getPeerConfig());
    this.peer = peer;

    peer.on('open', (id) => {
      if (this.disposed || this.peer !== peer) return;
      this.selfId = id;
      const prevSelf = this.persistedPlayers.get(this.selfUuid);
      this.selfSlot = prevSelf ? prevSelf.slot : 1;
      this.selfName = displayName.trim() || prevSelf?.name || `لاعب ${this.selfSlot}`;
      const selfColor = prevSelf?.color || PLAYER_COLORS[(this.selfSlot - 1) % PLAYER_COLORS.length];
      this.peerToUuid.set(id, this.selfUuid);
      this.members = [
        {
          id,
          deviceUuid: this.selfUuid,
          slot: this.selfSlot,
          name: this.selfName,
          color: selfColor,
          isHost: true,
          deaths: prevSelf?.deaths ?? 0,
          banished: prevSelf?.banished ?? false,
        },
      ];
      this.persistedPlayers.set(this.selfUuid, {
        deviceUuid: this.selfUuid,
        slot: this.selfSlot,
        name: this.selfName,
        color: selfColor,
        pose: prevSelf?.pose,
        inventory: prevSelf?.inventory ?? [null, null, null, null, null],
        deaths: prevSelf?.deaths ?? 0,
        banished: prevSelf?.banished ?? false,
        connected: true,
        updatedAt: Date.now(),
      });
      this.callbacks.onStatusChange(this.started ? 'playing' : 'lobby');
      this.callbacks.onMembersChange([...this.members], this.selfId, this.roomCode, true);
      if (this.started && existingCode) {
        this.callbacks.onGameStarted(true, this.selfSlot, this.persistedPlayers.get(this.selfUuid));
        for (const ev of this.eventLedger) {
          this.callbacks.onRemoteWorldEvent(ev);
        }
      }
      this.startHostRelay();
    });

    peer.on('connection', (conn) => {
      if (this.disposed) {
        conn.close();
        return;
      }
      this.handleIncomingClient(conn);
    });

    peer.on('call', (call) => {
      if (this.disposed) {
        call.close();
        return;
      }
      this.handleIncomingCall(call);
    });

    peer.on('error', (err) => {
      if (this.disposed || this.peer !== peer) return;
      if (err.type === 'unavailable-id' && attempt < 4 && !existingCode) {
        this.createRoom(displayName, attempt + 1);
        return;
      }
      if (err.type === 'unavailable-id' && existingCode) {
        // Another surviving client won the host migration race; rejoin them!
        this.joinRoom(existingCode, displayName);
        return;
      }
      this.callbacks.onStatusChange('error', err.type === 'unavailable-id' ? 'code_busy' : 'network');
    });
  }

  joinRoom(rawCode: string, displayName: string): void {
    const code = rawCode.replace(/\D/g, '').slice(0, 3);
    if (code.length !== 3) {
      this.callbacks.onStatusChange('error', 'invalid_code');
      return;
    }

    this.leaveRoom(false);
    this.disposed = false;
    this.isHost = false;
    this.started = false;
    this.roomCode = code;
    this.selfName = displayName.trim() || 'لاعب';
    this.latestPoses.clear();
    this.callbacks.onStatusChange('joining');

    const peer = new Peer(this.getPeerConfig());
    this.peer = peer;

    peer.on('open', (id) => {
      if (this.disposed || this.peer !== peer) return;
      this.selfId = id;
      const targetId = `${MP_ROOM_PREFIX}${code}`;
      const conn = peer.connect(targetId, { reliable: true });
      this.clientConn = conn;

      conn.on('open', () => {
        if (this.disposed || this.clientConn !== conn) return;
        const msg: WireMessage = {
          type: 'join_req',
          name: displayName.trim(),
          deviceUuid: this.selfUuid,
        };
        conn.send(msg);
      });

      conn.on('data', (data) => {
        if (this.disposed) return;
        this.handleClientData(data as WireMessage);
      });

      conn.on('close', () => {
        if (this.disposed || this.clientConn !== conn) return;
        if (this.started && this.roomCode) {
          this.attemptHostMigration();
        } else {
          this.callbacks.onStatusChange('error', 'host_left');
        }
      });

      conn.on('error', () => {
        if (this.disposed || this.clientConn !== conn) return;
        this.callbacks.onStatusChange('error', 'not_found');
      });
    });

    peer.on('call', (call) => {
      if (this.disposed) {
        call.close();
        return;
      }
      this.handleIncomingCall(call);
    });

    peer.on('error', (err) => {
      if (this.disposed || this.peer !== peer) return;
      this.callbacks.onStatusChange('error', err.type === 'peer-unavailable' ? 'not_found' : 'network');
    });
  }

  private attemptHostMigration(): void {
    const code = this.roomCode;
    const savedName = this.selfName;
    if (!code) return;
    this.saveLocalBackup();
    const delayMs = 350 + Math.max(0, this.selfSlot - 1) * 450;
    if (this.migrationTimer !== null) window.clearTimeout(this.migrationTimer);
    this.migrationTimer = window.setTimeout(() => {
      if (this.disposed) return;
      this.createRoom(savedName, 0, code);
    }, delayMs);
  }

  private handleIncomingClient(conn: DataConnection): void {
    conn.on('data', (raw) => {
      if (this.disposed) return;
      const msg = raw as WireMessage;
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === 'join_req') {
        if (this.hostConns.has(conn.peer)) return;
        const uuid = msg.deviceUuid || conn.peer;
        const existingSaved = this.persistedPlayers.get(uuid);

        // If NOT returning player and room is full, reject
        const activeMembers = this.members.length;
        if (!existingSaved && activeMembers >= MAX_MP_PLAYERS) {
          conn.send({ type: 'join_reject', reason: 'full' } satisfies WireMessage);
          setTimeout(() => conn.close(), 200);
          return;
        }

        // Preserve exact slot/color/state for returning UUID (even if display name changed!)
        const usedActiveSlots = new Set(this.members.map((m) => m.slot));
        let slot = existingSaved?.slot ?? 2;
        if (usedActiveSlots.has(slot)) {
          slot = 2;
          while (usedActiveSlots.has(slot) && slot <= MAX_MP_PLAYERS) slot++;
        }
        const color = existingSaved?.color || PLAYER_COLORS[(slot - 1) % PLAYER_COLORS.length];
        const finalName = msg.name?.trim() || existingSaved?.name || `لاعب ${slot}`;

        const member: MultiplayerMember = {
          id: conn.peer,
          deviceUuid: uuid,
          slot,
          name: finalName,
          color,
          isHost: false,
          deaths: existingSaved?.deaths ?? 0,
          banished: existingSaved?.banished ?? false,
        };

        const restoredState: PersistedPlayerState = existingSaved
          ? { ...existingSaved, name: finalName, slot, color, connected: true, updatedAt: Date.now() }
          : {
              deviceUuid: uuid,
              slot,
              name: finalName,
              color,
              inventory: [null, null, null, null, null],
              deaths: 0,
              banished: false,
              connected: true,
              updatedAt: Date.now(),
            };

        this.peerToUuid.set(conn.peer, uuid);
        this.persistedPlayers.set(uuid, restoredState);
        this.hostConns.set(conn.peer, conn);
        this.members = this.members.filter((m) => m.deviceUuid !== uuid && m.id !== conn.peer);
        this.members.push(member);
        this.members.sort((a, b) => a.slot - b.slot);
        this.saveLocalBackup();

        conn.send({
          type: 'join_ack',
          member,
          members: [...this.members],
          started: this.started,
          events: this.eventLedger,
          restoredState: existingSaved ? restoredState : undefined,
          persistedMap: Array.from(this.persistedPlayers.values()),
        } satisfies WireMessage);

        this.broadcastToClients({ type: 'members_update', members: [...this.members] });
        this.callbacks.onMembersChange([...this.members], this.selfId, this.roomCode, true);
        return;
      }

      if (msg.type === 'pose') {
        const p = { ...msg.pose, id: conn.peer };
        this.latestPoses.set(conn.peer, p);
        const uuid = this.peerToUuid.get(conn.peer);
        if (uuid) {
          const prev = this.persistedPlayers.get(uuid);
          if (prev) {
            prev.pose = { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: p.pitch, floorIdx: p.floorIdx };
            prev.updatedAt = Date.now();
          }
        }
        return;
      }

      if (msg.type === 'voice_mode') {
        if (msg.intercomActive) this.remoteIntercomPeers.add(conn.peer);
        else this.remoteIntercomPeers.delete(conn.peer);
        this.broadcastToClients(msg, conn.peer);
        return;
      }

      if (msg.type === 'world_event') {
        if (msg.event.kind === 'player_state_save') {
          this.persistedPlayers.set(msg.event.state.deviceUuid, msg.event.state);
          this.saveLocalBackup();
        } else if (msg.event.kind === 'player_banished') {
          const banishedEv = msg.event;
          const saved = this.persistedPlayers.get(banishedEv.deviceUuid);
          if (saved) {
            saved.banished = banishedEv.banished;
            saved.deaths = banishedEv.deaths;
          }
          const m = this.members.find((mm) => mm.deviceUuid === banishedEv.deviceUuid);
          if (m) {
            m.banished = banishedEv.banished;
            m.deaths = banishedEv.deaths;
          }
          this.saveLocalBackup();
        } else if (msg.event.kind === 'intercom') {
          if (msg.event.active) this.remoteIntercomPeers.add(msg.event.senderId);
          else this.remoteIntercomPeers.delete(msg.event.senderId);
        }
        this.recordLedgerEvent(msg.event);
        this.callbacks.onRemoteWorldEvent(msg.event);
        this.broadcastToClients(msg, conn.peer);
      }
    });

    const cleanup = () => {
      if (!this.hostConns.has(conn.peer)) return;
      const uuid = this.peerToUuid.get(conn.peer);
      if (uuid) {
        const saved = this.persistedPlayers.get(uuid);
        if (saved) {
          saved.connected = false;
          saved.updatedAt = Date.now();
        }
        this.peerToUuid.delete(conn.peer);
      }
      this.hostConns.delete(conn.peer);
      this.latestPoses.delete(conn.peer);
      this.remoteIntercomPeers.delete(conn.peer);
      this.members = this.members.filter((m) => m.id !== conn.peer);
      this.saveLocalBackup();
      this.broadcastToClients({ type: 'members_update', members: [...this.members] });
      this.callbacks.onMembersChange([...this.members], this.selfId, this.roomCode, true);
      this.emitOtherPosesToHost();
    };
    conn.on('close', cleanup);
    conn.on('error', cleanup);
  }

  private handleClientData(msg: WireMessage): void {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'join_reject') {
      this.callbacks.onStatusChange('error', msg.reason === 'full' ? 'room_full' : 'invalid_code');
      this.leaveRoom(false);
      return;
    }
    if (msg.type === 'join_ack') {
      this.selfSlot = msg.member.slot;
      this.selfName = msg.member.name;
      this.members = msg.members;
      this.eventLedger = [...msg.events];
      if (msg.persistedMap) {
        this.persistedPlayers.clear();
        for (const p of msg.persistedMap) this.persistedPlayers.set(p.deviceUuid, p);
      }
      this.callbacks.onMembersChange([...this.members], this.selfId, this.roomCode, false);
      if (msg.started) {
        this.started = true;
        this.saveLocalBackup();
        this.callbacks.onStatusChange('playing');
        this.callbacks.onGameStarted(true, this.selfSlot, msg.restoredState);
        for (const ev of msg.events) {
          this.callbacks.onRemoteWorldEvent(ev);
        }
        this.callAllOtherMembers();
      } else {
        this.callbacks.onStatusChange('lobby');
      }
      return;
    }
    if (msg.type === 'members_update') {
      this.members = msg.members;
      this.callbacks.onMembersChange([...this.members], this.selfId, this.roomCode, false);
      if (this.started && this.micEnabled) {
        this.callAllOtherMembers();
      }
      return;
    }
    if (msg.type === 'start_game') {
      this.started = true;
      this.saveLocalBackup();
      this.callbacks.onStatusChange('playing');
      this.callbacks.onGameStarted(false, this.selfSlot);
      this.callAllOtherMembers();
      return;
    }
    if (msg.type === 'poses_batch') {
      const others = msg.poses.filter((p) => p.id !== this.selfId);
      this.callbacks.onRemotePoses(others);
      return;
    }
    if (msg.type === 'voice_mode') {
      if (msg.intercomActive) this.remoteIntercomPeers.add(msg.senderId);
      else this.remoteIntercomPeers.delete(msg.senderId);
      return;
    }
    if (msg.type === 'world_event') {
      if (msg.senderId === this.selfId) return;
      if (msg.event.kind === 'player_state_save') {
        this.persistedPlayers.set(msg.event.state.deviceUuid, msg.event.state);
      } else if (msg.event.kind === 'intercom') {
        if (msg.event.active) this.remoteIntercomPeers.add(msg.event.senderId);
        else this.remoteIntercomPeers.delete(msg.event.senderId);
      }
      this.recordLedgerEvent(msg.event);
      this.saveLocalBackup();
      this.callbacks.onRemoteWorldEvent(msg.event);
    }
  }

  private startHostRelay(): void {
    if (this.relayTimer !== null) window.clearInterval(this.relayTimer);
    this.relayTimer = window.setInterval(() => {
      if (!this.isHost || this.disposed) return;
      const batch = Array.from(this.latestPoses.values());
      if (batch.length > 0 && this.hostConns.size > 0) {
        this.broadcastToClients({ type: 'poses_batch', poses: batch });
      }
      this.emitOtherPosesToHost();
    }, 66); // ~15 Hz smooth low-bandwidth sync
  }

  private emitOtherPosesToHost(): void {
    const others: PlayerPosePayload[] = [];
    this.latestPoses.forEach((p, id) => {
      if (id !== this.selfId) others.push(p);
    });
    this.callbacks.onRemotePoses(others);
  }

  private broadcastToClients(msg: WireMessage, excludeId?: string): void {
    this.hostConns.forEach((conn, id) => {
      if (excludeId && id === excludeId) return;
      if (conn.open) {
        try {
          conn.send(msg);
        } catch {
          // ignore transient send error
        }
      }
    });
  }

  private recordLedgerEvent(ev: WorldSyncEvent): void {
    if (
      ev.kind === 'emote' ||
      ev.kind === 'ping' ||
      ev.kind === 'revive' ||
      ev.kind === 'shove' ||
      ev.kind === 'throw_arc' ||
      ev.kind === 'intercom' ||
      ev.kind === 'boost' ||
      ev.kind === 'blood_respawn'
    ) {
      return;
    }
    const keyOf = (e: WorldSyncEvent): string =>
      e.kind === 'door'
        ? `door:${e.doorId}`
        : e.kind === 'container'
          ? `container:${e.containerId}`
          : e.kind === 'item_pickup'
            ? `item:${e.uid}`
            : e.kind === 'panel'
              ? `panel:${e.panelId}`
              : e.kind === 'car'
                ? `car:${e.partId}`
                : e.kind === 'faucet'
                  ? `faucet:${e.faucetId}`
                  : e.kind === 'fuse_box'
                    ? `fuse_box:${e.boxId}`
                    : e.kind === 'fridge'
                      ? `fridge:${e.fridgeId}`
                      : e.kind === 'safe_box'
                        ? `safe_box:${e.boxId}`
                        : e.kind === 'gurney_state'
                          ? `gurney:${e.gurneyId}`
                          : e.kind === 'recall_part'
                            ? `recall_part:${e.uid}`
                            : e.kind === 'player_state_save'
                              ? `psave:${e.state.deviceUuid}`
                              : e.kind === 'player_banished'
                                ? `pban:${e.deviceUuid}`
                                : e.kind;
    const key = keyOf(ev);
    const idx = this.eventLedger.findIndex((e) => keyOf(e) === key);
    if (idx >= 0) this.eventLedger[idx] = ev;
    else this.eventLedger.push(ev);
  }

  startGameForAll(): void {
    if (!this.isHost) return;
    this.started = true;
    this.eventLedger = [];
    this.saveLocalBackup();
    this.callbacks.onStatusChange('playing');
    this.broadcastToClients({ type: 'start_game' });
    this.callbacks.onGameStarted(false, this.selfSlot);
    this.callAllOtherMembers();
  }

  sendLocalPose(partial: Omit<PlayerPosePayload, 'id' | 'slot' | 'name' | 'color'>): void {
    if (!this.active || !this.selfId) return;
    const pose: PlayerPosePayload = {
      id: this.selfId,
      slot: this.selfSlot,
      name: this.selfName,
      color: PLAYER_COLORS[(this.selfSlot - 1) % PLAYER_COLORS.length],
      ...partial,
    };
    const selfSaved = this.persistedPlayers.get(this.selfUuid);
    if (selfSaved) {
      selfSaved.pose = { x: pose.x, y: pose.y, z: pose.z, yaw: pose.yaw, pitch: pose.pitch, floorIdx: pose.floorIdx };
    }
    if (this.isHost) {
      this.latestPoses.set(this.selfId, pose);
    } else if (this.clientConn && this.clientConn.open) {
      try {
        this.clientConn.send({ type: 'pose', pose } satisfies WireMessage);
      } catch {
        // ignore
      }
    }
  }

  saveLocalSnapshot(inventory: (InventoryItem | null)[], deaths: number, banished: boolean, pose: { x: number; y: number; z: number; yaw: number; pitch: number; floorIdx: number }): void {
    if (!this.active || !this.selfId) return;
    const state: PersistedPlayerState = {
      deviceUuid: this.selfUuid,
      slot: this.selfSlot,
      name: this.selfName,
      color: this.localMemberColor,
      pose,
      inventory,
      deaths,
      banished,
      connected: true,
      updatedAt: Date.now(),
    };
    this.persistedPlayers.set(this.selfUuid, state);
    this.saveLocalBackup();
    this.sendWorldEvent({ kind: 'player_state_save', state });
  }

  sendWorldEvent(event: WorldSyncEvent): void {
    if (!this.active || !this.selfId) return;
    const wire: WireMessage = { type: 'world_event', event, senderId: this.selfId };
    if (this.isHost) {
      this.recordLedgerEvent(event);
      this.saveLocalBackup();
      this.broadcastToClients(wire);
    } else if (this.clientConn && this.clientConn.open) {
      try {
        this.clientConn.send(wire);
      } catch {
        // ignore
      }
    }
  }

  // === PURE WEBRTC PEERJS VOICE CHAT (Headset/Bluetooth Hot-Switch + 2 Modes + Intercom Echo) ===
  private ensureVoiceContext(): AudioContext | null {
    if (!this.voiceCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.voiceCtx = new AudioCtx();
      this.voiceSpeakerGain = this.voiceCtx.createGain();
      this.voiceSpeakerGain.gain.value = this.chatSpeakerEnabled ? 1.0 : 0.0;
      this.voiceSpeakerGain.connect(this.voiceCtx.destination);
    }
    if (this.voiceCtx.state === 'suspended') {
      this.voiceCtx.resume().catch(() => {});
    }
    return this.voiceCtx;
  }

  private async reacquireMicStream(): Promise<MediaStream | null> {
    if (!navigator.mediaDevices?.getUserMedia) return null;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      video: false,
    });
    const oldTrack = this.localStream?.getAudioTracks()[0];
    const newTrack = stream.getAudioTracks()[0];
    if (newTrack) {
      newTrack.enabled = this.shouldTransmitAudio();
    }
    // Replace sender track on existing peer connections seamlessly
    this.mediaCalls.forEach((call) => {
      const pc = (call as unknown as { peerConnection?: RTCPeerConnection }).peerConnection;
      if (!pc || !newTrack) return;
      const sender = pc.getSenders().find((s) => s.track?.kind === 'audio');
      if (sender) sender.replaceTrack(newTrack).catch(() => {});
    });
    if (oldTrack) oldTrack.stop();
    this.localStream = stream;
    return stream;
  }

  private shouldTransmitAudio(): boolean {
    if (!this.micEnabled) return false;
    if (this.micMode === 'team') return true;
    // Radio mode: heard only through the hospital Intercom system!
    return this.intercomBroadcasting;
  }

  private applyMicTrackState(): void {
    const active = this.shouldTransmitAudio();
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((t) => {
        t.enabled = active;
      });
    }
    if (this.active && this.selfId) {
      const vm: WireMessage = {
        type: 'voice_mode',
        senderId: this.selfId,
        mode: this.micMode,
        intercomActive: this.intercomBroadcasting,
      };
      if (this.isHost) this.broadcastToClients(vm);
      else if (this.clientConn?.open) {
        try {
          this.clientConn.send(vm);
        } catch {
          // ignore
        }
      }
    }
    this.callbacks.onVoiceStateChange?.(this.micEnabled, this.chatSpeakerEnabled, this.micMode, this.intercomBroadcasting);
  }

  async setMicEnabled(enabled: boolean): Promise<boolean> {
    if (!enabled) {
      this.micEnabled = false;
      this.applyMicTrackState();
      return false;
    }

    try {
      if (!this.localStream) {
        await this.reacquireMicStream();
      }
      this.micEnabled = Boolean(this.localStream);
      if (this.micEnabled) {
        this.ensureVoiceContext();
        this.callAllOtherMembers();
      }
      this.applyMicTrackState();
      return this.micEnabled;
    } catch {
      this.micEnabled = false;
      this.applyMicTrackState();
      return false;
    }
  }

  setMicMode(mode: MicMode): void {
    this.micMode = mode;
    this.applyMicTrackState();
  }

  setIntercomBroadcasting(active: boolean): void {
    this.intercomBroadcasting = active;
    if (active && !this.micEnabled) {
      this.setMicEnabled(true).catch(() => {});
    } else {
      this.applyMicTrackState();
    }
    if (this.active && this.selfId) {
      this.sendWorldEvent({ kind: 'intercom', senderId: this.selfId, active });
    }
  }

  setChatSpeakerEnabled(enabled: boolean): void {
    this.chatSpeakerEnabled = enabled;
    if (this.voiceCtx && this.voiceSpeakerGain) {
      this.voiceSpeakerGain.gain.setTargetAtTime(enabled ? 1.0 : 0.0, this.voiceCtx.currentTime, 0.04);
    }
    this.callbacks.onVoiceStateChange?.(this.micEnabled, this.chatSpeakerEnabled, this.micMode, this.intercomBroadcasting);
  }

  updateVoiceDistances(distances: Map<string, number>): void {
    if (!this.voiceCtx) return;
    const now = this.voiceCtx.currentTime;
    this.voiceNodes.forEach((node, peerId) => {
      const dist = distances.get(peerId) ?? 0;
      const isIntercom = this.remoteIntercomPeers.has(peerId);
      if (isIntercom) {
        // PA Intercom broadcast across ALL floors with unmistakable echo
        node.dry.gain.setTargetAtTime(0.25, now, 0.08);
        node.intercomWet.gain.setTargetAtTime(1.15, now, 0.08);
        node.echoSend.gain.setTargetAtTime(0.58, now, 0.08);
        node.delay.delayTime.setTargetAtTime(0.27, now, 0.08);
        node.feedback.gain.setTargetAtTime(0.42, now, 0.08);
      } else {
        const far = Math.max(0, Math.min(1, (dist - 4) / 22));
        const dryVol = 1.0 - far * 0.28;
        const echoVol = far * 0.2;
        node.dry.gain.setTargetAtTime(dryVol, now, 0.12);
        node.intercomWet.gain.setTargetAtTime(0.0, now, 0.12);
        node.echoSend.gain.setTargetAtTime(echoVol, now, 0.12);
        node.delay.delayTime.setTargetAtTime(0.18, now, 0.12);
        node.feedback.gain.setTargetAtTime(0.24, now, 0.12);
      }
    });
  }

  private callAllOtherMembers(): void {
    if (!this.peer || !this.localStream || this.disposed) return;
    for (const m of this.members) {
      if (m.id === this.selfId) continue;
      if (this.mediaCalls.has(m.id)) continue;
      try {
        const call = this.peer.call(m.id, this.localStream);
        if (call) this.attachMediaCall(call);
      } catch {
        // ignore transient media call errors
      }
    }
  }

  private handleIncomingCall(call: MediaConnection): void {
    try {
      call.answer(this.localStream ?? undefined);
      this.attachMediaCall(call);
    } catch {
      // ignore
    }
  }

  private attachMediaCall(call: MediaConnection): void {
    const peerId = call.peer;
    this.mediaCalls.set(peerId, call);
    call.on('stream', (stream) => {
      if (this.disposed) return;
      this.attachRemoteAudioStream(peerId, stream);
    });
    const cleanup = () => {
      this.mediaCalls.delete(peerId);
      const n = this.voiceNodes.get(peerId);
      if (n) {
        try {
          n.src.disconnect();
          n.dry.disconnect();
          n.echoSend.disconnect();
          n.intercomFilter.disconnect();
          n.intercomWet.disconnect();
          n.audioEl.pause();
          n.audioEl.srcObject = null;
        } catch {
          // ignore
        }
        this.voiceNodes.delete(peerId);
      }
    };
    call.on('close', cleanup);
    call.on('error', cleanup);
  }

  private attachRemoteAudioStream(peerId: string, stream: MediaStream): void {
    const ctx = this.ensureVoiceContext();
    if (!ctx || !this.voiceSpeakerGain) return;
    const prev = this.voiceNodes.get(peerId);
    if (prev) {
      try {
        prev.src.disconnect();
        prev.dry.disconnect();
        prev.echoSend.disconnect();
        prev.intercomFilter.disconnect();
        prev.intercomWet.disconnect();
      } catch {
        // ignore
      }
    }
    const audioEl = new Audio();
    audioEl.srcObject = stream;
    audioEl.muted = true;
    audioEl.play().catch(() => {});

    const src = ctx.createMediaStreamSource(stream);
    const dry = ctx.createGain();
    dry.gain.value = 1.0;

    // Intercom megaphone bandpass filter path
    const intercomFilter = ctx.createBiquadFilter();
    intercomFilter.type = 'bandpass';
    intercomFilter.frequency.value = 1150;
    intercomFilter.Q.value = 0.9;
    const intercomWet = ctx.createGain();
    intercomWet.gain.value = 0.0;

    // Subtle distance / intercom echo chain
    const echoSend = ctx.createGain();
    echoSend.gain.value = 0.0;
    const delay = ctx.createDelay(0.6);
    delay.delayTime.value = 0.18;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.24;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1850;

    src.connect(dry);
    dry.connect(this.voiceSpeakerGain);

    src.connect(intercomFilter);
    intercomFilter.connect(intercomWet);
    intercomWet.connect(this.voiceSpeakerGain);

    src.connect(echoSend);
    echoSend.connect(delay);
    delay.connect(lp);
    lp.connect(feedback);
    feedback.connect(delay);
    lp.connect(this.voiceSpeakerGain);

    this.voiceNodes.set(peerId, { src, dry, echoSend, intercomFilter, intercomWet, delay, feedback, audioEl });
  }

  private cleanupVoice(): void {
    this.mediaCalls.forEach((c) => {
      try {
        c.close();
      } catch {
        // ignore
      }
    });
    this.mediaCalls.clear();
    this.voiceNodes.forEach((n) => {
      try {
        n.src.disconnect();
        n.dry.disconnect();
        n.echoSend.disconnect();
        n.intercomFilter.disconnect();
        n.intercomWet.disconnect();
        n.audioEl.pause();
        n.audioEl.srcObject = null;
      } catch {
        // ignore
      }
    });
    this.voiceNodes.clear();
    this.remoteIntercomPeers.clear();
    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => t.stop());
      this.localStream = null;
    }
    this.micEnabled = false;
    this.intercomBroadcasting = false;
  }

  leaveRoom(notifyIdle = true): void {
    this.cleanupVoice();
    if (this.relayTimer !== null) {
      window.clearInterval(this.relayTimer);
      this.relayTimer = null;
    }
    if (this.migrationTimer !== null) {
      window.clearTimeout(this.migrationTimer);
      this.migrationTimer = null;
    }
    this.hostConns.forEach((c) => {
      try {
        c.close();
      } catch {
        // ignore
      }
    });
    this.hostConns.clear();
    if (this.clientConn) {
      try {
        this.clientConn.close();
      } catch {
        // ignore
      }
      this.clientConn = null;
    }
    if (this.peer) {
      try {
        this.peer.destroy();
      } catch {
        // ignore
      }
      this.peer = null;
    }
    this.members = [];
    this.latestPoses.clear();
    this.peerToUuid.clear();
    this.eventLedger = [];
    this.roomCode = '';
    this.selfId = '';
    this.started = false;
    this.isHost = false;
    if (notifyIdle) {
      this.callbacks.onMembersChange([], '', '', false);
      this.callbacks.onStatusChange('idle');
    }
  }

  dispose(): void {
    this.disposed = true;
    try {
      navigator.mediaDevices?.removeEventListener?.('devicechange', this.handleDeviceChange);
    } catch {
      // ignore
    }
    this.leaveRoom(false);
    if (this.voiceCtx) {
      this.voiceCtx.close().catch(() => {});
      this.voiceCtx = null;
    }
  }
}
