export class StatusPill {
  constructor() {
    this.pill = document.getElementById("status-pill");
    this.kicker = document.getElementById("status-kicker");
    this.value = document.getElementById("status-value");
  }

  showSector(label) {
    this.pill.classList.remove("is-winner");
    this.kicker.textContent = "Sector";
    this.value.textContent = label;
  }

  showWinner(label) {
    this.pill.classList.remove("is-winner");
    void this.pill.offsetWidth;
    this.pill.classList.add("is-winner");
    this.kicker.textContent = "Winner";
    this.value.textContent = label;
  }
}
