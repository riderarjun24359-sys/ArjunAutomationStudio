/**
 * Responsive layouts — breakpoints and constraint rules for artboards.
 */

export interface Breakpoint {
  readonly id: string;
  readonly name: string;
  readonly minWidth: number;
}

export interface LayoutConstraint {
  readonly id: string;
  readonly nodeId: string;
  readonly breakpointId: string;
  readonly widthPct?: number;
  readonly hide?: boolean;
  readonly stack?: "horizontal" | "vertical";
}

export interface ResponsiveLayouts {
  addBreakpoint(input: {
    id?: string;
    name: string;
    minWidth: number;
  }): Breakpoint;
  addConstraint(input: Omit<LayoutConstraint, "id"> & { id?: string }): LayoutConstraint;
  /** Active breakpoint for a given width */
  resolve(width: number): Breakpoint | undefined;
  constraintsFor(breakpointId: string): readonly LayoutConstraint[];
  listBreakpoints(): readonly Breakpoint[];
  clear(): void;
}

let bSeq = 0;
let cSeq = 0;

export function createResponsiveLayouts(): ResponsiveLayouts {
  const breakpoints = new Map<string, Breakpoint>();
  const constraints: LayoutConstraint[] = [];

  return {
    addBreakpoint(input) {
      const id = input.id ?? `bp-${++bSeq}`;
      const bp: Breakpoint = {
        id,
        name: input.name,
        minWidth: input.minWidth,
      };
      breakpoints.set(id, bp);
      return bp;
    },
    addConstraint(input) {
      if (!breakpoints.has(input.breakpointId)) {
        throw new Error(`Unknown breakpoint: ${input.breakpointId}`);
      }
      const id = input.id ?? `lc-${++cSeq}`;
      const c: LayoutConstraint = {
        id,
        nodeId: input.nodeId,
        breakpointId: input.breakpointId,
        ...(input.widthPct !== undefined ? { widthPct: input.widthPct } : {}),
        ...(input.hide !== undefined ? { hide: input.hide } : {}),
        ...(input.stack !== undefined ? { stack: input.stack } : {}),
      };
      constraints.push(c);
      return c;
    },
    resolve(width) {
      const sorted = [...breakpoints.values()].sort(
        (a, b) => b.minWidth - a.minWidth,
      );
      return sorted.find((b) => width >= b.minWidth);
    },
    constraintsFor(breakpointId) {
      return Object.freeze(
        constraints.filter((c) => c.breakpointId === breakpointId),
      );
    },
    listBreakpoints() {
      return Object.freeze(
        [...breakpoints.values()].sort((a, b) => a.minWidth - b.minWidth),
      );
    },
    clear() {
      breakpoints.clear();
      constraints.length = 0;
    },
  };
}
