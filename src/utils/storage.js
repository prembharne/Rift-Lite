/**
 * storage.js — localStorage-backed history manager.
 * Stores entries under "rift_history" key. Max 20 entries, FIFO eviction.
 */

const STORAGE_KEY = "rift_history";
const MAX_ENTRIES = 20;

class StorageManager {
  /** @returns {Array<{tab, input, output, timestamp: string}>} */
  static #read() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  /** @param {Array} entries */
  static #write(entries) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }

  /**
   * Save an entry. FIFO: if length exceeds MAX_ENTRIES, oldest is dropped.
   * @param {string} tab
   * @param {string} input
   * @param {string} output
   */
  static saveEntry(tab, input, output) {
    const entries = this.#read();
    entries.push({
      tab,
      input,
      output,
      timestamp: new Date().toISOString(),
    });
    // FIFO: keep only the latest MAX_ENTRIES
    if (entries.length > MAX_ENTRIES) {
      entries.splice(0, entries.length - MAX_ENTRIES);
    }
    this.#write(entries);
  }

  /** @returns {Array<{tab, input, output, timestamp: string}>} */
  static getHistory() {
    return this.#read();
  }

  static clearHistory() {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export const saveEntry = (tab, input, output) => StorageManager.saveEntry(tab, input, output);
export const getHistory = () => StorageManager.getHistory();
export const clearHistory = () => StorageManager.clearHistory();
export default StorageManager;