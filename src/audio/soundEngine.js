import { AudioContextProvider } from "./audioContext.js";
import {
  playClickTone,
  playSpinStartTone,
  playTickTone,
  playWinChord,
} from "./tones.js";

export class SoundEngine {
  constructor(enabled = true) {
    this.enabled = enabled;
    this.provider = new AudioContextProvider();
    this.lastTickTime = 0;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  getActiveContext() {
    if (!this.enabled) return null;
    return this.provider.getContext();
  }

  playTick(normalizedSpeed = 0.5) {
    const ctx = this.getActiveContext();
    if (!ctx) return;
    if (ctx.currentTime - this.lastTickTime < 0.024) return;
    this.lastTickTime = ctx.currentTime;
    playTickTone(ctx, normalizedSpeed);
  }

  playUiClick() {
    const ctx = this.getActiveContext();
    if (ctx) playClickTone(ctx);
  }

  playSpinStart() {
    const ctx = this.getActiveContext();
    if (ctx) playSpinStartTone(ctx);
  }

  playWinFanfare() {
    const ctx = this.getActiveContext();
    if (ctx) playWinChord(ctx);
  }
}
