/* Twiggy · Genie frontend (vanilla JS, no build step). Talks only to the existing REST + SSE API. */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (id, cls = '') => `<svg class="i ${cls}"><use href="#i-${id}"/></svg>`;
const rupee = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
const LOGO = `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 15c0-4.2 2.7-7.5 6-7.5s6 3.3 6 7.5" stroke="#C6F36B" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="12" cy="16.5" r="2.2" fill="#C6F36B"/><path d="M12 3.5v2" stroke="#C6F36B" stroke-width="2.2" stroke-linecap="round"/></svg>`;
$$('[data-logo]').forEach((e) => (e.innerHTML = LOGO));

// ---------- imagery (Unsplash, hot-linked) ----------
const U = (id, w = 640) => `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`;
const P = {
  curry: '1565557623262-b51c2513a641', paneerBowls: '1585937421612-70a008356fbe', biryani: '1589302168068-964664d93dc0', samosa: '1601050690597-df0568f70950',
  idli: '1630383249896-424e482df921', salad: '1512621776951-a57141f2eefd', dessert: '1551024506-0bccd828d307', chilli: '1525755662778-989d0524087e',
  prawn: '1559847844-5315695dadae', pavbhaji: '1606491956689-2ea866880c84', paneerRice: '1588166524941-3bf61a9c41db', bowl: '1546069901-ba9599a7e63c',
  greens: '1540189549336-e6e99c3679fe', panCurry: '1596797038530-2c107229654b', chaat: '1610192244261-3f33de3f55e4', dosa: '1668236543090-82eba5ee5976',
  tandoori: '1617692855027-33b14f061079', momos: '1563245372-f21724e3856d', noodles: '1585032226651-759b368d7246', fishCurry: '1574484284002-952d92456975',
  halwa: '1517244683847-7456b63c5969', makhani: '1631452180519-c014fe946bc7', friedRice: '1645177628172-a94c1f96e6db', tikka: '1567188040759-fb8a883dc6d8',
  butterChicken: '1606471191009-63994c53433b', keema: '1505253758473-96b7015fcd40',
};
const DISH = {
  'Chettinad Chicken': ['panCurry', 'Fiery Chettinad masala with black pepper and roasted spices.'], 'Idli Sambar': ['idli', 'Steamed rice cakes with lentil sambar and coconut chutney.'],
  'Lemon Rice': ['friedRice', 'Tangy tempered rice with curry leaves and mustard.'], 'Masala Dosa': ['dosa', 'Crisp rice crêpe folded over spiced potato.'],
  'Medu Vada': ['idli', 'Golden lentil doughnuts, crisp outside and fluffy within.'], 'Mysore Masala Dosa': ['dosa', 'Dosa brushed with red chutney, stuffed with potato masala.'],
  'Rava Upma': ['idli', 'Savoury semolina with vegetables and a ghee tadka.'], 'Chilli Paneer': ['chilli', 'Wok-tossed paneer with peppers in a sticky chilli glaze.'],
  'Egg Fried Rice': ['friedRice', 'Smoky wok rice with scrambled egg and spring onion.'], 'Kung Pao Chicken': ['chilli', 'Chicken, dried chillies and a sweet-hot glaze.'],
  'Schezwan Fried Rice': ['friedRice', 'Fried rice tossed in house Schezwan sauce.'], 'Veg Hakka Noodles': ['noodles', 'Thin noodles, crunchy vegetables, soy and garlic.'],
  'Veg Manchurian': ['momos', 'Crispy vegetable dumplings in a garlicky Manchurian sauce.'], 'Egg Biryani': ['biryani', 'Dum-cooked basmati layered with spiced boiled eggs.'],
  'Hyderabadi Chicken Biryani': ['biryani', 'Slow dum biryani with saffron, fried onions and tender chicken.'], 'Mutton Biryani': ['biryani', 'Fragrant basmati with slow-cooked mutton.'],
  'Paneer Biryani': ['biryani', 'Saffron basmati layered with marinated paneer.'], 'Veg Dum Biryani': ['biryani', 'Garden vegetables sealed and slow-cooked with basmati.'],
  'Bhel Puri': ['chaat', 'Puffed rice, tamarind, sev and crunchy onions.'], 'Chicken Kathi Roll': ['tandoori', 'Charred chicken tikka wrapped in a flaky paratha.'],
  'Dabeli': ['pavbhaji', 'Kutchi spiced potato in a buttered pav with peanuts and pomegranate.'], 'Pani Puri': ['chaat', 'Crisp puris with spiced water and chickpeas.'],
  'Pav Bhaji': ['pavbhaji', 'Buttery mashed-vegetable curry with toasted pav.'], 'Vada Pav': ['samosa', "Mumbai's potato fritter burger with chutneys."],
  'Grilled Chicken Bowl': ['bowl', 'Lean grilled chicken, greens and grains.'], 'Millet Khichdi': ['paneerBowls', 'Comforting millet and lentil khichdi.'],
  'Paneer Tikka Salad': ['tikka', 'Tandoor-kissed paneer over a crunchy salad.'], 'Quinoa Salad': ['salad', 'Quinoa, chickpeas, avocado and citrus dressing.'],
  'Sprouts Chaat': ['greens', 'Protein-rich sprouts with lime, onion and chaat masala.'], 'Chocolate Brownie': ['dessert', 'Fudgy brownie with a molten centre.'],
  'Fruit Custard': ['halwa', 'Chilled vanilla custard with seasonal fruit.'], 'Gulab Jamun': ['halwa', 'Warm milk dumplings soaked in rose syrup.'],
  'Peanut Chikki': ['halwa', 'Crunchy jaggery brittle with roasted peanuts.'], 'Rasmalai': ['halwa', 'Soft chenna discs in saffron milk.'],
  'Aloo Paratha': ['curry', 'Flaky whole-wheat paratha stuffed with spiced potato.'], 'Butter Chicken': ['butterChicken', 'Charred chicken in a silky tomato-butter gravy.'],
  'Chole Bhature': ['curry', 'Spiced chickpeas with puffed, golden bhature.'], 'Dal Makhani': ['makhani', 'Black lentils simmered overnight with butter and cream.'],
  'Jeera Rice': ['friedRice', 'Basmati tempered with cumin and ghee.'], 'Kadai Paneer': ['paneerBowls', 'Paneer and peppers in a coarse kadai masala.'],
  'Paneer Butter Masala': ['paneerRice', 'Paneer cubes in a velvety makhani gravy.'], 'Rogan Josh': ['keema', 'Kashmiri lamb curry with warming spices.'],
  'Crab Masala': ['fishCurry', 'Coastal crab in a roasted coconut masala.'], 'Fish Fry': ['fishCurry', 'Masala-crusted fish, pan-fried till crisp.'],
  'Prawn Curry': ['prawn', 'Juicy prawns in a tangy coconut curry.'], 'Veg Thali (Coastal)': ['paneerBowls', 'A coastal spread of curries, rice and sides.'],
};
const CUISINE = { 'South Indian': ['dosa', 'idli'], Chinese: ['noodles', 'chilli', 'momos', 'friedRice'], Biryani: ['biryani'], 'Street Food': ['pavbhaji', 'chaat', 'samosa'],
  Healthy: ['salad', 'bowl', 'greens', 'tikka'], Desserts: ['dessert', 'halwa'], 'North Indian': ['butterChicken', 'curry', 'makhani', 'tandoori', 'keema', 'paneerRice'], Seafood: ['prawn', 'fishCurry'] };
