export const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const num = n => String(n).replace('-', '−'); // a proper minus sign
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const readJSON = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
export const writeJSON = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; } };
