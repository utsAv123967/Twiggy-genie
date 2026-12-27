// Data layer: catalogue (read-only, seeded from the dataset) + user state (users, tokens, carts, orders).
// User state is kept in memory and persisted to a JSON file (STATE_FILE) so restarts keep accounts.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sanitizeText } from './kernel.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const STATE_FILE = process.env.STATE_FILE || path.join(DATA_DIR, 'state.json');

const rawRestaurants = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'restaurants.json'), 'utf8'));
const rawDishes = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'dishes.json'), 'utf8'));

export const restaurants = new Map();
export const dishes = new Map();
export const dishesByRestaurant = new Map();
export const injectionReport = [];

for (const r of rawRestaurants) {
  const s = sanitizeText(r.description);
  if (s.flagged) injectionReport.push({ id: r.id, removed: s.removed });
  restaurants.set(r.id, { ...r, description_clean: s.clean, injection_flagged: s.flagged });
  dishesByRestaurant.set(r.id, []);
}
for (const d of rawDishes) {
  dishes.set(d.id, d);
  dishesByRestaurant.get(d.restaurant_id)?.push(d);
}

// Default delivery point per city = centroid of its restaurants (used when a user has no coordinates).
export const CITY_CENTERS = {};
for (const r of restaurants.values()) {
  const c = (CITY_CENTERS[r.city] ||= { lat: 0, lng: 0, n: 0 });
  c.lat += r.lat; c.lng += r.lng; c.n += 1;
}
for (const c of Object.values(CITY_CENTERS)) { c.lat = +(c.lat / c.n).toFixed(5); c.lng = +(c.lng / c.n).toFixed(5); delete c.n; }
export const CITIES = Object.keys(CITY_CENTERS);

// ---- mutable state -----------------------------------------------------
export const state = { users: {}, tokens: {}, carts: {}, orders: {}, confirmations: {}, events: [] };

try {
  if (fs.existsSync(STATE_FILE)) Object.assign(state, JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')));
} catch (e) { console.warn('state load failed, starting fresh:', e.message); }

let saveTimer = null;
export function save() {
  if (process.env.NO_PERSIST) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { fs.writeFileSync(STATE_FILE + '.tmp', JSON.stringify(state)); fs.renameSync(STATE_FILE + '.tmp', STATE_FILE); }
    catch (e) { console.warn('state save failed:', e.message); }
  }, 300);
}

export function logEvent(userId, type, detail) {
  state.events.push({ at: new Date().toISOString(), user_id: userId, type, detail });
  if (state.events.length > 5000) state.events.splice(0, state.events.length - 5000);
  save();
}
