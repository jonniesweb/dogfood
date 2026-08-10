const storage = {
  async getItem(key) {
    return window.localStorage?.getItem(key) ?? null;
  },
  async setItem(key, value) {
    window.localStorage?.setItem(key, value);
  },
};

export default storage;
