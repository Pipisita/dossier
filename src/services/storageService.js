export const storageService = {
  get(key, defaultValue) {
    try {
      const item = window.localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.warn('Error guardando en localStorage:', err);
    }
  },

  scopedKey(userId, key) {
    const scope = userId || 'guest';
    return `${key}__${scope}`;
  },

  getForUser(userId, key, defaultValue) {
    return this.get(this.scopedKey(userId, key), defaultValue);
  },

  setForUser(userId, key, value) {
    this.set(this.scopedKey(userId, key), value);
  },
};