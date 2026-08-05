/**
 * Deterministic axis-aligned / simple polygon boolean helpers (pure TypeScript).
 * Preferential for rect-like polygons used by shape nodes; not a full bezier CSG.
 */

export interface PolyPoint {
  readonly x: number;
  readonly y: number;
}

export interface AABB {
  readonly minX: number;
  readonly minY: number;
  readonly maxX: number;
  readonly maxY: number;
}

export function aabbOf(points: readonly PolyPoint[]): AABB {
  if (points.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  }
  let minX = points[0]!.x;
  let minY = points[0]!.y;
  let maxX = minX;
  let maxY = minY;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY };
}

export function rectPolygon(x: number, y: number, w: number, h: number): PolyPoint[] {
  return [
    { x, y },
    { x: x + w, y },
    { x: x + w, y: y + h },
    { x, y: y + h },
  ];
}

function intersectAabb(a: AABB, b: AABB): AABB | undefined {
  const minX = Math.max(a.minX, b.minX);
  const minY = Math.max(a.minY, b.minY);
  const maxX = Math.min(a.maxX, b.maxX);
  const maxY = Math.min(a.maxY, b.maxY);
  if (minX >= maxX || minY >= maxY) {
    return undefined;
  }
  return { minX, minY, maxX, maxY };
}

function unionAabb(a: AABB, b: AABB): AABB {
  return {
    minX: Math.min(a.minX, b.minX),
    minY: Math.min(a.minY, b.minY),
    maxX: Math.max(a.maxX, b.maxX),
    maxY: Math.max(a.maxY, b.maxY),
  };
}

function aabbToPolygon(box: AABB): PolyPoint[] {
  return rectPolygon(
    box.minX,
    box.minY,
    box.maxX - box.minX,
    box.maxY - box.minY,
  );
}

function areaOf(box: AABB): number {
  return Math.max(0, box.maxX - box.minX) * Math.max(0, box.maxY - box.minY);
}

/**
 * AABB-based boolean ops — deterministic and suitable for shape node bounds.
 * Returns one or more polygons (exclude may produce two non-overlapping AABBs as list).
 */
export function booleanAabb(
  a: readonly PolyPoint[],
  b: readonly PolyPoint[],
  op: "union" | "intersect" | "subtract" | "exclude",
): PolyPoint[][] {
  const aa = aabbOf(a);
  const bb = aabbOf(b);
  const inter = intersectAabb(aa, bb);

  switch (op) {
    case "union":
      return [aabbToPolygon(unionAabb(aa, bb))];
    case "intersect":
      return inter ? [aabbToPolygon(inter)] : [];
    case "subtract": {
      if (!inter) {
        return [aabbToPolygon(aa)];
      }
      // Approximate subtract by returning remaining horizontal strips when possible
      const parts: PolyPoint[][] = [];
      if (aa.minY < inter.minY) {
        parts.push(
          aabbToPolygon({
            minX: aa.minX,
            minY: aa.minY,
            maxX: aa.maxX,
            maxY: inter.minY,
          }),
        );
      }
      if (inter.maxY < aa.maxY) {
        parts.push(
          aabbToPolygon({
            minX: aa.minX,
            minY: inter.maxY,
            maxX: aa.maxX,
            maxY: aa.maxY,
          }),
        );
      }
      if (aa.minX < inter.minX) {
        parts.push(
          aabbToPolygon({
            minX: aa.minX,
            minY: inter.minY,
            maxX: inter.minX,
            maxY: inter.maxY,
          }),
        );
      }
      if (inter.maxX < aa.maxX) {
        parts.push(
          aabbToPolygon({
            minX: inter.maxX,
            minY: inter.minY,
            maxX: aa.maxX,
            maxY: inter.maxY,
          }),
        );
      }
      return parts.length > 0 ? parts : [];
    }
    case "exclude": {
      if (!inter || areaOf(inter) === 0) {
        return [aabbToPolygon(aa), aabbToPolygon(bb)];
      }
      // Symmetric difference ≈ union of subtracts
      const left = booleanAabb(a, b, "subtract");
      const right = booleanAabb(b, a, "subtract");
      return [...left, ...right];
    }
    default:
      return [];
  }
}

export function polygonArea(points: readonly PolyPoint[]): number {
  if (points.length < 3) {
    return 0;
  }
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i]!;
    const q = points[(i + 1) % points.length]!;
    sum += p.x * q.y - q.x * p.y;
  }
  return Math.abs(sum) / 2;
}
