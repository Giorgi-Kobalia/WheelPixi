import * as PIXI from "pixi.js";

const CONFETTI_COLORS = [0xffb300, 0xfde047, 0x60a5fa, 0xa78bfa, 0xffffff];

export class ConfettiSystem {
  constructor() {
    this.container = new PIXI.Container();
    this.particles = [];
    this.reducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  }

  burst(originX, originY, scale = 1) {
    const count = this.reducedMotion ? 12 : 42;

    for (let i = 0; i < count; i++) {
      const g = new PIXI.Graphics();
      const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      const w = (5 + Math.random() * 5) * scale;
      const h = (3 + Math.random() * 3) * scale;
      g.beginFill(color);
      g.drawRoundedRect(-w / 2, -h / 2, w, h, 1.5);
      g.endFill();

      const angle = Math.random() * Math.PI * 2;
      const speed = (130 + Math.random() * 280) * scale;
      const upwardBias = -(60 + Math.random() * 110) * scale;

      g.position.set(
        originX + (Math.random() - 0.5) * 20 * scale,
        originY + (Math.random() - 0.5) * 20 * scale
      );
      g.rotation = Math.random() * Math.PI * 2;

      this.container.addChild(g);
      this.particles.push({
        gfx: g,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + upwardBias,
        gravity: (320 + Math.random() * 140) * scale,
        drag: 0.982 - Math.random() * 0.01,
        rotSpeed: (Math.random() - 0.5) * 9,
        flutterPhase: Math.random() * Math.PI * 2,
        flutterSpeed: 5 + Math.random() * 7,
        life: 0,
        maxLife: 1.3 + Math.random() * 0.9,
      });
    }
  }

  update(dtSeconds) {
    if (this.particles.length === 0) return;

    const frameScale = dtSeconds * 60;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dtSeconds;

      if (p.life >= p.maxLife) {
        this.container.removeChild(p.gfx);
        p.gfx.destroy();
        this.particles.splice(i, 1);
        continue;
      }

      const damping = Math.pow(p.drag, frameScale);
      p.vx *= damping;
      p.vy = p.vy * damping + p.gravity * dtSeconds;

      p.gfx.x += p.vx * dtSeconds;
      p.gfx.y += p.vy * dtSeconds;
      p.gfx.rotation += p.rotSpeed * dtSeconds;

      p.flutterPhase += p.flutterSpeed * dtSeconds;
      p.gfx.scale.y = 0.35 + 0.65 * Math.abs(Math.cos(p.flutterPhase));

      const remaining = 1 - p.life / p.maxLife;
      p.gfx.alpha = remaining < 0.35 ? remaining / 0.35 : 1;
    }
  }

  clear() {
    for (const p of this.particles) {
      this.container.removeChild(p.gfx);
      p.gfx.destroy();
    }
    this.particles = [];
  }

  destroy() {
    this.clear();
    this.container.destroy({ children: true });
  }
}
