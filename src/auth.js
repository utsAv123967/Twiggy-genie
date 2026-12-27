// Accounts, password hashing (scrypt) and per-user bearer tokens (stored only as SHA-256 hashes).
import crypto from 'node:crypto';
import { state, save, CITY_CENTERS, CITIES } from './store.js';
import { normalizeAllergens, normalizeDiet } from './kernel.js';

export class ToolError extends Error {
  constructor(code, message, extra = {}) { super(message); this.code = code; this.extra = extra; }
}

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${crypto.scryptSync(pw, salt, 64).toString('hex')}`;
}
function verifyPassword(pw, stored) {
  const [salt, h] = String(stored).split(':');
  const got = crypto.scryptSync(pw, salt, 64);
  const want = Buffer.from(h, 'hex');
  return want.length === got.length && crypto.timingSafeEqual(got, want);
}

export function buildProfile(input = {}, base = {}) {
  const city = input.city ?? base.city ?? 'Bengaluru';
  const cityMatch = CITIES.find((c) => c.toLowerCase() === String(city).toLowerCase());
  if (!cityMatch) throw new ToolError('BAD_CITY', `We deliver only in: ${CITIES.join(', ')}.`);
  const diet = input.diet !== undefined ? normalizeDiet(input.diet) : base.diet ?? 'veg';
  if (!diet) throw new ToolError('BAD_DIET', 'diet must be one of veg, jain, eggetarian, nonveg.');
  const allergens = input.allergens !== undefined ? normalizeAllergens(input.allergens) : base.allergens ?? [];
  const budget = input.budget !== undefined ? Number(input.budget) : base.budget ?? 500;
  if (!(budget > 0 && budget < 100000)) throw new ToolError('BAD_BUDGET', 'budget must be a positive number of rupees.');
  const cityChanged = base.city && base.city !== cityMatch;
  const lat = input.lat ?? (cityChanged ? undefined : base.lat) ?? CITY_CENTERS[cityMatch].lat;
  const lng = input.lng ?? (cityChanged ? undefined : base.lng) ?? CITY_CENTERS[cityMatch].lng;
  return {
    name: input.name ?? base.name ?? 'Twiggy user',
    city: cityMatch,
    address: String(input.address ?? (cityChanged ? '' : base.address) ?? '') || `${cityMatch} city centre`,
    lat: Number(lat), lng: Number(lng),
    diet, allergens, budget,
  };
}

export function createUser({ email, password, profile, isEval = false }) {
  if (email) {
    email = String(email).toLowerCase().trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new ToolError('BAD_EMAIL', 'Invalid email.');
    if (Object.values(state.users).some((u) => u.email === email)) throw new ToolError('EMAIL_TAKEN', 'An account with this email exists.');
    if (!password || String(password).length < 6) throw new ToolError('WEAK_PASSWORD', 'Password must be at least 6 characters.');
  }
  const id = 'u_' + crypto.randomBytes(8).toString('hex');
  state.users[id] = {
    id, email: email || null, password_hash: password ? hashPassword(String(password)) : null,
    profile: buildProfile(profile), created_at: new Date().toISOString(), is_eval: isEval,
    session: { allergens: [], diet: null, expires_at: 0 },
  };
  save();
  return state.users[id];
}

export function issueToken(userId, label = 'web') {
  const token = 'twg_' + crypto.randomBytes(24).toString('base64url');
  state.tokens[sha(token)] = { user_id: userId, label, created_at: new Date().toISOString() };
  save();
  return token;
}

export function login(email, password) {
  const u = Object.values(state.users).find((x) => x.email === String(email || '').toLowerCase().trim());
  if (!u || !u.password_hash || !verifyPassword(String(password || ''), u.password_hash)) throw new ToolError('BAD_LOGIN', 'Wrong email or password.');
  return u;
}

export function userFromToken(token) {
  if (!token) return null;
  const rec = state.tokens[sha(token)];
  return rec ? state.users[rec.user_id] || null : null;
}

export function bearer(req) {
  const h = req.headers.authorization || '';
  const m = /^Bearer\s+(.+)$/i.exec(h);
  return m ? m[1].trim() : null;
}

export function requireUser(req, res, next) {
  const u = userFromToken(bearer(req));
  if (!u) return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Missing or invalid bearer token.' });
  req.user = u;
  next();
}

export function publicProfile(u) {
  return { user_id: u.id, email: u.email, ...u.profile };
}
