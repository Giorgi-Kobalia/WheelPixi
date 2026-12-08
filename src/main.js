import { SoundEngine } from "./audio/soundEngine.js";
import { WheelStage } from "./pixi/WheelStage.js";
import { WheelStore } from "./state/store.js";
import { UIController } from "./ui/UIController.js";

async function bootstrap() {
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, 450)),
    ]);
  }

  const store = new WheelStore();
  const sound = new SoundEngine(store.state.soundEnabled);
  const mountEl = document.getElementById("wheel-stage");

  let stage;

  function triggerSpin(targetIndex, mode) {
    if (store.state.isSpinning) return;
    sound.playSpinStart();
    store.setSpinning(true);
    const started = stage.spinToIndex(targetIndex, mode);
    if (!started) {
      store.setSpinning(false);
    }
  }

  function triggerRandomSpin() {
    if (store.state.isSpinning) return;
    const count = store.state.sectors.length;
    const randomIndex = Math.floor(Math.random() * count);
    triggerSpin(randomIndex, "random");
  }

  stage = new WheelStage({
    mountEl,
    onHubClick: () => triggerRandomSpin(),
    onPegTick: (speed) => sound.playTick(speed),
    onPointerSectorChange: (index) => store.setActivePointerIndex(index),
    onSpinComplete: (winningIndex) => {
      sound.playWinFanfare();
      store.recordWin(winningIndex);
      window.setTimeout(() => {
        store.setSpinning(false);
      }, 600);
    },
  });

  const ui = new UIController({
    store,
    onRandomSpin: () => triggerRandomSpin(),
    onTargetSpin: (index) => triggerSpin(index, "targeted"),
    onUiClick: () => sound.playUiClick(),
  });

  stage.setSectors(store.state.sectors, false);

  store.subscribe((state, changeType) => {
    if (changeType === "sound") {
      sound.setEnabled(state.soundEnabled);
    }
    if (changeType === "sectors") {
      stage.setSectors(state.sectors, true);
    }
    ui.handleStateChange(state, changeType);
  });
}

bootstrap();
