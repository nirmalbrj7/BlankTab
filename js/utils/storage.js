export const AppStorage = {
    get: async (key) => {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
            return new Promise((resolve) => {
                chrome.storage.sync.get([key], (result) => resolve(result[key]));
            });
        }
        const val = localStorage.getItem(key);
        return val ? JSON.parse(val) : null;
    },
    set: async (key, value) => {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
            return new Promise((resolve) => {
                chrome.storage.sync.set({ [key]: value }, () => resolve());
            });
        }
        localStorage.setItem(key, JSON.stringify(value));
    }
};
