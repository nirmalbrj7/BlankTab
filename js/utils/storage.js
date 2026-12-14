export const AppStorage = {
    get: async (key) => {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
            return new Promise((resolve, reject) => {
                chrome.storage.sync.get([key], (result) => {
                    const error = chrome.runtime.lastError;
                    if (error) reject(new Error(error.message));
                    else resolve(result[key]);
                });
            });
        }
        const val = localStorage.getItem(key);
        return val ? JSON.parse(val) : null;
    },
    set: async (key, value) => {
        if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
            return new Promise((resolve, reject) => {
                chrome.storage.sync.set({ [key]: value }, () => {
                    const error = chrome.runtime.lastError;
                    if (error) reject(new Error(error.message));
                    else resolve();
                });
            });
        }
        localStorage.setItem(key, JSON.stringify(value));
    }
};
