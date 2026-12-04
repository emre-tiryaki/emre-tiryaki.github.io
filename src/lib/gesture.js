/**
 * Gesture helpers (Apple "Designing Fluid Interfaces").
 */

/** Distance a flick travels before it stops, from release velocity (px/s). */
export function project(velocity, decelerationRate = 0.998) {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/** Velocity in px/s from a short pointer history of { x, t } samples. */
export function releaseVelocity(history) {
  if (history.length < 2) return 0;
  const last = history[history.length - 1];
  // Only the last ~100ms count: a finger that stopped before lifting has no velocity
  const first = history.find((p) => last.t - p.t <= 100) || history[0];
  const dt = last.t - first.t;
  return dt > 0 ? ((last.x - first.x) / dt) * 1000 : 0;
}
