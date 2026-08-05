/**
 * Multicam switching — angle groups with sync offsets and cut decisions.
 */

export interface MulticamAngle {
  readonly id: string;
  readonly name: string;
  readonly mediaId: string;
  readonly syncOffsetFrames: number;
}

export interface MulticamGroup {
  readonly id: string;
  readonly name: string;
  readonly angles: readonly MulticamAngle[];
  readonly activeAngleId: string;
}

export interface MulticamCut {
  readonly id: string;
  readonly groupId: string;
  readonly frame: number;
  readonly angleId: string;
}

export interface MulticamService {
  createGroup(input: {
    id?: string;
    name: string;
    angles: readonly Omit<MulticamAngle, "id">[];
  }): MulticamGroup;
  switchAngle(groupId: string, angleId: string, atFrame: number): MulticamCut;
  getGroup(id: string): MulticamGroup | undefined;
  listGroups(): readonly MulticamGroup[];
  listCuts(groupId?: string): readonly MulticamCut[];
  clear(): void;
}

let gSeq = 0;
let cSeq = 0;

export function createMulticamService(): MulticamService {
  const groups = new Map<string, MulticamGroup>();
  const cuts: MulticamCut[] = [];

  return {
    createGroup(input) {
      const id = input.id ?? `mc-group-${++gSeq}`;
      if (input.angles.length === 0) {
        throw new Error("Multicam group requires at least one angle");
      }
      const angles = input.angles.map((a, i) => ({
        id: `angle-${id}-${i}`,
        name: a.name,
        mediaId: a.mediaId,
        syncOffsetFrames: a.syncOffsetFrames,
      }));
      const group: MulticamGroup = {
        id,
        name: input.name,
        angles,
        activeAngleId: angles[0]!.id,
      };
      groups.set(id, group);
      return group;
    },
    switchAngle(groupId, angleId, atFrame) {
      const g = groups.get(groupId);
      if (!g) throw new Error(`Unknown multicam group: ${groupId}`);
      if (!g.angles.some((a) => a.id === angleId)) {
        throw new Error(`Unknown angle ${angleId} in ${groupId}`);
      }
      const next: MulticamGroup = { ...g, activeAngleId: angleId };
      groups.set(groupId, next);
      const cut: MulticamCut = {
        id: `mc-cut-${++cSeq}`,
        groupId,
        frame: atFrame,
        angleId,
      };
      cuts.push(cut);
      return cut;
    },
    getGroup(id) {
      return groups.get(id);
    },
    listGroups() {
      return Object.freeze([...groups.values()]);
    },
    listCuts(groupId) {
      const list = groupId
        ? cuts.filter((c) => c.groupId === groupId)
        : cuts;
      return Object.freeze([...list]);
    },
    clear() {
      groups.clear();
      cuts.length = 0;
    },
  };
}
