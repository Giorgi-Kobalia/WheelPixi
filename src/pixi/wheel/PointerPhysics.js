import * as PIXI from "pixi.js";

export class PointerPhysics {
  constructor(wheelRadius) {
    this.container = new PIXI.Container();
    this.container.position.set(0, -(wheelRadius + 15));

    this.angle = 0;
    this.angularVelocity = 0;
    this.stiffness = 620;
    this.damping = 24;
    this.wasInContact = false;

    this.pivotGroup = new PIXI.Container();
    this.container.addChild(this.pivotGroup);

    this.buildGraphic();
  }

  buildGraphic() {
    const shadow = new PIXI.Graphics();
    shadow.beginFill(0x000000, 0.34);
    shadow.moveTo(-12, 2);
    shadow.lineTo(12, 2);
    shadow.lineTo(0, 40);
    shadow.closePath();
    shadow.endFill();
    shadow.position.set(2, 3);
    this.pivotGroup.addChild(shadow);

    const body = new PIXI.Graphics();
    body.lineStyle(2, 0xfef3c7, 0.92);
    body.beginFill(0xffb300);
    body.moveTo(-12, 0);
    body.quadraticCurveTo(0, -10, 12, 0);
    body.lineTo(0, 38);
    body.closePath();
    body.endFill();
    this.pivotGroup.addChild(body);

    const ridge = new PIXI.Graphics();
    ridge.beginFill(0xffffff, 0.25);
    ridge.moveTo(-8, 1);
    ridge.lineTo(0, 1);
    ridge.lineTo(0, 33);
    ridge.closePath();
    ridge.endFill();
    this.pivotGroup.addChild(ridge);

    const mount = new PIXI.Graphics();
    mount.lineStyle(2, 0xfef3c7, 0.85);
    mount.beginFill(0x152452);
    mount.drawCircle(0, 0, 6);
    mount.endFill();
    mount.beginFill(0xffb300);
    mount.drawCircle(0, 0, 2.5);
    mount.endFill();
    this.container.addChild(mount);
  }

  getContactBarrier(rotation, sectorCount, angularSpeed) {
    if (sectorCount <= 0) return null;

    const sectorAngle = (Math.PI * 2) / sectorCount;
    const raw = ((rotation % sectorAngle) + sectorAngle) % sectorAngle;
    const d = raw - sectorAngle / 2;

    const enterAngle = Math.min(0.055, sectorAngle * 0.16);
    const releaseAngle = Math.min(0.095, sectorAngle * 0.2);

    if (d < -enterAngle || d > releaseAngle) {
      return null;
    }

    const contactT = (d + enterAngle) / (enterAngle + releaseAngle);
    const speedNorm = Math.min(1, Math.abs(angularSpeed) / 18);
    const maxDeflection = -(0.46 + speedNorm * 0.24);
    return maxDeflection * Math.pow(contactT, 0.82);
  }

  kick(normalizedSpeed = 0.6) {
    const clamped = Math.max(0.18, Math.min(1, normalizedSpeed));
    const target = -(0.42 + clamped * 0.26);
    if (this.angle > target) {
      this.angle = target;
    }
    this.angularVelocity = Math.min(this.angularVelocity, -4.5 * clamped);
  }

  update(dtSeconds, rotation = 0, sectorCount = 0, angularSpeed = 0) {
    const totalDt = Math.min(dtSeconds, 0.05);
    const steps = Math.abs(angularSpeed) > 6 ? 4 : 2;
    const dt = totalDt / steps;
    const startRotation = rotation - angularSpeed * totalDt;

    for (let i = 1; i <= steps; i++) {
      const sampleRot = startRotation + (angularSpeed * totalDt * i) / steps;
      const barrier = this.getContactBarrier(sampleRot, sectorCount, angularSpeed);

      if (barrier !== null) {
        if (this.angle > barrier) {
          const prevAngle = this.angle;
          this.angle = barrier;
          this.angularVelocity = Math.min(
            0,
            Math.max(-14, (this.angle - prevAngle) / Math.max(dt, 0.001))
          );
        } else {
          const accel = -this.stiffness * this.angle - this.damping * this.angularVelocity;
          this.angularVelocity += accel * dt;
          this.angle += this.angularVelocity * dt;
          if (this.angle > barrier) {
            this.angle = barrier;
            this.angularVelocity = 0;
          }
        }
        this.wasInContact = true;
      } else {
        if (this.wasInContact && this.angle < -0.15) {
          this.angularVelocity = Math.max(this.angularVelocity, 1.8);
        }
        this.wasInContact = false;

        const accel = -this.stiffness * this.angle - this.damping * this.angularVelocity;
        this.angularVelocity += accel * dt;
        this.angle += this.angularVelocity * dt;
      }

      if (this.angle < -0.78) {
        this.angle = -0.78;
        this.angularVelocity *= -0.2;
      } else if (this.angle > 0.22) {
        this.angle = 0.22;
        this.angularVelocity *= -0.25;
      }
    }

    if (
      !this.wasInContact &&
      Math.abs(this.angle) < 0.0008 &&
      Math.abs(this.angularVelocity) < 0.005
    ) {
      this.angle = 0;
      this.angularVelocity = 0;
    }

    this.pivotGroup.rotation = this.angle;
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}
