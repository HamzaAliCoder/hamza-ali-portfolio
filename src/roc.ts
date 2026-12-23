/** Standard normal CDF (Abramowitz and Stegun 7.1.26). */
export function phi(x: number): number {
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const erf = 1 - poly * Math.exp(-z * z);
  return x < 0 ? (1 - erf) / 2 : (1 + erf) / 2;
}

/** Distance between two unit normals whose ROC curve has this AUC. */
export function separation(auc: number): number {
  let lo = 0;
  let hi = 8;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (phi(mid / Math.SQRT2) < auc) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** ROC points as [false positive rate, true positive rate]. */
export function rocCurve(auc: number, steps = 60): [number, number][] {
  const d = separation(auc);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const threshold = d + 4 - (i / steps) * (d + 8);
    return [1 - phi(threshold), 1 - phi(threshold - d)];
  });
}
