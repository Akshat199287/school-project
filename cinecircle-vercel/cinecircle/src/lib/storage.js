// Browser-only stand-in for the Claude-artifact `window.storage` API,
// backed by localStorage so the demo still persists across reloads once
// deployed as a static site.
//
// This keeps CineCircle demoable out of the box, but it is NOT a real
// backend: data lives only in one visitor's browser, there's no real
// multi-user sync, and nothing here is authenticated. When you're ready to
// support real users, swap this file out for calls to a real API/database
// (Supabase, Firebase, PlanetScale, your own backend, etc.) and keep the
// same get/set/delete/list method shape so the rest of the app doesn't
// need to change.

function fullKey(key, shared) {
  return `cinecircle:${shared ? "shared" : "local"}:${key}`;
}

const storage = {
  async get(key, shared = false) {
    const raw = localStorage.getItem(fullKey(key, shared));
    if (raw === null) {
      throw new Error(`Key not found: ${key}`);
    }
    return { key, value: raw, shared };
  },

  async set(key, value, shared = false) {
    localStorage.setItem(fullKey(key, shared), value);
    return { key, value, shared };
  },

  async delete(key, shared = false) {
    const k = fullKey(key, shared);
    const existed = localStorage.getItem(k) !== null;
    localStorage.removeItem(k);
    return { key, deleted: existed, shared };
  },

  async list(prefix = "", shared = false) {
    const p = fullKey(prefix, shared);
    const stripPrefix = fullKey("", shared);
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(p)) keys.push(k.slice(stripPrefix.length));
    }
    return { keys, prefix, shared };
  },
};

if (typeof window !== "undefined") {
  window.storage = storage;
}

export default storage;
