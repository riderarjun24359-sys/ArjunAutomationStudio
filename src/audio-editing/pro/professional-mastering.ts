/**
 * Professional mastering — loudness target, limiter, true-peak ceiling.
 */

export interface MasteringChain {
  readonly id: string;
  readonly name: string;
  readonly targetLufs: number;
  readonly truePeakDb: number;
  readonly limiterCeilingDb: number;
  readonly enabled: boolean;
}

export interface MasteringPass {
  readonly id: string;
  readonly chainId: string;
  readonly inputLufs: number;
  readonly outputLufs: number;
  readonly gainAppliedDb: number;
  readonly limited: boolean;
}

export interface ProfessionalMastering {
  createChain(input: {
    id?: string;
    name: string;
    targetLufs?: number;
    truePeakDb?: number;
  }): MasteringChain;
  runPass(chainId: string, inputLufs: number): MasteringPass;
  getChain(id: string): MasteringChain | undefined;
  listChains(): readonly MasteringChain[];
  listPasses(): readonly MasteringPass[];
  clear(): void;
}

let cSeq = 0;
let pSeq = 0;

export function createProfessionalMastering(): ProfessionalMastering {
  const chains = new Map<string, MasteringChain>();
  const passes: MasteringPass[] = [];

  return {
    createChain(input) {
      const id = input.id ?? `mstr-${++cSeq}`;
      const chain: MasteringChain = {
        id,
        name: input.name,
        targetLufs: input.targetLufs ?? -14,
        truePeakDb: input.truePeakDb ?? -1,
        limiterCeilingDb: input.truePeakDb ?? -1,
        enabled: true,
      };
      chains.set(id, chain);
      return chain;
    },
    runPass(chainId, inputLufs) {
      const chain = chains.get(chainId);
      if (!chain) throw new Error(`Unknown mastering chain: ${chainId}`);
      const gainAppliedDb = chain.targetLufs - inputLufs;
      const limited = gainAppliedDb > 6;
      const outputLufs = limited
        ? chain.targetLufs - 0.5
        : chain.targetLufs;
      const pass: MasteringPass = {
        id: `mpass-${++pSeq}`,
        chainId,
        inputLufs,
        outputLufs,
        gainAppliedDb: Math.round(gainAppliedDb * 100) / 100,
        limited,
      };
      passes.push(pass);
      return pass;
    },
    getChain(id) {
      return chains.get(id);
    },
    listChains() {
      return Object.freeze([...chains.values()]);
    },
    listPasses() {
      return Object.freeze([...passes]);
    },
    clear() {
      chains.clear();
      passes.length = 0;
    },
  };
}