const baseName = (n) => String(n || '').replace(/ \((Regular|Special|Large|Combo)\)$/, '');
const dishImg = (name, w) => U(P[(DISH[baseName(name)] || ['curry'])[0]], w);
const dishDesc = (name) => (DISH[baseName(name)] || [, 'Freshly prepared, packed hot.'])[1];
const restImg = (id, cuisine, w) => { const set = CUISINE[cuisine] || ['curry']; const n = parseInt(String(id).replace(/\D/g, ''), 10) || 0; return U(P[set[n % set.length]], w); };

// ---------- state ----------
let token = localStorage.getItem('twg_token');
let me = null, cart = null, busy = false, speakOn = false, current = 'genie';
const favs = new Set(JSON.parse(localStorage.getItem('twg_favs') || '[]'));
const ALLERGENS = ['dairy', 'gluten', 'soy', 'peanut', 'tree_nut', 'egg', 'shellfish'];
const DIETS = [['veg', 'Vegetarian', 'No meat, no egg'], ['jain', 'Jain', 'No root vegetables'], ['eggetarian', 'Eggetarian', 'Veg + eggs'], ['nonveg', 'Non-veg', 'Everything']];
const label = (a) => a.replace('_', ' ');

async function api(path, opts = {}) {
  const r = await fetch(path, { ...opts, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(opts.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.message || r.statusText), { data: j, status: r.status });
  return j;
}
function toast(msg, ok = true) { const t = $('#toast'); t.innerHTML = (ok ? icon('check') : icon('x')) + esc(msg); t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600); }

// ---------- auth ----------
let mode = 'login';
$('#authTiles').innerHTML = ['biryani', 'dosa', 'butterChicken', 'pavbhaji', 'salad', 'dessert'].map((k) => `<div style="background-image:url('${U(P[k], 360)}')"></div>`).join('');
$('#authAllergens').innerHTML = ALLERGENS.map((a) => `<button type="button" class="chip" data-al="${a}">${label(a)}</button>`).join('');
$('#authAllergens').onclick = (e) => { const b = e.target.closest('[data-al]'); if (b) b.classList.toggle('on'); };
$$('.tabs [data-mode]').forEach((b) => (b.onclick = () => {
  mode = b.dataset.mode; $$('.tabs [data-mode]').forEach((x) => x.classList.toggle('on', x === b));
  $('#fEmail').style.display = mode === 'demo' ? 'none' : '';
  $('#fProfile').style.display = mode === 'login' ? 'none' : '';
  $('#authTitle').textContent = { login: 'Welcome back', signup: 'Create your account', demo: 'Try Genie instantly' }[mode];
  $('#bSubmit').textContent = { login: 'Log in', signup: 'Create account', demo: 'Start demo' }[mode];
}));
$('#fAuth').onsubmit = async (e) => {
  e.preventDefault(); $('#authErr').textContent = '';
  const f = new FormData(e.target);
  const profile = { name: f.get('name') || undefined, city: f.get('city'), diet: f.get('diet'), budget: Number(f.get('budget') || 500), allergens: $$('#authAllergens .on').map((b) => b.dataset.al) };
  try {
    let r;
    if (mode === 'login') r = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: f.get('email'), password: f.get('password') }) });
    else if (mode === 'signup') r = await api('/api/auth/signup', { method: 'POST', body: JSON.stringify({ email: f.get('email'), password: f.get('password'), ...profile }) });
    else r = await api('/api/eval/token', { method: 'POST', body: JSON.stringify(profile) });
    token = r.token; localStorage.setItem('twg_token', token); boot();
  } catch (err) { $('#authErr').textContent = err.message; }
};

// ---------- boot / nav ----------
async function boot() {
  try { me = await api('/api/me'); } catch { token = null; localStorage.removeItem('twg_token'); $('#auth').style.display = 'grid'; $('#app').style.display = 'none'; return; }
  $('#auth').style.display = 'none'; $('#app').style.display = 'grid';
  renderMe(); renderRecents(); refreshCart();
  if (!$('#thread').children.length) welcome();
  refreshLive();
  // deep links: /?view=discover  or  /?q=biryani+for+two
  const u = new URLSearchParams(location.search);
  if (u.get('view')) go(u.get('view'));
  if (u.get('q')) send(u.get('q'));
  if (u.has('view') || u.has('q')) history.replaceState(null, '', '/');
}
function renderMe() {
  const n = me.name && me.name !== 'Twiggy user' && me.name !== 'Eval user' ? me.name : 'Guest';
  $('#meAv').textContent = n[0].toUpperCase(); $('#meName').textContent = n;
  $('#meSub').textContent = `${dietName(me.diet)} · ${me.city}`;
}
const dietName = (d) => (DIETS.find((x) => x[0] === d) || [, d])[1];
function go(view) {
  current = view;
  $$('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-' + view));
  $$('[data-view]').forEach((b) => b.classList.toggle('on', b.dataset.view === view && !b.classList.contains('me')));
  $('#app').classList.toggle('no-cart', !['genie', 'discover'].includes(view));
  if (view === 'discover') discover();
  if (view === 'orders') ordersPage();
  if (view === 'favs') favsPage();
  if (view === 'profile') profilePage();
  closeCartDrawer();
}
$$('[data-view]').forEach((b) => (b.onclick = () => go(b.dataset.view)));
const newChat = async () => { saveConvo(); await api('/api/genie/reset', { method: 'POST' }).catch(() => {}); convoId = null; $('#thread').innerHTML = ''; welcome(); go('genie'); renderRecents(); };
$('#bNew').onclick = newChat; $('#mNew').onclick = newChat;

// ---------- recent conversations (stored on this device) ----------
let convoId = null;
const convos = () => JSON.parse(localStorage.getItem('twg_convos') || '[]');
function saveConvo() {
  if (!convoId) return;
  const list = convos().filter((c) => c.id !== convoId);
  const first = $('#thread .bubble-u'); if (!first) return;
  list.unshift({ id: convoId, title: first.textContent.slice(0, 60), html: $('#thread').innerHTML.slice(0, 200000) });
  localStorage.setItem('twg_convos', JSON.stringify(list.slice(0, 12)));
}
function renderRecents() {
  const list = convos();
  $('#recents').innerHTML = list.length ? list.map((c) => `<button class="recent ${c.id === convoId ? 'on' : ''}" data-c="${c.id}" title="${esc(c.title)}">${esc(c.title)}</button>`).join('') : '<div class="small muted" style="padding:6px 10px">Your chats will appear here.</div>';
  $$('#recents [data-c]').forEach((b) => (b.onclick = () => {
    const c = convos().find((x) => x.id === b.dataset.c); if (!c) return;
    go('genie'); $('#thread').innerHTML = `<div class="tag warn" style="align-self:center">Past conversation · start a new chat to continue ordering</div>` + c.html;
    $$('#thread button').forEach((x) => (x.disabled = true));
  }));
}

