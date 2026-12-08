import * as PIXI from "pixi.js";

export class WheelRim {
  constructor(radius, rimThickness) {
    this.outerRadius = radius + rimThickness;
    this.backdrop = new PIXI.Container();
    this.overlay = new PIXI.Graphics();

    this.buildBackdrop();
    this.buildRim(radius, rimThickness);
  }

  buildBackdrop() {
    const glow = new PIXI.Graphics();
    glow.beginFill(0x6366f1, 0.12);
    glow.drawCircle(0, 0, this.outerRadius + 24);
    glow.endFill();

    const shadow = new PIXI.Graphics();
    shadow.beginFill(0x05020d, 0.45);
    shadow.drawCircle(0, 12, this.outerRadius + 2);
    shadow.endFill();

    this.backdrop.addChild(glow, shadow);
  }

  buildRim(radius, rimThickness) {
    this.overlay.lineStyle(rimThickness, 0x101a3a, 1);
    this.overlay.drawCircle(0, 0, radius + rimThickness / 2);

    this.overlay.lineStyle(2.5, 0xffb300, 0.9);
    this.overlay.drawCircle(0, 0, this.outerRadius);

    this.overlay.lineStyle(2, 0xffffff, 0.22);
    this.overlay.drawCircle(0, 0, radius + 0.5);
  }

  destroy() {
    this.backdrop.destroy({ children: true });
    this.overlay.destroy();
  }
}
