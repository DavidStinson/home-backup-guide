// The installer checklist's tick boxes: ticks are restored at load and saved on every change, so she
// can work through the list over several visits.
import { parseTicked, serializeTicked } from './ticked.js';

export const CHECKLIST_KEY = 'home-backup-guide/installer-checklist';

/**
 * The browser's saved storage, or null where it is turned off (some private modes throw on access).
 * @returns {Storage | null}
 */
export function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** @param {Storage | null} storage */
function read(storage) {
  try {
    return storage?.getItem(CHECKLIST_KEY) ?? null;
  } catch {
    return null;
  }
}

/** @param {Storage | null} storage @param {string} value */
function write(storage, value) {
  try {
    storage?.setItem(CHECKLIST_KEY, value);
  } catch {
    // Storage full or turned off: the boxes still tick for this visit, they just aren't kept.
  }
}

/**
 * @param {HTMLElement} list
 * @param {Storage | null} storage
 */
export function mountChecklist(list, storage) {
  const boxes = [...list.querySelectorAll('input[type="checkbox"]')].filter(b => b instanceof HTMLInputElement);
  const known = boxes.map(b => b.value);
  const saved = parseTicked(read(storage), known);
  for (const b of boxes) b.checked = saved.has(b.value);
  list.addEventListener('change', () => write(storage, serializeTicked(boxes.filter(b => b.checked).map(b => b.value), known)));
}
