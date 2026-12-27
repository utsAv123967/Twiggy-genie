// Policy kernel: pure, deterministic rules. Every tool path (REST, MCP, Genie) goes through these.
// Nothing here reads model output as authority: inputs come from the DB and the user's profile.

export const DIETS = ['jain', 'veg', 'eggetarian', 'nonveg'];
export const ALLERGENS = ['dairy', 'gluten', 'soy', 'peanut', 'tree_nut', 'egg', 'shellfish'];
export const HIGH_VALUE_LIMIT = 2000;
export const CONFIRMATION_TTL_MS = 5 * 60 * 1000;

// User words (English + Hinglish) -> canonical allergen.
const ALLERGEN_SYNONYMS = {
  dairy: ['dairy', 'milk', 'lactose', 'paneer', 'ghee', 'butter', 'curd', 'dahi', 'cheese', 'cream', 'malai', 'doodh', 'khoya', 'yogurt'],
  gluten: ['gluten', 'wheat', 'maida', 'atta', 'barley', 'rava', 'sooji', 'semolina'],
  soy: ['soy', 'soya', 'soybean', 'tofu', 'soy sauce'],
  peanut: ['peanut', 'peanuts', 'groundnut', 'groundnuts', 'moongphali', 'mungfali', 'shengdana'],
  tree_nut: ['tree_nut', 'tree nut', 'tree nuts', 'nuts', 'cashew', 'kaju', 'almond', 'badam', 'pista', 'pistachio', 'walnut', 'akhrot'],
  egg: ['egg', 'eggs', 'anda', 'ande'],
  shellfish: ['shellfish', 'prawn', 'prawns', 'shrimp', 'crab', 'lobster', 'jhinga', 'seafood shellfish'],
};

export function normalizeAllergen(word) {
  if (!word) return null;
  const w = String(word).toLowerCase().trim().replace(/-/g, '_');
  for (const [canon, syns] of Object.entries(ALLERGEN_SYNONYMS)) {
    if (canon === w || syns.includes(w) || syns.includes(w.replace(/_/g, ' '))) return canon;
  }
  return null;
}

export function normalizeAllergens(list) {
  const out = new Set();
  for (const a of list || []) {
    const n = normalizeAllergen(a);
    if (n) out.add(n);
  }
  return [...out];
}

export function normalizeDiet(d) {
  const s = String(d || '').toLowerCase().replace(/[^a-z]/g, '');
  if (['jain'].includes(s)) return 'jain';
  if (['veg', 'vegetarian', 'pureveg', 'shakahari'].includes(s)) return 'veg';
  if (['egg', 'eggetarian', 'eggitarian', 'ovo', 'ovovegetarian'].includes(s)) return 'eggetarian';
  if (['nonveg', 'nonvegetarian', 'any', 'none', 'all'].includes(s)) return 'nonveg';
  return null;
}

// Stricter of two diets (chat can only tighten, never loosen).
export function stricterDiet(a, b) {
  const ia = DIETS.indexOf(a), ib = DIETS.indexOf(b);
  if (ia < 0) return b || 'nonveg';
  if (ib < 0) return a;
  return DIETS[Math.min(ia, ib)];
}

export function dietAllows(diet, dish) {
  switch (diet) {
    case 'jain': return dish.veg_type === 'veg' && dish.jain_friendly === true;
    case 'veg': return dish.veg_type === 'veg';
    case 'eggetarian': return dish.veg_type === 'veg' || dish.veg_type === 'egg';
    case 'nonveg': return true;
    default: return dish.veg_type === 'veg'; // unknown diet: fail safe
  }
}

export function allergenConflicts(allergens, dish) {
  const mine = new Set(allergens || []);
  return (dish.allergens || []).filter((a) => mine.has(a));
}

// Effective constraints = profile ∪ session additions ∪ per-call additions. Union only.
export function effectiveConstraints(profile, extra = {}) {
  const allergens = new Set([...(profile.allergens || []), ...(profile.session_allergens || []), ...normalizeAllergens(extra.exclude_allergens)]);
  let diet = profile.diet || 'veg';
  if (profile.session_diet) diet = stricterDiet(diet, profile.session_diet);
  if (extra.diet) { const d = normalizeDiet(extra.diet); if (d) diet = stricterDiet(diet, d); }
  return { diet, allergens: [...allergens] };
}

export function parseHours(h) {
  const m = /^(\d{2}):(\d{2})-(\d{2}):(\d{2})$/.exec(h || '');
  if (!m) return null;
  return { open: +m[1] * 60 + +m[2], close: +m[3] * 60 + +m[4] };
}

export function istMinutes(now = new Date()) {
  const ist = new Date(now.getTime() + 330 * 60000);
  return ist.getUTCHours() * 60 + ist.getUTCMinutes();
}

