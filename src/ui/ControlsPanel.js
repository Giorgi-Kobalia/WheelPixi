import { CONFIG } from "../config/constants.js";

export class ControlsPanel {
  constructor({ onRandomSpin, onDecrease, onIncrease, onToggleSound }) {
    this.btnSpin = document.getElementById("btn-spin-random");
    this.btnDec = document.getElementById("btn-count-dec");
    this.btnInc = document.getElementById("btn-count-inc");
    this.countValue = document.getElementById("count-value");
    this.btnSound = document.getElementById("btn-sound");

    this.btnSpin.addEventListener("click", () => onRandomSpin?.());
    this.btnDec.addEventListener("click", () => onDecrease?.());
    this.btnInc.addEventListener("click", () => onIncrease?.());
    this.btnSound.addEventListener("click", () => onToggleSound?.());

    window.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        onRandomSpin?.();
      } else if (e.key.toLowerCase() === "m" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        onToggleSound?.();
      }
    });
  }

  setCount(count) {
    this.countValue.textContent = String(count);
  }

  setSoundEnabled(enabled) {
    this.btnSound.setAttribute("aria-pressed", String(enabled));
  }

  setSpinning(locked, sectorCount) {
    this.btnSpin.disabled = locked;
    this.btnSpin.classList.toggle("is-spinning", locked);
    this.btnSpin.querySelector(".spin-cta-text").textContent = locked
      ? "Spinning..."
      : "Random";

    this.btnDec.disabled = locked || sectorCount <= CONFIG.minSectors;
    this.btnInc.disabled = locked || sectorCount >= CONFIG.maxSectors;
  }
}
