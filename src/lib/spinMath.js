// The spin is a CSS transition on this bezier curve; replicated here (solved
// in both directions) so tick sounds can be timed against it without running
// JS during the animation itself.
export const SPIN_BEZIER = [0.14, 0.82, 0.12, 1];

export function makeBezier(p1x, p1y, p2x, p2y) {
  const A = (a1, a2) => 1 - 3 * a2 + 3 * a1;
  const B = (a1, a2) => 3 * a2 - 6 * a1;
  const C = (a1) => 3 * a1;
  const calc = (t, a1, a2) => ((A(a1, a2) * t + B(a1, a2)) * t + C(a1)) * t;

  return function ease(x) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 24; i++) {
      const cx = calc(t, p1x, p2x);
      if (Math.abs(cx - x) < 1e-5) break;
      if (cx < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return calc(t, p1y, p2y);
  };
}

export const spinEase = makeBezier(...SPIN_BEZIER);

/** Inverse of an easing function: what time-fraction produces `targetY`. */
export function timeFractionForProgress(easeFn, targetY) {
  let lo = 0;
  let hi = 1;
  let x = targetY;
  for (let i = 0; i < 20; i++) {
    const y = easeFn(x);
    if (Math.abs(y - targetY) < 1e-4) break;
    if (y < targetY) lo = x;
    else hi = x;
    x = (lo + hi) / 2;
  }
  return x;
}
