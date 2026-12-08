export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function normalizeAngle(rad) {
  const twoPi = Math.PI * 2;
  return ((rad % twoPi) + twoPi) % twoPi;
}

export function easeWheelSpin(t) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const a = 0.08;
  const p = 4.2;
  const oneMinusA = 1 - a;
  const c = 1 / (Math.pow(oneMinusA, p - 1) * (oneMinusA + (p * a) / 2));
  const k = (p * c * Math.pow(oneMinusA, p - 1)) / (2 * a);

  if (t <= a) {
    return k * t * t;
  }
  return 1 - c * Math.pow(1 - t, p);
}

export function getSectorIndexAtRotation(rotation, sectorCount) {
  if (sectorCount <= 0) return 0;
  const sectorAngle = (Math.PI * 2) / sectorCount;
  const offset = normalizeAngle(-rotation + sectorAngle / 2);
  return Math.floor(offset / sectorAngle) % sectorCount;
}

export function computePegBucket(rotation, sectorCount) {
  if (sectorCount <= 0) return 0;
  const sectorAngle = (Math.PI * 2) / sectorCount;
  return Math.floor((-rotation + sectorAngle / 2) / sectorAngle);
}

export function computeSpinDelta({
  currentRotation,
  targetIndex,
  sectorCount,
  minRevolutions,
  maxRevolutions,
  jitterFactor,
}) {
  const safeTarget = ((targetIndex % sectorCount) + sectorCount) % sectorCount;
  const sectorAngle = (Math.PI * 2) / sectorCount;
  const jitter = (Math.random() * 2 - 1) * (sectorAngle * jitterFactor);

  const desiredMod = normalizeAngle(-safeTarget * sectorAngle + jitter);
  const currentMod = normalizeAngle(currentRotation);
  const deltaToTarget = normalizeAngle(desiredMod - currentMod);

  const extraRevs =
    minRevolutions + Math.floor(Math.random() * (maxRevolutions - minRevolutions + 1));

  return extraRevs * Math.PI * 2 + deltaToTarget;
}
