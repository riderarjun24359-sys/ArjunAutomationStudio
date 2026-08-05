import type { EventBus } from "../../kernel/event-bus/event-bus.js";
import type { MultiTrackManager } from "../multi-track/multi-track.js";
import type { MuteSoloService } from "../mute-solo/mute-solo.js";
import type { PanControls } from "../pan-controls/pan-controls.js";
import type { MasterBus } from "../master-bus/master-bus.js";

export interface MixerChannelState {
  readonly trackId: string;
  readonly name: string;
  readonly volumeDb: number;
  readonly pan: number;
  readonly muted: boolean;
  readonly solo: boolean;
  readonly armed: boolean;
}

export interface MixerPanelController {
  listChannels(): readonly MixerChannelState[];
  setChannelVolume(trackId: string, volumeDb: number): MixerChannelState;
  setChannelPan(trackId: string, pan: number): MixerChannelState;
  toggleMute(trackId: string): MixerChannelState;
  toggleSolo(trackId: string): MixerChannelState;
  getMaster(): ReturnType<MasterBus["getState"]>;
  setMasterVolume(volumeDb: number): ReturnType<MasterBus["getState"]>;
}

export function createMixerPanelController(deps: {
  events: EventBus;
  sessionId: () => string;
  tracks: MultiTrackManager;
  muteSolo: MuteSoloService;
  pan: PanControls;
  master: MasterBus;
  getTrackVolumeDb: (trackId: string) => number;
  setTrackVolumeDb: (trackId: string, volumeDb: number) => void;
}): MixerPanelController {
  const {
    events,
    sessionId,
    tracks,
    muteSolo,
    pan,
    master,
    getTrackVolumeDb,
    setTrackVolumeDb,
  } = deps;

  function channel(trackId: string): MixerChannelState {
    const track = tracks.get(trackId);
    if (!track) {
      throw new Error(`Track not found: ${trackId}`);
    }
    const flags = muteSolo.getFlags(trackId);
    return Object.freeze({
      trackId,
      name: track.name,
      volumeDb: getTrackVolumeDb(trackId),
      pan: pan.getPan(trackId),
      muted: flags.muted,
      solo: flags.solo,
      armed: flags.armed,
    });
  }

  return {
    listChannels() {
      return Object.freeze(tracks.list().map((t) => channel(t.id)));
    },

    setChannelVolume(trackId, volumeDb) {
      setTrackVolumeDb(trackId, volumeDb);
      const ch = channel(trackId);
      events.publish("audio-editing.mixer.volume", {
        sessionId: sessionId(),
        trackId,
        volumeDb: ch.volumeDb,
      });
      return ch;
    },

    setChannelPan(trackId, panValue) {
      pan.setPan(trackId, panValue);
      return channel(trackId);
    },

    toggleMute(trackId) {
      muteSolo.toggleMute(trackId);
      return channel(trackId);
    },

    toggleSolo(trackId) {
      muteSolo.toggleSolo(trackId);
      return channel(trackId);
    },

    getMaster() {
      return master.getState();
    },

    setMasterVolume(volumeDb) {
      return master.setVolumeDb(volumeDb);
    },
  };
}
