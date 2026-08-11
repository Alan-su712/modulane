export type SpatialPointerPosition = { x: number; y: number };

const clickThreshold = 8;

export function isSpatialClick(start: SpatialPointerPosition, end: SpatialPointerPosition) {
  return Math.hypot(end.x - start.x, end.y - start.y) < clickThreshold;
}
