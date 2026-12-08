import * as PIXI from "pixi.js";

export class WheelSectors {
  constructor(radius) {
    this.radius = radius;
    this.container = new PIXI.Container();
    this.mask = new PIXI.Graphics();
    this.mask.beginFill(0xffffff);
    this.mask.drawCircle(0, 0, radius);
    this.mask.endFill();
    this.container.mask = this.mask;

    this.highlights = [];
    this.texts = [];
    this.celebratingIndex = -1;
    this.celebrateTimer = 0;
    this.rebuildBounce = 0;
  }

  setSectors(sectors, animatePop = false) {
    this.celebratingIndex = -1;
    this.highlights = [];
    this.texts = [];

    const removed = this.container.removeChildren();
    for (const child of removed) {
      child.destroy({ children: true });
    }

    const count = sectors.length;
    const sectorAngle = (Math.PI * 2) / count;
    const fontSize = count <= 8 ? 30 : count <= 12 ? 24 : 19;

    const wedgesLayer = new PIXI.Container();
    const highlightsLayer = new PIXI.Container();
    const dividersLayer = new PIXI.Graphics();
    const labelsLayer = new PIXI.Container();
    const pegsLayer = new PIXI.Graphics();

    sectors.forEach((sector, index) => {
      const midAngle = index * sectorAngle - Math.PI / 2;
      const startAngle = midAngle - sectorAngle / 2;
      const endAngle = midAngle + sectorAngle / 2;

      const wedge = new PIXI.Graphics();
      wedge.beginFill(sector.color.fill);
      wedge.moveTo(0, 0);
      wedge.arc(0, 0, this.radius, startAngle, endAngle);
      wedge.lineTo(0, 0);
      wedge.closePath();
      wedge.endFill();
      wedgesLayer.addChild(wedge);

      const highlight = new PIXI.Graphics();
      highlight.beginFill(0xffb300, 0.95);
      highlight.moveTo(0, 0);
      highlight.arc(0, 0, this.radius, startAngle, endAngle);
      highlight.lineTo(0, 0);
      highlight.closePath();
      highlight.endFill();
      highlight.alpha = 0;
      highlightsLayer.addChild(highlight);
      this.highlights.push(highlight);

      dividersLayer.lineStyle(2, 0xffffff, 0.25);
      dividersLayer.moveTo(0, 0);
      dividersLayer.lineTo(
        Math.cos(startAngle) * this.radius,
        Math.sin(startAngle) * this.radius
      );

      const text = new PIXI.Text(sector.label, {
        fontFamily: "Outfit, system-ui, -apple-system, sans-serif",
        fontSize,
        fontWeight: "700",
        fill: "#ffffff",
      });
      const textRadius = this.radius * 0.67;
      text.anchor.set(0.5);
      text.position.set(
        Math.cos(midAngle) * textRadius,
        Math.sin(midAngle) * textRadius
      );
      text.rotation = midAngle + Math.PI / 2;
      labelsLayer.addChild(text);
      this.texts.push(text);

      const pegRadius = this.radius - 7;
      pegsLayer.beginFill(0xfde68a, 0.9);
      pegsLayer.drawCircle(
        Math.cos(startAngle) * pegRadius,
        Math.sin(startAngle) * pegRadius,
        3.2
      );
      pegsLayer.endFill();
    });

    this.container.addChild(
      wedgesLayer,
      highlightsLayer,
      dividersLayer,
      labelsLayer,
      pegsLayer
    );

    if (animatePop) {
      this.rebuildBounce = 1;
    }
  }

  startWinHighlight(index) {
    this.celebratingIndex = index;
    this.celebrateTimer = 0;
  }

  clearWinHighlight() {
    this.celebratingIndex = -1;
    for (let i = 0; i < this.highlights.length; i++) {
      this.highlights[i].alpha = 0;
      if (this.texts[i]) {
        this.texts[i].style.fill = "#ffffff";
      }
    }
  }

  update(dtSeconds) {
    if (this.rebuildBounce > 0) {
      this.rebuildBounce = Math.max(0, this.rebuildBounce - dtSeconds * 4.8);
      const s = 1 + Math.sin(this.rebuildBounce * Math.PI) * 0.035;
      this.container.scale.set(s);
    } else if (this.container.scale.x !== 1) {
      this.container.scale.set(1);
    }

    if (this.celebratingIndex >= 0 && this.highlights[this.celebratingIndex]) {
      this.celebrateTimer += dtSeconds;
      const pulse = 0.5 + 0.5 * Math.sin(this.celebrateTimer * 8);
      this.highlights[this.celebratingIndex].alpha = 0.45 + pulse * 0.55;
      const winText = this.texts[this.celebratingIndex];
      if (winText) {
        winText.style.fill = pulse > 0.3 ? "#101e44" : "#ffffff";
      }
    }
  }

  destroy() {
    this.container.destroy({ children: true });
    this.mask.destroy();
  }
}
