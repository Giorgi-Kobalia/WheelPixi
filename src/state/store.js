import { CONFIG } from "../config/constants.js";
import { getSectorColors } from "../utils/colors.js";
import { clamp } from "../utils/math.js";
import { loadPersistedState, savePersistedState } from "./storage.js";

function buildSectors(count) {
  const colors = getSectorColors(count);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    label: `${i + 1}`,
    color: colors[i],
  }));
}

export class WheelStore {
  constructor() {
    this.listeners = new Set();

    const saved = loadPersistedState();
    const initialCount = clamp(
      saved?.sectorCount ?? CONFIG.defaultSectors,
      CONFIG.minSectors,
      CONFIG.maxSectors
    );

    this.state = {
      sectorCount: initialCount,
      sectors: buildSectors(initialCount),
      isSpinning: false,
      activePointerIndex: 0,
      lastWinner: null,
      soundEnabled: saved?.soundEnabled ?? true,
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(changeType = "all") {
    for (const fn of this.listeners) {
      fn(this.state, changeType);
    }
  }

  persist() {
    savePersistedState({
      sectorCount: this.state.sectorCount,
      soundEnabled: this.state.soundEnabled,
    });
  }

  setSectorCount(newCount) {
    if (this.state.isSpinning) return;
    const count = clamp(Math.round(newCount), CONFIG.minSectors, CONFIG.maxSectors);
    if (count === this.state.sectorCount) return;

    this.state = {
      ...this.state,
      sectorCount: count,
      sectors: buildSectors(count),
      lastWinner: null,
      activePointerIndex: 0,
    };
    this.persist();
    this.emit("sectors");
  }

  setSpinning(isSpinning) {
    this.state = { ...this.state, isSpinning };
    this.emit("spinState");
  }

  setActivePointerIndex(index) {
    if (index === this.state.activePointerIndex) return;
    this.state = { ...this.state, activePointerIndex: index };
    this.emit("pointer");
  }

  recordWin(sectorIndex) {
    const sector = this.state.sectors[sectorIndex];
    if (!sector) return;

    this.state = {
      ...this.state,
      lastWinner: {
        sectorIndex,
        label: sector.label,
        colorCss: sector.color.css,
      },
    };
    this.emit("win");
  }

  toggleSound() {
    this.state = {
      ...this.state,
      soundEnabled: !this.state.soundEnabled,
    };
    this.persist();
    this.emit("sound");
  }
}
