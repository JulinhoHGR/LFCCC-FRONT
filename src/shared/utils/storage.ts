const STORAGE_PREFIX = 'vitrine_v1_';

export const storage = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  set<T>(key: string, value: T): boolean {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(value));
      return true;
    } catch {
      console.error('[storage] Failed to persist data for key:', key);
      return false;
    }
  },

  remove(key: string): void {
    localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
  },

  clear(): void {
    const keysToRemove = Object.keys(localStorage).filter((k) => k.startsWith(STORAGE_PREFIX));
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  },
};