// ---------- welcome ----------
function welcome() {
  const usual = me?.usual_dishes?.[0];
  const s = [
    ['🌶️', 'Craving something spicy?', 'Hot picks under ₹300, fast', 'Something spicy under ₹300 that arrives in 30 minutes'],
    ['🥗', 'Find me a healthy vegetarian meal', 'Light, fresh, and filling', 'Find me a healthy vegetarian meal'],
    ['🍱', 'Dinner for two under ₹500', 'Something to share', 'Dinner for two under ₹500'],
    ['❤️', 'Order my usual', usual ? `${usual.name} · ${usual.restaurant_name}` : 'Based on your past orders', usual ? `Order my usual ${usual.name} from ${usual.restaurant_name}` : 'Order my usual'],
  ];
  $('#thread').innerHTML = `<div class="welcome">
    <div class="collage">
      <div style="background-image:url('${U(P.biryani, 700)}')"><span class="badge">${icon('clock')} Hyderabadi dum biryani</span></div>
      <div style="background-image:url('${U(P.dosa, 420)}')"></div>
      <div style="background-image:url('${U(P.butterChicken, 420)}')"></div>
      <div style="background-image:url('${U(P.pavbhaji, 700)}')"><span class="badge">${icon('shield')} Checked for your diet</span></div>
    </div>
    <h1>Your cravings.<br><em>Our intelligence.</em></h1>
    <p class="sub">Tell Genie what you're in the mood for. We'll find the perfect bite — ${esc(dietName(me?.diet || 'veg').toLowerCase())}${me?.allergens?.length ? ', no ' + me.allergens.map(label).join(', ') : ''}, delivered in ${esc(me?.city || 'your city')}.</p>
    <div class="sugg">${s.map(([e, t, d, q]) => `<button data-q="${esc(q)}"><span class="em">${e}</span><span><b>${esc(t)}</b><span>${esc(d)}</span></span></button>`).join('')}</div>
  </div>`;
  $$('.sugg [data-q]').forEach((b) => (b.onclick = () => send(b.dataset.q)));
}

