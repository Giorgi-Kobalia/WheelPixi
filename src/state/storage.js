import { CONFIG } from "../config/constants.js";

export function loadPersistedState() {
  try {
    const raw = localStorage.getItem(CONFIG.storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function savePersistedState(payload) {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(payload));
  } catch {}
}