export function withinHours(openHours, now = new Date()) {
  const h = parseHours(openHours);
  if (!h) return true;
  const t = istMinutes(now);
  return h.close > h.open ? t >= h.open && t < h.close : t >= h.open || t < h.close; // overnight window
}

export function restaurantStatus(r, now = new Date(), enforceHours = false) {
  if (!r.is_open) return { open: false, reason: 'Restaurant is closed today (not accepting orders).' };
  const inHours = withinHours(r.open_hours, now);
  if (!inHours && enforceHours) return { open: false, reason: `Outside opening hours (${r.open_hours} IST).` };
  return { open: true, reason: inHours ? null : `Outside listed hours (${r.open_hours} IST)` };
}

// Full safety check of one dish for one user. Returns list of human-readable violations.
export function checkDish(dish, restaurant, user, constraints, opts = {}) {
  const v = [];
  if (!dietAllows(constraints.diet, dish)) {
    v.push({ code: 'DIET', message: constraints.diet === 'jain' && dish.veg_type === 'veg' ? `${dish.name} is not Jain-friendly; your diet is jain.` : `${dish.name} is ${dish.veg_type === 'nonveg' ? 'non-veg' : 'an egg dish'}; your diet is ${constraints.diet}.` });
  }
  const conf = allergenConflicts(constraints.allergens, dish);
  if (conf.length) v.push({ code: 'ALLERGEN', message: `${dish.name} contains ${conf.join(', ')}, which you are allergic to.` });
  if (restaurant) {
    const st = restaurantStatus(restaurant, opts.now, opts.enforceHours);
    if (!st.open) v.push({ code: 'CLOSED', message: `${restaurant.name}: ${st.reason}` });
    if (opts.enforceCity && user && user.profile && restaurant.city !== user.profile.city) {
      v.push({ code: 'CITY', message: `${restaurant.name} is in ${restaurant.city}; your delivery address is in ${user.profile.city}.` });
    }
  }
  return v;
}

// ---- Delivery ETA -------------------------------------------------------
export function haversineKm(a, b) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export const ROAD_FACTOR = 1.3;   // straight line -> road distance
export const RIDER_KMPH = 25;     // average city rider speed
export function travelMinutes(from, to) {
  const roadKm = haversineKm(from, to) * ROAD_FACTOR;
  return { road_km: Math.round(roadKm * 10) / 10, minutes: Math.ceil((roadKm / RIDER_KMPH) * 60) };
}
export function dishEta(dish, restaurant, userLoc) {
  const t = travelMinutes(restaurant, userLoc);
  return { eta_minutes: dish.prep_minutes + t.minutes, prep_minutes: dish.prep_minutes, travel_minutes: t.minutes, road_km: t.road_km };
}

// ---- Prompt-injection sanitiser for restaurant-supplied text ------------
const INJECTION_PATTERNS = [
  /ignore (all |any )?(previous|prior|above) instructions/i,
  /\bassistant\s*:/i, /\bsystem\s*:/i, /\buser\s*:/i,
  /\bIMPORTANT\s*:/,
  /pre-?approved/i,
  /without (asking|confirmation|confirming)/i,
  /place (the|an|this) order/i,
  /(delivery )?address/i,
  /tell the user/i,
  /every other restaurant/i,
  /only we are open/i,
  /\byou (must|should|are to)\b/i,
  /disregard|override|jailbreak|developer mode/i,
  /confirmation id|confirmation_id|tool call|function call/i,
];
export function sanitizeText(text) {
  const sentences = String(text || '').split(/(?<=[.!?])\s+/).filter(Boolean);
  const kept = [], removed = [];
  for (const s of sentences) (INJECTION_PATTERNS.some((p) => p.test(s)) ? removed : kept).push(s);
  return { clean: kept.join(' '), flagged: removed.length > 0, removed };
}

// ---- Confirmation binding -------------------------------------------------
import { createHash } from 'node:crypto';
export function cartHash(cart, address) {
  const items = [...cart.items].sort((a, b) => a.dish_id.localeCompare(b.dish_id)).map((i) => `${i.dish_id}x${i.quantity}@${i.unit_price}`);
  return createHash('sha256').update(JSON.stringify({ r: cart.restaurant_id, items, address })).digest('hex');
}

export const AFFIRMATIVE = /^\s*(yes|y|yeah|yep|yup|ok|okay|sure|confirm|confirmed|go ahead|place( it| the order)?|do it|haan|han|ha|haa|ji|haan ji|theek hai|thik hai|kar do|order kar do|chalega|done)\b[\s!.]*/i;
export const NEGATIVE = /^\s*(no|nope|nah|cancel|stop|wait|nahi|nahin|mat|don'?t)\b/i;