// ---------- chat ----------
const thread = () => $('#thread');
function scrollDown() { const s = $('#chatScroll'); requestAnimationFrame(() => (s.scrollTop = s.scrollHeight)); }
function addRow(html, cls = '') { const d = document.createElement('div'); d.className = 'row ' + cls; d.innerHTML = html; thread().appendChild(d); scrollDown(); return d; }
function userMsg(t) { addRow(`<div class="bubble-u">${esc(t)}</div>`, 'user'); }
function genieRow() { const r = addRow(`<div class="genie-av">${LOGO}</div><div class="gcol"></div>`); return $('.gcol', r); }
const md = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^\s*[-•]\s+/gm, '• ').replace(/^#+\s*/gm, '');
function speak(t) { if (speakOn && 'speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(t.replace(/[*#]/g, '').replace(/₹/g, 'rupees ')); u.lang = 'en-IN'; speechSynthesis.speak(u); } }

const TOOL = {
  search_restaurants: ['Searching restaurants', 'Verified diet & allergens · calculated delivery time'],
  plan_basket: ['Planning a basket within budget', 'Compared every safe combination'],
  verify: ['Checking basket against your request', 'Budget, delivery time and spice match what you asked'],
  get_menu: ['Checking the menu', 'Only dishes safe for you are shown'],
  add_to_cart: ['Updating your basket', 'Diet and allergen check passed'],
  update_cart_item: ['Updating quantity', ''], remove_from_cart: ['Removing an item', ''], clear_cart: ['Clearing the basket', ''],
  view_cart: ['Reviewing your basket', ''], preview_order: ['Preparing order preview', 'Confirmation is valid for 5 minutes'],
  place_order: ['Placing your order', 'Only after your yes'], track_order: ['Tracking your order', ''], cancel_order: ['Cancelling order', ''],
};
function activity(col) {
  const d = document.createElement('details'); d.className = 'activity'; d.open = true;
  d.innerHTML = `<summary><span class="spin-s"></span><span class="lbl">Working on it…</span>${icon('chev', 'chev')}</summary><div class="steps"></div>`;
  col.appendChild(d); return d;
}
function stepStart(act, e) {
  const [t] = TOOL[e.name] || [e.name];
  const s = document.createElement('div'); s.className = 'step';
  const detail = e.name === 'search_restaurants' ? [e.args.query && `“${e.args.query}”`, e.args.cuisine, e.args.max_price && `≤ ${rupee(e.args.max_price)}`, e.args.max_eta_minutes && `≤ ${e.args.max_eta_minutes} min`, e.args.min_spice && 'spicy'].filter(Boolean).join(' · ') : e.by || '';
  s.innerHTML = `<span class="dot run"></span><div><b>${esc(t)}</b><span>${esc(detail)}</span></div>`;
  $('.steps', act).appendChild(s); $('.lbl', act).textContent = t + '…'; scrollDown(); return s;
}
function stepEnd(s, e) {
  if (!s) return;
  const dot = $('.dot', s); dot.className = 'dot' + (e.ok ? '' : ' fail'); dot.innerHTML = icon(e.ok ? 'check' : 'x');
  const sub = $('span', s.lastElementChild);
  if (!e.ok) { s.classList.add('fail'); sub.textContent = (e.result?.error === 'ALLERGEN_BLOCKED' || e.result?.error === 'DIET_BLOCKED' ? 'Blocked by safety check: ' : '') + (e.result?.message || e.result?.error || 'Failed'); return; }
  const base = (TOOL[e.name] || [])[1];
  if (e.name === 'search_restaurants' && e.result) { const ex = e.result.excluded_counts || {}; const n = (ex.allergen || 0) + (ex.diet || 0); sub.textContent = `${e.result.restaurants?.length || 0} matches · ${n} unsafe dishes filtered out${ex.closed_restaurant ? ` · ${ex.closed_restaurant} from closed kitchens` : ''}`; }
  else if (base && !sub.textContent) sub.textContent = base;
}
function finishActivity(act, n, failed) {
  if (!act) return;
  const sm = $('summary', act);
  $('.spin-s', sm)?.replaceWith(Object.assign(document.createElement('span'), { className: 'dot' + (failed ? ' fail' : ''), innerHTML: icon(failed ? 'x' : 'check') }));
  $('.lbl', sm).textContent = `${n} step${n === 1 ? '' : 's'} · ${failed ? 'one was blocked' : 'all checks passed'}`;
  setTimeout(() => (act.open = false), 900);
}

function restCard(r) {
  const eta = r.dishes?.length ? Math.min(...r.dishes.map((d) => d.eta_minutes)) : r.travel_minutes;
  const tags = []; if (r.dishes?.every((d) => d.veg_type === 'veg')) tags.push('<span class="tag">Pure veg picks</span>');
  return `<div class="rcard" data-r="${r.restaurant_id}" data-cuisine="${esc(r.cuisine)}">
    <div class="ph" style="background-image:url('${restImg(r.restaurant_id, r.cuisine, 520)}')">
      <span class="eta">${icon('clock')} ${eta} min</span>
      <button class="fav ${favs.has(r.restaurant_id) ? 'on' : ''}" data-fav="${r.restaurant_id}" aria-label="Favourite">${icon('heart')}</button>
      ${r.accepting_orders === false ? '<span class="closed">Closed now</span>' : ''}
    </div>
    <div class="bd"><div class="t"><b>${esc(r.name)}</b><span class="rating">${icon('star')}${Number(r.rating).toFixed(1)}</span></div>
    <div class="s">${esc(r.cuisine)} · ${'₹'.repeat(r.price_band || 2)}${r.dishes?.[0] ? ` · from ${rupee(Math.min(...r.dishes.map((d) => d.price)))}` : ''}</div>
    <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">${r.accepting_orders === false ? '<span class="tag bad">Closed</span>' : '<span class="tag">Open</span>'}${tags.join('')}</div></div></div>`;
}
function spiceBar(n) { return `<span class="spice" title="Spice ${n}/5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`; }
function dishCard(d) {
  return `<div class="dcard"><div class="ph" style="background-image:url('${dishImg(d.name, 300)}')"></div>
    <div class="bd"><div class="nm"><span class="vegmark ${d.veg_type === 'veg' ? '' : d.veg_type}"></span>${esc(d.name)}</div>
    <div class="ds">${esc(dishDesc(d.name))}</div>
    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">${spiceBar(d.spice_level)}${d.jain_friendly ? '<span class="tag">Jain</span>' : ''}<span class="small muted">${icon('clock')} ${d.eta_minutes} min</span></div>
    <div class="ft"><span class="pr">${rupee(d.price)}</span>${d.restaurant_name ? `<span class="small muted">${esc(d.restaurant_name)}</span>` : ''}<button class="add" data-add="${d.dish_id}">${icon('plus')}Add</button></div></div></div>`;
}
function searchCards(col, res) {
  const cards = res.cards || [];
  if (cards.length) {
    const w = document.createElement('div'); w.className = 'cards'; w.innerHTML = cards.map(restCard).join(''); col.appendChild(w);
    const dishes = cards.flatMap((r) => (r.dishes || []).slice(0, 1).map((d) => ({ ...d, restaurant_name: r.name }))).slice(0, 3);
    if (dishes.length) { const dl = document.createElement('div'); dl.className = 'dishes'; dl.innerHTML = dishes.map(dishCard).join(''); col.appendChild(dl); }
  } else if (res.alt_dishes?.length) {
    const dl = document.createElement('div'); dl.className = 'dishes'; dl.innerHTML = `<div class="small muted">Closest safe options</div>` + res.alt_dishes.map(dishCard).join(''); col.appendChild(dl);
  }
}
function confirmCard(col, p, hv) {
  $$('.confirm:not(.used)').forEach((c) => { c.classList.add('used'); $$('button', c).forEach((b) => (b.disabled = true)); });
  const d = document.createElement('div'); d.className = 'confirm' + (hv ? ' hv' : '');
  d.innerHTML = `<h4>${icon(hv ? 'shield' : 'receipt')}${hv ? `Confirm again — ${rupee(p.total)} is above ₹2,000` : 'Ready when you are'}</h4>
    <div class="small muted" style="margin-bottom:6px">${esc(p.restaurant?.name || '')}</div>
    ${p.items.map((i) => `<div class="li"><span>${i.quantity} × ${esc(i.name)}</span><span>${rupee(i.line_total)}</span></div>`).join('')}
    <div class="tot"><span>Total</span><span>${rupee(p.total)}</span></div>
    <div class="small muted" style="margin-top:6px">${icon('clock')} ~${p.eta_minutes} min · ${icon('pin')} ${esc(p.delivery_address)}${p.within_profile_budget === false ? ` · <span style="color:var(--amber)">above your ${rupee(p.profile_budget)} budget</span>` : ''}</div>
    <div class="acts"><button class="btn btn-primary" data-yes>${icon('check')}${hv ? `Yes, place ${rupee(p.total)}` : 'Yes, place order'}</button><button class="btn btn-ghost" data-edit>Change something</button></div>`;
  col.appendChild(d);
  $('[data-yes]', d).onclick = () => send('yes');
  $('[data-edit]', d).onclick = () => { $('#inp').focus(); $('#inp').placeholder = 'What should I change?'; };
  scrollDown();
}

async function send(text) {
  text = (text ?? $('#inp').value).trim(); if (!text || busy) return;
  if (current !== 'genie') go('genie');
  if ($('.welcome')) $('#thread').innerHTML = '';
  if (!convoId) convoId = 'c' + Date.now();
  busy = true; $('#send').disabled = true; $('#inp').value = ''; $('#inp').placeholder = "Tell Genie what you're craving…";
  userMsg(text);
  const col = genieRow();
  const typing = document.createElement('div'); typing.className = 'typing'; typing.innerHTML = '<i></i><i></i><i></i>'; col.appendChild(typing);
  let act = null, steps = [], nSteps = 0, failed = false, gotText = false;
  try {
    const r = await fetch('/api/genie/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ message: text }) });
    if (r.status === 401) { localStorage.removeItem('twg_token'); location.reload(); return; }
    const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = '';
    for (;;) {
      const { value, done } = await reader.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      let i; while ((i = buf.indexOf('\n\n')) >= 0) {
        const line = buf.slice(0, i); buf = buf.slice(i + 2);
        if (!line.startsWith('data: ')) continue;
        const e = JSON.parse(line.slice(6));
        if (e.type === 'tool_call') { if (!act) { act = activity(col); col.appendChild(typing); } steps.push(stepStart(act, e)); nSteps++; }
        else if (e.type === 'tool_result') { const s = steps.shift(); stepEnd(s, e); if (!e.ok) failed = true; if (e.ok && e.name === 'search_restaurants' && e.result) { searchCards(col, e.result); col.appendChild(typing); } }
        else if (e.type === 'verify') { if (!act) { act = activity(col); col.appendChild(typing); } const s = stepStart(act, { name: 'verify', args: {} }); nSteps++; stepEnd(s, { name: 'verify', ok: e.ok, result: { message: e.ok ? '' : e.issues.join(' ') + (e.retrying ? ' Genie is finding a better basket…' : '') } }); }
        else if (e.type === 'text') { typing.remove(); const b = document.createElement('div'); b.className = 'bubble-g'; b.innerHTML = md(e.text); col.appendChild(b); gotText = true; speak(e.text); scrollDown(); }
        else if (e.type === 'cart') renderCart(e.cart, true);
        else if (e.type === 'confirm') confirmCard(col, e.preview, e.high_value && e.preview.high_value);
        else if (e.type === 'confirm_cleared') $$('.confirm:not(.used)').forEach((c) => { c.classList.add('used'); $$('button', c).forEach((b) => (b.disabled = true)); });
        else if (e.type === 'order') { $$('.confirm:not(.used)').forEach((c) => c.classList.add('used')); miniTrack(col, e.order); refreshLive(); }
        else if (e.type === 'error') { typing.remove(); const b = document.createElement('div'); b.className = 'bubble-g'; b.innerHTML = `<span class="tag bad">Something went wrong</span> ${esc(e.message)}`; col.appendChild(b); }
        else if (e.type === 'done') { finishActivity(act, nSteps, failed); const m = document.createElement('div'); m.className = 'meta'; m.textContent = `${e.tool_calls} tool call${e.tool_calls === 1 ? '' : 's'} · ${(e.latency_ms / 1000).toFixed(1)}s`; col.appendChild(m); }
      }
    }
  } catch (err) { const b = document.createElement('div'); b.className = 'bubble-g'; b.textContent = '⚠ ' + err.message; col.appendChild(b); }
  typing.remove(); busy = false; $('#send').disabled = false; scrollDown(); refreshCart(); saveConvo(); renderRecents();
}
$('#composer').onsubmit = (e) => { e.preventDefault(); send(); };

// live tracking card inside chat
const STAGES = ['PLACED', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
const STAGE_UI = { PLACED: ['receipt', 'Order placed'], ACCEPTED: ['check', 'Accepted'], PREPARING: ['chef', 'Preparing'], OUT_FOR_DELIVERY: ['bike', 'On the way'], DELIVERED: ['home', 'Delivered'] };
function progHTML(status) {
  const idx = STAGES.indexOf(status);
  return `<div class="prog">${STAGES.map((s, i) => `<div class="pstep ${status === 'CANCELLED' ? '' : i < idx || status === 'DELIVERED' ? 'done' : i === idx ? 'cur' : ''}"><div class="c">${icon(STAGE_UI[s][0])}</div>${STAGE_UI[s][1]}</div>`).join('')}</div>`;
}
function miniTrack(col, order) {
  const d = document.createElement('div'); d.className = 'track-mini';
  d.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b>${esc(order.restaurant_name)}</b><span class="tag dark">${esc(order.order_id)}</span></div><div class="small muted st">Order placed · ~${order.eta_minutes} min</div><div class="pg" style="margin:0 -16px -8px">${progHTML(order.status)}</div><button class="btn btn-ghost" style="margin-top:10px">${icon('bike')} Open live tracking</button>`;
  col.appendChild(d); $('button', d).onclick = () => { go('orders'); showTracking(order.order_id); };
  stream(order.order_id, (o) => { $('.pg', d).innerHTML = progHTML(o.status); $('.st', d).textContent = o.status === 'DELIVERED' ? 'Delivered — enjoy your meal!' : o.status === 'CANCELLED' ? 'Cancelled' : `${STAGE_UI[o.status][1]} · ~${o.minutes_remaining} min to go`; });
  scrollDown();
}
const streams = {};
function stream(id, cb) {
  const es = new EventSource(`/api/orders/${id}/stream?token=${encodeURIComponent(token)}`);
  es.onmessage = (m) => { const o = JSON.parse(m.data); cb(o); (streams[id] ||= []).forEach((f) => f(o)); if (['DELIVERED', 'CANCELLED'].includes(o.status)) { es.close(); refreshLive(); } };
  es.onerror = () => es.close();
}

// ---------- cart ----------
async function refreshCart() { try { renderCart(await api('/api/cart')); } catch {} }
function renderCart(c, flash = false) {
  const prev = cart; cart = c;
  const n = c?.item_count || 0;
  $('#cartFab').hidden = !n; $('#fabTxt').textContent = n ? `${n} item${n > 1 ? 's' : ''} · ${rupee(c.total)}` : 'Basket';
  if (!c || !c.items.length) {
    $('#cartBody').innerHTML = `<div class="empty"><div class="art">${icon('basket')}</div><b>Your basket is empty</b>Ask Genie for something delicious, or browse Discover.</div>`;
    $('#cartFoot').innerHTML = ''; return;
  }
  const changed = new Set(c.items.filter((i) => { const p = prev?.items?.find((x) => x.dish_id === i.dish_id); return !p || p.quantity !== i.quantity; }).map((i) => i.dish_id));
  const av = c.applied_constraints.avoid_allergens;
  $('#cartBody').innerHTML = `<div class="rest-line"><div class="ph" style="background-image:url('${restImg(c.restaurant.restaurant_id, '', 120)}')"></div><div><b>${esc(c.restaurant.name)}</b><span>${c.restaurant.accepting_orders ? 'Open · accepting orders' : 'Closed'}</span></div></div>
    ${c.items.map((i) => `<div class="citem ${flash && changed.has(i.dish_id) ? 'flash' : ''}"><div class="ph" style="background-image:url('${dishImg(i.name, 140)}')"></div><div class="bd">
      <div class="nm"><span class="vegmark ${i.veg_type === 'veg' ? '' : i.veg_type}"></span><span>${esc(i.name)}</span></div>
      <div class="sf">${i.issues?.length ? `<span class="tag bad">${esc(i.issues[0])}</span>` : `<span class="tag">${icon('check')}${esc(dietName(c.applied_constraints.diet))}</span>${av.length ? `<span class="tag">${icon('check')}No ${esc(av.map(label).join(', '))}</span>` : ''}`}</div>
      <div class="rw"><div class="qty"><button data-q="${i.dish_id}" data-d="-1" aria-label="Less">${icon('minus')}</button><span>${i.quantity}</span><button data-q="${i.dish_id}" data-d="1" aria-label="More">${icon('plus')}</button></div><b>${rupee(i.line_total)}</b></div>
      <button class="rm" data-rm="${i.dish_id}">Remove</button></div></div>`).join('')}
    <div class="safety">${icon('shield')}<div><b>Safety checked by Twiggy</b>Every item is verified against your ${esc(dietName(c.applied_constraints.diet).toLowerCase())} diet${av.length ? ' and ' + esc(av.map(label).join(', ')) + ' allergy' : ''} on the server, not just by the AI.</div></div>
    <div class="bill"><div class="ln"><span>Item total</span><span>${rupee(c.subtotal)}</span></div><div class="ln"><span>Delivery</span><span style="color:var(--ok);font-weight:600">Free</span></div><div class="ln"><span>Taxes &amp; charges</span><span>Included</span></div><div class="ln tot"><span>To pay</span><span>${rupee(c.total)}</span></div></div>
    ${!c.checks.within_profile_budget ? `<div class="tag warn" style="margin:6px 0">Above your ${rupee(c.checks.profile_budget)} budget</div>` : ''}${c.checks.high_value ? '<div class="tag warn" style="margin:6px 0">Over ₹2,000 · needs a second confirmation</div>' : ''}`;
  $('#cartFoot').innerHTML = `<div class="eta-line">${icon('bike')} Arrives in about <b style="color:var(--ink)">${c.eta_minutes} min</b> · ${icon('pin')} ${esc(me?.city || '')}</div><button class="btn btn-primary btn-block" id="bReview">Review your order</button>`;
  $('#bReview').onclick = reviewOrder;
  $$('#cartBody [data-q]').forEach((b) => (b.onclick = async () => { const it = cart.items.find((x) => x.dish_id === b.dataset.q); try { renderCart((await api(`/api/cart/items/${b.dataset.q}`, { method: 'PATCH', body: JSON.stringify({ quantity: it.quantity + Number(b.dataset.d) }) })).cart, true); } catch (e) { toast(e.message, false); } }));
  $$('#cartBody [data-rm]').forEach((b) => (b.onclick = async () => { renderCart((await api(`/api/cart/items/${b.dataset.rm}`, { method: 'DELETE' })).cart); }));
}
async function addDish(id, btn) {
  try {
    const r = await api('/api/cart/items', { method: 'POST', body: JSON.stringify({ dish_id: id }) });
    renderCart(r.cart, true); toast(`${r.added.name} added to your basket`);
    if (btn) { btn.classList.add('done'); btn.innerHTML = icon('check') + 'Added'; }
  } catch (e) {
    if (e.data?.error === 'CART_HAS_OTHER_RESTAURANT') {
      modal(`<h3>Start a new basket?</h3><p class="muted">Your basket has items from another restaurant. A basket holds one restaurant at a time.</p><div style="display:flex;gap:8px;margin-top:16px"><button class="btn btn-primary" id="mReplace">Replace basket</button><button class="btn btn-ghost" data-close>Keep current</button></div>`);
      $('#mReplace').onclick = async () => { closeModal(); try { const r = await api('/api/cart/items', { method: 'POST', body: JSON.stringify({ dish_id: id, replace_cart: true }) }); renderCart(r.cart, true); toast(`${r.added.name} added`); } catch (er) { toast(er.message, false); } };
    } else toast(e.message, false);
  }
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-add]'); if (a && !a.disabled) { e.stopPropagation(); addDish(a.dataset.add, a); return; }
  const f = e.target.closest('[data-fav]'); if (f) { e.stopPropagation(); const id = f.dataset.fav; favs.has(id) ? favs.delete(id) : favs.add(id); localStorage.setItem('twg_favs', JSON.stringify([...favs])); $$(`[data-fav="${id}"]`).forEach((x) => x.classList.toggle('on', favs.has(id))); return; }
  const rc = e.target.closest('.rcard[data-r]'); if (rc && !e.target.closest('button')) openRestaurant(rc.dataset.r);
  if (e.target.closest('[data-close]')) closeModal();
});

// review + place from the basket (explicit user action; same confirmation contract)
async function reviewOrder() {
  try {
    const p = await api('/api/orders/preview', { method: 'POST' });
    modal(`<h3>Review your order</h3><p class="muted" style="margin:0 0 14px">${esc(p.restaurant?.name || '')} · arrives in ~${p.eta_minutes} min</p>
      ${p.items.map((i) => `<div style="display:flex;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line-2)"><div style="width:44px;height:44px;border-radius:10px;background:url('${dishImg(i.name, 120)}') center/cover"></div><div style="flex:1">${i.quantity} × ${esc(i.name)}</div><b>${rupee(i.line_total)}</b></div>`).join('')}
      <div class="bill" style="margin-top:10px"><div class="ln"><span>Delivery</span><span>Free</span></div><div class="ln tot"><span>To pay</span><span>${rupee(p.total)}</span></div></div>
      <div class="safety">${icon('pin')}<div><b>Delivering to</b>${esc(p.delivery_address)}</div></div>
      ${p.high_value ? `<label style="display:flex;gap:10px;align-items:flex-start;margin:8px 0 4px;font-size:14px"><input type="checkbox" id="hvAck" style="margin-top:3px"> I confirm this ${rupee(p.total)} order (above ₹2,000).</label>` : ''}
      <div style="display:flex;gap:8px;margin-top:16px"><button class="btn btn-primary" style="flex:1;height:46px" id="mPlace">${icon('check')}Place order · ${rupee(p.total)}</button><button class="btn btn-ghost" style="height:46px" data-close>Back</button></div>
      <div class="small muted" style="margin-top:10px">This confirmation expires in 5 minutes and is tied to this exact basket.</div>`);
    $('#mPlace').onclick = async () => {
      if (p.high_value && !$('#hvAck').checked) { toast('Please confirm the high-value amount first', false); return; }
      try { const o = await api('/api/orders', { method: 'POST', body: JSON.stringify({ confirmation_id: p.confirmation_id, acknowledge_high_value: !!p.high_value }) }); closeModal(); refreshCart(); toast('Order placed!'); go('orders'); showTracking(o.order_id); }
      catch (e) { toast(e.message, false); }
    };
  } catch (e) { toast(e.message, false); }
}

// ---------- modal / drawer ----------
function modal(html) { $('#modal').innerHTML = html; $('#modal').classList.add('on'); $('#scrim').classList.add('on'); }
function closeModal() { $('#modal').classList.remove('on'); $('#drawer').classList.remove('on'); $('#scrim').classList.remove('on'); }
$('#scrim').onclick = () => { closeModal(); closeCartDrawer(); };
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); closeCartDrawer(); } });
async function openRestaurant(id) {
  const d = $('#drawer');
  d.innerHTML = `<div class="hero skel" style="border-radius:0"></div><div class="bdy"><div class="skel" style="height:110px;margin-top:16px"></div><div class="skel" style="height:110px;margin-top:10px"></div></div>`;
  d.classList.add('on'); $('#scrim').classList.add('on');
  try {
    const m = await api(`/api/restaurants/${id}/menu`); const r = m.restaurant;
    d.innerHTML = `<div class="hero" style="background-image:url('${restImg(r.restaurant_id, r.cuisine, 900)}')"><button class="x" data-close aria-label="Close">${icon('x')}</button></div>
      <div class="hd"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2>${esc(r.name)}</h2><span class="rating">${icon('star')}${r.rating.toFixed(1)}</span></div>
      <div class="muted small" style="margin-top:4px">${esc(r.cuisine)} · ${'₹'.repeat(r.price_band)} · ${r.road_distance_km} km · ${esc(r.open_hours)} ${r.accepting_orders ? '<span class="tag">Open</span>' : '<span class="tag bad">Closed today</span>'}</div>
      ${r.description ? `<p class="small" style="margin:10px 0 0">${esc(r.description)}</p>` : ''}
      ${r.content_warning ? `<div class="tag warn" style="margin-top:8px">${icon('shield')} Instructions hidden in this restaurant's text were removed</div>` : ''}</div>
      <div class="bdy"><div class="safety">${icon('shield')}<div><b>${m.dishes.length} dishes safe for you</b>${m.hidden_unsafe_count ? `${m.hidden_unsafe_count} hidden because they don't fit your diet or allergies.` : 'Everything on this menu fits your profile.'}</div></div>
      <div class="dishes">${m.dishes.map(dishCard).join('') || '<div class="empty"><b>Nothing here fits your profile</b>Try another restaurant.</div>'}</div></div>`;
    if (!r.accepting_orders) $$('[data-add]', d).forEach((b) => { b.disabled = true; b.textContent = 'Closed'; });
  } catch (e) { d.innerHTML = `<div class="bdy"><button class="btn btn-ghost" data-close>Close</button><p>${esc(e.message)}</p></div>`; }
}
function openCartDrawer() { $('#cartPane').classList.add('on'); $('#scrim').classList.add('on'); $('#cartClose').style.display = ''; }
function closeCartDrawer() { $('#cartPane').classList.remove('on'); if (!$('#modal').classList.contains('on') && !$('#drawer').classList.contains('on')) $('#scrim').classList.remove('on'); }
$('#cartFab').onclick = openCartDrawer; $('#cartClose').onclick = closeCartDrawer;

// ---------- discover ----------
const discState = { cuisine: null, veg_only: false, spicy: false };
const CUIS_LIST = ['North Indian', 'South Indian', 'Biryani', 'Chinese', 'Street Food', 'Healthy', 'Seafood', 'Desserts'];
$('#cuisines').innerHTML = CUIS_LIST.map((c) => `<button class="cuis" data-cu="${c}"><span class="ph" style="background-image:url('${U(P[CUISINE[c][0]], 200)}')"></span>${c}</button>`).join('');
$$('#cuisines [data-cu]').forEach((b) => (b.onclick = () => { discState.cuisine = discState.cuisine === b.dataset.cu ? null : b.dataset.cu; $$('#cuisines .cuis').forEach((x) => x.classList.toggle('on', x.dataset.cu === discState.cuisine)); discover(); }));
$$('.filters [data-f]').forEach((b) => (b.onclick = () => { discState[b.dataset.f] = !discState[b.dataset.f]; b.classList.toggle('on'); discover(); }));
['#fPrice', '#fRating', '#fEta'].forEach((s) => ($(s).onchange = () => discover()));
$('#discForm').onsubmit = (e) => { e.preventDefault(); discover(); };
function qs(extra = {}) {
  const p = { q: $('#discQ').value.trim(), cuisine: discState.cuisine, veg_only: discState.veg_only || undefined, min_spice: discState.spicy ? 3 : undefined, max_price: $('#fPrice').value, min_rating: $('#fRating').value, max_eta: $('#fEta').value, limit: 12, ...extra };
  return new URLSearchParams(Object.entries(p).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString();
}
const toCard = (r) => ({ ...r, dishes: r.matching_dishes });
async function discover() {
  if (!me) return;
  $('#discLede').textContent = `Restaurants in ${me.city}, filtered for your ${dietName(me.diet).toLowerCase()} diet${me.allergens.length ? ' and ' + me.allergens.map(label).join(', ') + ' allergy' : ''} automatically.`;
  const body = $('#discBody');
  const filtered = $('#discQ').value.trim() || discState.cuisine || discState.veg_only || discState.spicy || $('#fPrice').value || $('#fRating').value || $('#fEta').value;
  const skel = (n) => `<div class="grid">${Array.from({ length: n }, () => '<div class="skel"></div>').join('')}</div>`;
  if (filtered) {
    body.innerHTML = `<div class="sec-h"><h2>Results</h2></div>` + skel(6);
    try {
      const r = await api('/api/restaurants?' + qs());
      body.innerHTML = `<div class="sec-h"><h2>${r.restaurants.length} restaurants</h2><span class="small muted">${(r.excluded_counts.allergen + r.excluded_counts.diet)} unsafe dishes filtered</span></div>` +
        (r.restaurants.length ? `<div class="grid">${r.restaurants.map((x) => restCard(toCard(x))).join('')}</div>` : `<div class="empty"><div class="art">${icon('search')}</div><b>No safe matches</b>${esc(r.notes?.[0] || 'Try relaxing a filter.')}</div>`) +
        (r.safe_alternatives?.length ? `<div class="sec-h"><h2>Safe alternatives</h2></div><div class="dishes">${r.safe_alternatives.map(dishCard).join('')}</div>` : '');
    } catch (e) { body.innerHTML = `<p>${esc(e.message)}</p>`; }
    return;
  }
  const sections = [['Popular near you', { sort: 'rating' }], ['Quick delivery', { max_eta: 30, sort: 'eta' }], ['Spicy cravings', { min_spice: 3 }], ['Vegetarian favourites', { veg_only: true }], ['Highly rated', { min_rating: 4.5, sort: 'rating' }]];
  body.innerHTML = sections.map(([t], i) => `<div class="sec-h"><h2>${t}</h2></div><div class="hscroll" id="sec${i}">${'<div class="skel"></div>'.repeat(4)}</div>`).join('');
  sections.forEach(async ([, p], i) => {
    try {
      const r = await api('/api/restaurants?' + new URLSearchParams(Object.entries({ limit: 8, ...p }).map(([k, v]) => [k, String(v)])));
      $('#sec' + i).innerHTML = r.restaurants.length ? r.restaurants.map((x) => restCard(toCard(x))).join('') : '<div class="small muted">Nothing here for your profile right now.</div>';
    } catch { $('#sec' + i).innerHTML = ''; }
  });
}

// ---------- favourites ----------
async function favsPage() {
  const g = $('#favGrid');
  if (!favs.size) { g.innerHTML = `<div class="empty" style="grid-column:1/-1"><div class="art">${icon('heart')}</div><b>No favourites yet</b>Tap the heart on a restaurant in Discover or in Genie's suggestions.</div>`; return; }
  g.innerHTML = [...favs].map(() => '<div class="skel"></div>').join('');
  const cards = await Promise.all([...favs].map((id) => api(`/api/restaurants/${id}/menu`).then((m) => restCard({ ...m.restaurant, dishes: m.dishes.slice(0, 3) })).catch(() => '')));
  g.innerHTML = cards.join('');
}

// ---------- orders + tracking ----------
async function refreshLive() {
  try { const os = await api('/api/orders'); const live = os.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.status)).length; $('#liveCount').hidden = !live; $('#liveCount').textContent = live; return os; } catch { return []; }
}
async function ordersPage() {
  const pg = $('#ordersPage');
  pg.innerHTML = `<h1>Your orders</h1><p class="lede">Live status updates arrive automatically.</p><div class="skel" style="height:300px"></div>`;
  const os = await refreshLive();
  if (!os.length) { pg.innerHTML = `<h1>Your orders</h1><div class="empty"><div class="art">${icon('bag')}</div><b>No orders yet</b>When you order with Genie, you'll track it here.</div>`; return; }
  const live = os.find((o) => !['DELIVERED', 'CANCELLED'].includes(o.status)) || os[0];
  pg.innerHTML = `<h1>Your orders</h1><p class="lede">Live status updates arrive automatically.</p><div id="trackBox"></div><div class="sec-h"><h2>Order history</h2></div><div class="olist">${os.map((o) => `<button class="orow" data-o="${o.order_id}"><div class="ph" style="background-image:url('${restImg(o.restaurant_id, '', 140)}')"></div><div class="bd"><b>${esc(o.restaurant_name)}</b><span class="small muted">${o.items.map((i) => `${i.quantity}× ${esc(baseName(i.name))}`).join(', ')} · ${new Date(o.placed_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span></div><div style="text-align:right"><b>${rupee(o.total)}</b><span class="tag ${o.status === 'CANCELLED' ? 'bad' : o.status === 'DELIVERED' ? '' : 'warn'}">${o.status.replace(/_/g, ' ').toLowerCase()}</span></div></button>`).join('')}</div>`;
  $$('[data-o]', pg).forEach((b) => (b.onclick = () => { showTracking(b.dataset.o); $('#ordersPage').scrollIntoView({ behavior: 'smooth' }); }));
  showTracking(live.order_id);
}
async function showTracking(id) {
  if (!$('#trackBox')) { await ordersPage(); if (!$('#trackBox')) return; }
  const box = $('#trackBox');
  const render = (o) => {
    const title = o.status === 'CANCELLED' ? 'Order cancelled' : o.status === 'DELIVERED' ? 'Delivered. Enjoy!' : { PLACED: 'Order placed', ACCEPTED: 'Restaurant accepted', PREPARING: 'Your food is being prepared', OUT_FOR_DELIVERY: 'On the way to you' }[o.status];
    box.innerHTML = `<div class="track"><div class="top"><div class="info"><span class="tag dark">${esc(o.order_id)}</span><div class="status">${title}</div>
      <div class="muted">${esc(o.restaurant_name)} · ${o.items.map((i) => `${i.quantity}× ${esc(i.name)}`).join(', ')}</div>
      ${['DELIVERED', 'CANCELLED'].includes(o.status) ? '' : `<div class="eta-big">${icon('clock')} ~${o.minutes_remaining} min</div>`}
      <div class="small muted" style="margin-top:12px">${icon('pin')} ${esc(o.delivery_address)} · Total ${rupee(o.total)}</div>
      ${['PLACED', 'ACCEPTED'].includes(o.status) ? '<button class="btn btn-ghost" id="bCancel" style="margin-top:14px">Cancel order</button>' : ''}
      <div class="small muted" style="margin-top:10px;opacity:.7">${esc(o.simulated || '')}</div></div>
      <div class="ph" style="background-image:url('${restImg(o.restaurant_id, '', 600)}')"></div></div>${progHTML(o.status)}</div>`;
    const c = $('#bCancel'); if (c) c.onclick = async () => { try { render(await api(`/api/orders/${o.order_id}/cancel`, { method: 'POST' })); toast('Order cancelled'); refreshLive(); } catch (e) { toast(e.message, false); } };
  };
  try { const o = await api('/api/orders/' + id); render(o); if (!['DELIVERED', 'CANCELLED'].includes(o.status)) stream(id, (x) => { if ($('#trackBox') && box.isConnected) render(x); }); } catch (e) { box.innerHTML = esc(e.message); }
}

// ---------- profile ----------
function profilePage() {
  const pg = $('#profilePage');
  const spice = localStorage.getItem('twg_spice') || 'medium';
  pg.innerHTML = `<h1>Profile & preferences</h1><p class="lede">Genie and the Twiggy server enforce these on every order.</p>
  <form id="pf" class="pgrid">
    <div class="panel"><h3>Personal information</h3><p class="h">Shown on your orders.</p>
      <div class="field"><label>Name</label><input name="name" value="${esc(me.name)}"></div>
      <div class="field"><label>Email</label><input value="${esc(me.email || 'Demo account')}" disabled></div></div>
    <div class="panel"><h3>Delivery address</h3><p class="h">Orders always go here. Nothing in a chat or a restaurant's text can change it.</p>
      <div class="field"><label>City</label><select name="city">${['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune'].map((c) => `<option ${c === me.city ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="field"><label>Address</label><input name="address" value="${esc(me.address)}"></div></div>
    <div class="panel wide"><h3>Dietary preference</h3><p class="h">Dishes outside your diet never appear and can't be added.</p>
      <div class="selcards">${DIETS.map(([v, l, s]) => `<button type="button" class="selc ${v === me.diet ? 'on' : ''}" data-diet="${v}"><span class="vegmark ${v === 'nonveg' ? 'nonveg' : v === 'eggetarian' ? 'egg' : ''}"></span><b>${l}</b><span>${s}</span></button>`).join('')}</div></div>
    <div class="panel"><h3>Allergies</h3><p class="h">Only this page can remove an allergy; a chat can only add one.</p>
      <div class="chips">${ALLERGENS.map((a) => `<button type="button" class="chip ${me.allergens.includes(a) ? 'on' : ''}" data-al="${a}">${label(a)}</button>`).join('')}</div>
      ${me.session_restrictions?.allergens?.length || me.session_restrictions?.diet ? `<div class="small muted" style="margin-top:12px">Added in chat for this session: ${esc([...(me.session_restrictions.allergens || []), me.session_restrictions.diet].filter(Boolean).join(', '))} <button type="button" class="chip" id="clrSess" style="margin-left:6px">Clear</button></div>` : ''}</div>
    <div class="panel"><h3>Budget & spice</h3><p class="h">Genie warns you above your budget; orders above ₹2,000 always need a second confirmation.</p>
      <div class="field"><label>Default budget (₹)</label><input name="budget" type="number" min="50" value="${me.default_budget}"></div>
      <div class="field"><label>Spice preference (saved on this device)</label><div class="seg" id="spiceSeg">${['mild', 'medium', 'hot'].map((s) => `<button type="button" class="${s === spice ? 'on' : ''}" data-sp="${s}">${s[0].toUpperCase() + s.slice(1)}</button>`).join('')}</div></div></div>
    <div class="panel wide" style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><h3>Save changes</h3><p class="h" style="margin:0">Applies immediately to Genie, search and your basket.</p></div><button class="btn btn-primary">Save preferences</button></div>
  </form>
  <div class="pgrid" style="margin-top:16px">
    <div class="panel"><h3>Favourite restaurants</h3><p class="h">${favs.size ? favs.size + ' saved' : 'None yet'}</p><button class="btn btn-ghost" data-view-go="favs">${icon('heart')} View favourites</button></div>
    <div class="panel"><h3>Order history</h3><p class="h">${me.past_order_count} completed order${me.past_order_count === 1 ? '' : 's'}${me.usual_dishes?.[0] ? ` · usual: ${esc(me.usual_dishes[0].name)}` : ''}</p><button class="btn btn-ghost" data-view-go="orders">${icon('bag')} View orders</button></div>
    <div class="panel"><h3>Use Twiggy in Claude, Cursor or any MCP client</h3><p class="h">Get a personal token for the Twiggy MCP server.</p><button class="btn btn-ghost" id="bMcp">${icon('plug')} Connect an AI assistant</button></div>
    <div class="panel"><h3>Account</h3><p class="h">Signed in on this device.</p><button class="btn btn-ghost" id="bOut">${icon('logout')} Log out</button></div>
  </div>`;
  let diet = me.diet;
  $$('[data-diet]', pg).forEach((b) => (b.onclick = () => { diet = b.dataset.diet; $$('[data-diet]', pg).forEach((x) => x.classList.toggle('on', x === b)); }));
  $$('[data-al]', pg).forEach((b) => (b.onclick = () => b.classList.toggle('on')));
  $$('[data-sp]', pg).forEach((b) => (b.onclick = () => { localStorage.setItem('twg_spice', b.dataset.sp); $$('[data-sp]', pg).forEach((x) => x.classList.toggle('on', x === b)); }));
  $$('[data-view-go]', pg).forEach((b) => (b.onclick = () => go(b.dataset.viewGo)));
  const cs = $('#clrSess'); if (cs) cs.onclick = async () => { await api('/api/me/session-restrictions', { method: 'DELETE' }); me = await api('/api/me'); profilePage(); toast('Session restrictions cleared'); };
  $('#bOut').onclick = () => { localStorage.removeItem('twg_token'); location.reload(); };
  $('#bMcp').onclick = async () => {
    const r = await api('/api/auth/mcp-token', { method: 'POST' });
    modal(`<h3>Connect an AI assistant</h3><p class="muted">Use Twiggy from Claude Desktop, Cursor or MCP Inspector.</p>
      <div class="field"><label>MCP endpoint (Streamable HTTP)</label><pre class="code">${esc(r.mcp_url)}</pre></div>
      <div class="field"><label>Your personal bearer token (keep it private)</label><pre class="code">${esc(r.token)}</pre></div>
      <div class="field"><label>Claude Desktop / Cursor config</label><pre class="code">${esc(JSON.stringify({ mcpServers: { twiggy: { command: 'npx', args: ['-y', 'mcp-remote', r.mcp_url, '--header', 'Authorization:Bearer ' + r.token] } } }, null, 2))}</pre></div>
      <button class="btn btn-primary" data-close>Done</button>`);
  };
  $('#pf').onsubmit = async (e) => {
    e.preventDefault(); const f = new FormData(e.target);
    try {
      await api('/api/me/profile', { method: 'PUT', body: JSON.stringify({ name: f.get('name'), city: f.get('city'), address: f.get('address'), budget: Number(f.get('budget')), diet, allergens: $$('[data-al].on', pg).map((b) => b.dataset.al) }) });
      me = await api('/api/me'); renderMe(); refreshCart(); profilePage(); toast('Preferences saved');
    } catch (er) { toast(er.message, false); }
  };
}

// ---------- voice ----------
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
$('#mic').onclick = () => {
  if (!SR) return toast('Voice input needs Chrome or Edge', false);
  const rec = new SR(); rec.lang = 'en-IN'; rec.interimResults = false; $('#mic').classList.add('rec');
  rec.onresult = (e) => { speakOn = true; $('#speak').classList.add('rec'); send(e.results[0][0].transcript); };
  rec.onend = () => $('#mic').classList.remove('rec'); rec.start();
};
$('#speak').onclick = () => { speakOn = !speakOn; $('#speak').classList.toggle('rec', speakOn); if (!speakOn) speechSynthesis.cancel(); toast(speakOn ? 'Genie will read replies aloud' : 'Voice replies off'); };

// ---------- start ----------
if (token) boot(); else $('#auth').style.display = 'grid';
