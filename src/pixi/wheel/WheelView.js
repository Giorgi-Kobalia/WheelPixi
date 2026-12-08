import * as PIXI from "pixi.js";
import { WHEEL_METRICS } from "../../config/constants.js";
import { CenterHub } from "./CenterHub.js";
import { PointerPhysics } from "./PointerPhysics.js";
import { WheelRim } from "./WheelRim.js";
import { WheelSectors } from "./WheelSectors.js";

export class WheelView {
  constructor({ onHubClick }) {
    const { radius, rimThickness, hubRadius } = WHEEL_METRICS;
    this.radius = radius;
    this.outerRadius = radius + rimThickness;
    this.sectorCount = 0;
    this.root = new PIXI.Container();

    this.rim = new WheelRim(radius, rimThickness);
    this.sectors = new WheelSectors(radius);
    this.hub = new CenterHub(hubRadius, onHubClick);
    this.pointer = new PointerPhysics(radius);

    this.root.addChild(
      this.rim.backdrop,
      this.sectors.container,
      this.sectors.mask,
      this.rim.overlay,
      this.hub.container,
      this.pointer.container
    );
  }

  setSectors(sectors, animatePop = false) {
    this.sectorCount = sectors.length;
    this.sectors.setSectors(sectors, animatePop);
  }

  setInteractive(enabled) {
    this.hub.setInteractive(enabled);
  }

  startWinHighlight(index) {
    this.sectors.startWinHighlight(index);
  }

  clearWinHighlight() {
    this.sectors.clearWinHighlight();
  }

  kickPointer(normalizedSpeed) {
    this.pointer.kick(normalizedSpeed);
  }

  get rotation() {
    return this.sectors.container.rotation;
  }

  set rotation(val) {
    this.sectors.container.rotation = val;
  }

  update(dtSeconds, angularSpeed = 0) {
    this.pointer.update(dtSeconds, this.rotation, this.sectorCount, angularSpeed);
    this.sectors.update(dtSeconds);
    this.hub.update(dtSeconds);
  }

  destroy() {
    this.rim.destroy();
    this.sectors.destroy();
    this.hub.destroy();
    this.pointer.destroy();
    this.root.destroy({ children: true });
  }
}
