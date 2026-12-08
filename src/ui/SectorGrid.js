export class SectorGrid {
  constructor(onSelect) {
    this.grid = document.getElementById("sector-grid");
    this.onSelect = onSelect;
  }

  render(sectors, disabled) {
    this.grid.innerHTML = "";
    sectors.forEach((sector, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sector-btn";
      btn.dataset.index = String(index);
      btn.disabled = disabled;
      btn.textContent = `Sector ${sector.label}`;
      btn.addEventListener("click", () => this.onSelect?.(index));
      this.grid.appendChild(btn);
    });
  }

  setDisabled(disabled) {
    this.grid.querySelectorAll(".sector-btn").forEach((btn) => {
      btn.disabled = disabled;
    });
  }

  highlightWinner(winIndex) {
    this.grid.querySelectorAll(".sector-btn").forEach((btn) => {
      const isWin = Number(btn.dataset.index) === winIndex;
      btn.classList.toggle("is-winner", isWin);
      if (isWin && window.innerWidth <= 820) {
        btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      }
    });
  }
}
