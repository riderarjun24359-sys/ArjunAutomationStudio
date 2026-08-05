/**
 * Advanced mixer — buses, sends, inserts beyond basic channel strip.
 */

export interface MixerInsert {
  readonly id: string;
  readonly pluginId: string;
  readonly bypassed: boolean;
  readonly order: number;
}

export interface MixerSend {
  readonly id: string;
  readonly busId: string;
  readonly levelDb: number;
  readonly preFader: boolean;
}

export interface AdvancedMixerChannel {
  readonly id: string;
  readonly name: string;
  readonly faderDb: number;
  readonly pan: number;
  readonly muted: boolean;
  readonly solo: boolean;
  readonly inserts: readonly MixerInsert[];
  readonly sends: readonly MixerSend[];
}

export interface MixerBus {
  readonly id: string;
  readonly name: string;
  readonly levelDb: number;
}

export interface AdvancedMixer {
  addChannel(input: { id?: string; name: string }): AdvancedMixerChannel;
  setFader(channelId: string, faderDb: number): AdvancedMixerChannel;
  addInsert(
    channelId: string,
    pluginId: string,
  ): AdvancedMixerChannel;
  addSend(
    channelId: string,
    busId: string,
    levelDb?: number,
  ): AdvancedMixerChannel;
  ensureBus(input: { id?: string; name: string }): MixerBus;
  listChannels(): readonly AdvancedMixerChannel[];
  listBuses(): readonly MixerBus[];
  clear(): void;
}

let cSeq = 0;
let iSeq = 0;
let sSeq = 0;
let bSeq = 0;

export function createAdvancedMixer(): AdvancedMixer {
  const channels = new Map<string, AdvancedMixerChannel>();
  const buses = new Map<string, MixerBus>();

  function requireCh(id: string): AdvancedMixerChannel {
    const c = channels.get(id);
    if (!c) throw new Error(`Unknown mixer channel: ${id}`);
    return c;
  }

  return {
    addChannel(input) {
      const id = input.id ?? `amix-ch-${++cSeq}`;
      const ch: AdvancedMixerChannel = {
        id,
        name: input.name,
        faderDb: 0,
        pan: 0,
        muted: false,
        solo: false,
        inserts: [],
        sends: [],
      };
      channels.set(id, ch);
      return ch;
    },
    setFader(channelId, faderDb) {
      const cur = requireCh(channelId);
      const next = { ...cur, faderDb };
      channels.set(channelId, next);
      return next;
    },
    addInsert(channelId, pluginId) {
      const cur = requireCh(channelId);
      const insert: MixerInsert = {
        id: `ins-${++iSeq}`,
        pluginId,
        bypassed: false,
        order: cur.inserts.length,
      };
      const next = {
        ...cur,
        inserts: Object.freeze([...cur.inserts, insert]),
      };
      channels.set(channelId, next);
      return next;
    },
    addSend(channelId, busId, levelDb = -6) {
      if (!buses.has(busId)) {
        throw new Error(`Unknown bus: ${busId}`);
      }
      const cur = requireCh(channelId);
      const send: MixerSend = {
        id: `send-${++sSeq}`,
        busId,
        levelDb,
        preFader: false,
      };
      const next = {
        ...cur,
        sends: Object.freeze([...cur.sends, send]),
      };
      channels.set(channelId, next);
      return next;
    },
    ensureBus(input) {
      if (input.id && buses.has(input.id)) return buses.get(input.id)!;
      const id = input.id ?? `bus-${++bSeq}`;
      const bus: MixerBus = { id, name: input.name, levelDb: 0 };
      buses.set(id, bus);
      return bus;
    },
    listChannels() {
      return Object.freeze([...channels.values()]);
    },
    listBuses() {
      return Object.freeze([...buses.values()]);
    },
    clear() {
      channels.clear();
      buses.clear();
    },
  };
}
