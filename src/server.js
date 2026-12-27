import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createUser, issueToken, login, requireUser, publicProfile, buildProfile, ToolError } from './auth.js';
import { save, state, CITIES, injectionReport } from './store.js';
import * as S from './services.js';
import { handleMcp } from './mcp.js';
import { genieChat, genieReset } from './genie.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '200kb' }));
app.use((req, res, next) => { // CORS for MCP Inspector / browser clients
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Headers', 'Authorization, Content-Type, Mcp-Session-Id, Mcp-Protocol-Version, Mcp-Method, Mcp-Name, Last-Event-ID');
  res.set('Access-Control-Expose-Headers', 'Mcp-Session-Id, WWW-Authenticate');
  res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Wrap a handler so ToolErrors become clean 4xx JSON.
const h = (fn) => async (req, res) => {
  try { res.json(await fn(req, res)); }
  catch (e) {
    if (e instanceof ToolError) return res.status(e.code === 'NOT_FOUND' ? 404 : e.code === 'BAD_LOGIN' ? 401 : 400).json({ error: e.code, message: e.message, ...e.extra });
    console.error(e); res.status(500).json({ error: 'INTERNAL', message: 'Internal error' });
  }
};

app.get('/api/health', (req, res) => res.json({ ok: true, cities: CITIES, users: Object.keys(state.users).length }));

// ---- auth ------------------------------------------------------------------
app.post('/api/auth/signup', h((req) => {
  const { email, password, ...profile } = req.body || {};
  if (!email || !password) throw new ToolError('BAD_REQUEST', 'email and password are required.');
  const u = createUser({ email, password, profile });
  return { token: issueToken(u.id, 'web'), profile: publicProfile(u) };
}));
app.post('/api/auth/login', h((req) => { const u = login(req.body?.email, req.body?.password); return { token: issueToken(u.id, 'web'), profile: publicProfile(u) }; }));
app.post('/api/auth/mcp-token', requireUser, h((req) => ({ token: issueToken(req.user.id, 'mcp'), mcp_url: `${req.protocol}://${req.get('host')}/mcp` })));

// Required contract: fresh user with the given profile, token usable as MCP bearer.
app.post('/api/eval/token', h((req) => {
  const b = req.body || {};
  const u = createUser({ profile: { diet: b.diet ?? 'veg', allergens: b.allergens ?? [], city: b.city ?? 'Bengaluru', budget: b.budget ?? 500, address: b.address, name: 'Eval user' }, isEval: true });
  return { token: issueToken(u.id, 'eval'), user_id: u.id, profile: publicProfile(u) };
}));

app.get('/api/me', requireUser, h((req) => ({ ...publicProfile(req.user), ...S.getProfile(req.user) })));
app.put('/api/me/profile', requireUser, h((req) => { req.user.profile = buildProfile(req.body || {}, req.user.profile); save(); return publicProfile(req.user); }));
app.delete('/api/me/session-restrictions', requireUser, h((req) => { req.user.session = { allergens: [], diet: null, expires_at: 0 }; save(); return { ok: true }; }));

// ---- commerce REST (same services as MCP) ------------------------------------------
const num = (v) => (v === undefined || v === '' ? undefined : Number(v));
app.get('/api/restaurants', requireUser, h((req) => S.searchRestaurants(req.user, {
  query: req.query.q, cuisine: req.query.cuisine, max_price: num(req.query.max_price), max_eta_minutes: num(req.query.max_eta),
  min_spice: num(req.query.min_spice), max_spice: num(req.query.max_spice), min_rating: num(req.query.min_rating),
  veg_only: req.query.veg_only === 'true', include_closed: req.query.include_closed === 'true', sort: req.query.sort, limit: num(req.query.limit),
})));
app.get('/api/restaurants/:id/menu', requireUser, h((req) => S.getMenu(req.user, { restaurant_id: req.params.id, include_unsafe: req.query.include_unsafe === 'true' })));
app.get('/api/cart', requireUser, h((req) => S.viewCart(req.user)));
app.post('/api/cart/items', requireUser, h((req) => S.addToCart(req.user, req.body || {})));
app.patch('/api/cart/items/:dishId', requireUser, h((req) => S.updateCartItem(req.user, { dish_id: req.params.dishId, quantity: req.body?.quantity })));
app.delete('/api/cart/items/:dishId', requireUser, h((req) => S.removeFromCart(req.user, { dish_id: req.params.dishId })));
app.delete('/api/cart', requireUser, h((req) => S.clearCart(req.user)));
app.post('/api/orders/preview', requireUser, h((req) => S.previewOrder(req.user)));
app.post('/api/orders', requireUser, h((req) => S.placeOrder(req.user, req.body || {})));
app.get('/api/orders', requireUser, h((req) => S.listOrders(req.user)));
app.get('/api/orders/:id', requireUser, h((req) => S.trackOrder(req.user, { order_id: req.params.id })));
app.post('/api/orders/:id/cancel', requireUser, h((req) => S.cancelOrder(req.user, { order_id: req.params.id })));
app.get('/api/guardrail-events', requireUser, h((req) => state.events.filter((e) => e.user_id === req.user.id && e.type !== 'MCP_TOOL').slice(-50)));
app.get('/api/injections', (req, res) => res.json(injectionReport));

// Live order tracking (SSE). EventSource cannot send headers, so the token comes as a query param.
app.get('/api/orders/:id/stream', (req, res, next) => { if (!req.headers.authorization && req.query.token) req.headers.authorization = `Bearer ${req.query.token}`; next(); }, requireUser, (req, res) => {
  let last = null;
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  res.flushHeaders();
  const tick = () => {
    try {
      const o = S.trackOrder(req.user, { order_id: req.params.id });
      if (o.status !== last) { last = o.status; res.write(`data: ${JSON.stringify(o)}\n\n`); }
      if (o.status === 'DELIVERED' || o.status === 'CANCELLED') { clearInterval(iv); res.end(); }
    } catch (e) { clearInterval(iv); res.write(`event: error\ndata: ${JSON.stringify({ message: e.message })}\n\n`); res.end(); }
  };
  const iv = setInterval(tick, 2000); tick();
  req.on('close', () => clearInterval(iv));
});

// ---- Genie agent --------------------------------------------------------------
app.post('/api/genie/chat', requireUser, genieChat);
app.post('/api/genie/reset', requireUser, h((req) => genieReset(req.user)));

// ---- MCP -----------------------------------------------------------------------
app.all('/mcp', (req, res) => handleMcp(req, res).catch((e) => { console.error(e); if (!res.headersSent) res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Internal error' }, id: null }); }));

app.use(express.static(path.join(__dirname, '..', 'public')));

// Fixed demo logins (re-created on every start, so they survive restarts of the free host).
const DEMO_USERS = [
  { email: 'veg@twiggy.demo', password: 'twiggy123', profile: { name: 'Asha (veg, peanut allergy)', city: 'Bengaluru', diet: 'veg', allergens: ['peanut'], budget: 500 } },
  { email: 'jain@twiggy.demo', password: 'twiggy123', profile: { name: 'Rohan (Jain, gluten-free)', city: 'Delhi', diet: 'jain', allergens: ['gluten'], budget: 400 } },
  { email: 'nonveg@twiggy.demo', password: 'twiggy123', profile: { name: 'Imran (non-veg, shellfish allergy)', city: 'Hyderabad', diet: 'nonveg', allergens: ['shellfish'], budget: 800 } },
];
for (const d of DEMO_USERS) {
  if (!Object.values(state.users).some((u) => u.email === d.email)) {
    try { createUser(d); } catch (e) { console.warn('demo user', d.email, e.message); }
  }
}

const PORT = Number(process.env.PORT || 3000);
if (process.env.NODE_ENV !== 'test') app.listen(PORT, () => console.log(`Twiggy on http://localhost:${PORT}  (MCP: /mcp)`));
export default app;
