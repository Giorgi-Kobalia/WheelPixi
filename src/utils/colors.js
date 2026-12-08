import { SECTOR_PALETTE } from "../config/constants.js";

export function getSectorColors(count) {
  const result = [];
  for (let i = 0; i < count; i++) {
    let idx = i % 2;
    if (i === count - 1 && idx === 0) {
      idx = 2;
    }
    result.push(SECTOR_PALETTE[idx]);
  }
  return result;
}
