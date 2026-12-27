// Firebase Realtime Database configuration for GitHub Pages zero-server multiplayer!
// Paste your Firebase Web App config below and push to GitHub main so ALL players connect automatically.
// You can also paste your databaseURL / config directly inside the in-game Remote Multiplayer panel to test immediately!

export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCANx3mZ4H50VRmlvdlRYcpvpKMgKwVXsY',
  authDomain: 'sketchnote-card-duel.firebaseapp.com',
  databaseURL: 'https://sketchnote-card-duel-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'sketchnote-card-duel',
  storageBucket: 'sketchnote-card-duel.firebasestorage.app',
  messagingSenderId: '730073827326',
  appId: '1:730073827326:web:9deb65c94265a6eb7e62af',
};

const STORAGE_KEY = 'sketchnote_firebase_config';

export function parseFirebaseConfigInput(rawText) {
  const txt = String(rawText || '').trim();
  if (!txt) return null;
  // Direct databaseURL string (e.g. https://my-app-default-rtdb.asia-southeast1.firebasedatabase.app)
  if (/^https:\/\/[^\s]+$/i.test(txt)) {
    return { databaseURL: txt.replace(/\/+$/, '') };
  }
  // Try JSON or JS object snippet copied straight from Firebase Console
  try {
    return JSON.parse(txt);
  } catch {
    const out = {};
    const keys = ['apiKey', 'authDomain', 'databaseURL', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
    for (const k of keys) {
      const m = txt.match(new RegExp(`${k}\\s*:\\s*['"\`]([^'"\`]+)['"\`]`));
      if (m) out[k] = m[1].trim();
    }
    return out.databaseURL ? out : null;
  }
}

export function getActiveFirebaseConfig() {
  if (FIREBASE_CONFIG && FIREBASE_CONFIG.databaseURL && FIREBASE_CONFIG.databaseURL.startsWith('https://')) {
    return FIREBASE_CONFIG;
  }
  if (typeof window !== 'undefined') {
    // Allow invite links (?fb=https://...firebasedatabase.app) to auto-configure guest browsers
    try {
      const params = new URLSearchParams(window.location.search);
      const fbParam = (params.get('fb') || '').trim();
      if (fbParam && fbParam.startsWith('https://')) {
        const parsed = { databaseURL: fbParam.replace(/\/+$/, '') };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        return parsed;
      }
    } catch {}
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.databaseURL && parsed.databaseURL.startsWith('https://')) {
          return parsed;
        }
      }
    } catch {}
  }
  return null;
}

export function isHardcodedFirebase() {
  return Boolean(FIREBASE_CONFIG && FIREBASE_CONFIG.databaseURL && FIREBASE_CONFIG.databaseURL.startsWith('https://'));
}

export function saveLocalFirebaseConfig(cfg) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {}
}

export function clearLocalFirebaseConfig() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

export function isFirebaseConfigured() {
  return Boolean(getActiveFirebaseConfig());
}
