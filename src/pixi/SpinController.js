import { CONFIG } from "../config/constants.js";
import {
  computePegBucket,
  computeSpinDelta,
  easeWheelSpin,
  getSectorIndexAtRotation,
  normalizeAngle,
} from "../utils/math.js";

export class SpinController {
  constructor({ onRotate, onPegCross, onSectorChange, onComplete }) {
    this.onRotate = onRotate;
    this.onPegCross = onPegCross;
    this.onSectorChange = onSectorChange;
    this.onComplete = onComplete;

    this.sectorCount = 0;
    this.active = null;
    this.angularVelocity = 0;
    this.lastPegBucket = 0;
    this.lastPointerIndex = 0;
  }

  get isSpinning() {
    return this.active !== null;
  }

  reset(sectorCount) {
    this.sectorCount = sectorCount;
    this.active = null;
    this.angularVelocity = 0;
    this.lastPegBucket = computePegBucket(0, sectorCount);
    this.lastPointerIndex = 0;
    this.onRotate?.(0);
    this.onSectorChange?.(0);
  }

  start({ currentRotation, targetIndex, mode = "random" }) {
    if (this.active || this.sectorCount <= 0) return false;

    const totalDelta = computeSpinDelta({
      currentRotation,
      targetIndex,
      sectorCount: this.sectorCount,
      minRevolutions: CONFIG.spinMinRevolutions,
      maxRevolutions: CONFIG.spinMaxRevolutions,
      jitterFactor: mode === "random" ? 0.28 : 0.12,
    });

    this.lastPegBucket = computePegBucket(currentRotation, this.sectorCount);
    this.active = {
      startRotation: currentRotation,
      totalDelta,
      elapsed: 0,
      durationSec: CONFIG.spinDurationMs / 1000,
      prevRotation: currentRotation,
    };

    return true;
  }

  update(dtSeconds) {
    if (!this.active) {
      this.angularVelocity = 0;
      return;
    }

    const s = this.active;
    s.elapsed += dtSeconds;
    const progress = Math.min(1, s.elapsed / s.durationSec);
    const eased = easeWheelSpin(progress);
    const nextRotation = s.startRotation + s.totalDelta * eased;

    this.angularVelocity =
      dtSeconds > 0 ? (nextRotation - s.prevRotation) / dtSeconds : 0;
    const normalizedSpeed = Math.min(1, Math.abs(this.angularVelocity) / 22);

    this.onRotate?.(nextRotation);
    s.prevRotation = nextRotation;

    const pegBucket = computePegBucket(nextRotation, this.sectorCount);
    if (pegBucket !== this.lastPegBucket) {
      this.lastPegBucket = pegBucket;
      this.onPegCross?.(normalizedSpeed);
    }

    const currentIdx = getSectorIndexAtRotation(nextRotation, this.sectorCount);
    if (currentIdx !== this.lastPointerIndex) {
      this.lastPointerIndex = currentIdx;
      this.onSectorChange?.(currentIdx);
    }

    if (progress >= 1) {
      const settled = normalizeAngle(nextRotation);
      this.onRotate?.(settled);
      this.lastPegBucket = computePegBucket(settled, this.sectorCount);
      const winningIndex = getSectorIndexAtRotation(settled, this.sectorCount);
      this.active = null;
      this.angularVelocity = 0;
      this.onComplete?.(winningIndex);
    }
  }
}
