// Closure: შიდა ფუნქცია იმახსოვრებს key ცვლადს
export const createStorage = (key) => ({
  load() {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return Array.isArray(v) ? v : [];
    } catch {
      return [];
    }
  },
  save(data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }
});

export const savedStorage = createStorage('aragvi.saved');
export const ordersStorage = createStorage('aragvi.orders');
