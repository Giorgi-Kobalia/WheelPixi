import * as PIXI from "pixi.js";
import { ConfettiSystem } from "./effects/ConfettiSystem.js";
import { SpinController } from "./SpinController.js";
import { WheelView } from "./wheel/WheelView.js";

export class WheelStage {
  constructor({ mountEl, onHubClick, onPegTick, onPointerSectorChange, onSpinComplete }) {
    this.mountEl = mountEl;
    this.onSpinComplete = onSpinComplete;
    this.wheelScale = 1;
    this.winUnlockTimeout = null;
    this.resizeRaf = 0;

    this.app = new PIXI.Application({
      antialias: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      autoDensity: true,
      backgroundAlpha: 0,
      powerPreference: "high-performance",
    });

    this.app.view.setAttribute("aria-hidden", "true");
    this.mountEl.appendChild(this.app.view);

    this.wheel = new WheelView({ onHubClick });
    this.confetti = new ConfettiSystem();
    this.spin = new SpinController({
      onRotate: (angle) => {
        this.wheel.rotation = angle;
      },
      onPegCross: (speed) => {
        if (speed > 0.45) {
          this.wheel.kickPointer(speed);
        }
        onPegTick?.(speed);
      },
      onSectorChange: (index) => onPointerSectorChange?.(index),
      onComplete: (winningIndex) => this.handleSpinComplete(winningIndex),
    });

    this.app.stage.addChild(this.wheel.root, this.confetti.container);

    this.scheduleResize = this.scheduleResize.bind(this);
    this.onTick = this.onTick.bind(this);

    this.resizeObserver = new ResizeObserver(this.scheduleResize);
    this.resizeObserver.observe(this.mountEl);
    window.addEventListener("resize", this.scheduleResize);
    window.addEventListener("orientationchange", this.scheduleResize);
    window.visualViewport?.addEventListener("resize", this.scheduleResize);

    this.resizeNow();
    this.app.ticker.add(this.onTick);
  }

  scheduleResize() {
    if (this.resizeRaf) return;
    this.resizeRaf = window.requestAnimationFrame(() => {
      this.resizeRaf = 0;
      this.resizeNow();
    });
  }

  resizeNow() {
    const rect = this.mountEl.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));

    this.app.renderer.resize(width, height);

    const horizontalSpan = (this.wheel.outerRadius + 20) * 2;
    const verticalSpan = (this.wheel.outerRadius + 30) * 2;
    const fitScale = Math.min(width / horizontalSpan, height / verticalSpan);
    this.wheelScale = Math.min(1.45, Math.max(0.22, fitScale));

    this.wheel.root.scale.set(this.wheelScale);
    this.wheel.root.position.set(width / 2, height / 2 + 8 * this.wheelScale);
  }

  setSectors(sectors, animatePop = false) {
    this.clearUnlockTimer();
    this.wheel.clearWinHighlight();
    this.wheel.setSectors(sectors, animatePop);
    this.spin.reset(sectors.length);
  }

  spinToIndex(targetIndex, mode = "random") {
    if (this.spin.isSpinning) return false;
    this.clearUnlockTimer();
    this.wheel.clearWinHighlight();
    this.wheel.setInteractive(false);

    return this.spin.start({
      currentRotation: this.wheel.rotation,
      targetIndex,
      mode,
    });
  }

  handleSpinComplete(winningIndex) {
    this.wheel.startWinHighlight(winningIndex);
    this.confetti.burst(this.wheel.root.x, this.wheel.root.y, this.wheelScale);

    this.winUnlockTimeout = window.setTimeout(() => {
      this.wheel.setInteractive(true);
    }, 600);

    this.onSpinComplete?.(winningIndex);
  }

  onTick(deltaFrames) {
    const dtSeconds = Math.min(deltaFrames / 60, 0.05);
    this.spin.update(dtSeconds);
    this.wheel.update(dtSeconds, this.spin.angularVelocity);
    this.confetti.update(dtSeconds);
  }

  clearUnlockTimer() {
    if (this.winUnlockTimeout) {
      window.clearTimeout(this.winUnlockTimeout);
      this.winUnlockTimeout = null;
    }
  }

  destroy() {
    this.clearUnlockTimer();
    if (this.resizeRaf) {
      window.cancelAnimationFrame(this.resizeRaf);
      this.resizeRaf = 0;
    }
    this.resizeObserver.disconnect();
    window.removeEventListener("resize", this.scheduleResize);
    window.removeEventListener("orientationchange", this.scheduleResize);
    window.visualViewport?.removeEventListener("resize", this.scheduleResize);
    this.app.ticker.remove(this.onTick);
    this.wheel.destroy();
    this.confetti.destroy();
    this.app.destroy(true, { children: true, texture: true, baseTexture: true });
  }
}
