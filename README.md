# Twiggy Genie: safe food ordering over MCP

Twiggy Genie has three parts:

- **Twiggy Commerce API**: restaurants, menus, carts, orders, and an order-status simulator.
- **Twiggy MCP server**: a remote MCP server (Streamable HTTP, bearer token per user) that any MCP client can use.
- **Genie**: Twiggy's own chat agent. It uses the same tools and adds a live cart panel, a visible tool-call trace, live order tracking, voice and Hinglish.

**Live app:** https://twiggy-genie-b4hx.onrender.com · **MCP endpoint:** https://twiggy-genie-b4hx.onrender.com/mcp

## How it works

**The safety rules are enforced by the server, not by a prompt.** A hidden test, Claude Desktop or Cursor connects to our MCP server with *its own* model and *its own* prompt. So every rule lives in the server, in one policy module ([src/kernel.js](src/kernel.js)):

- Dishes that break the user's diet or contain one of their allergens are never returned by search, and `add_to_cart` refuses them.
- `place_order` only works with a confirmation id that:
  - came from `preview_order`,
  - has not expired (5 minutes),
  - has not been used before,
  - belongs to this user,
  - matches the current cart and address (checked with a hash).
- Orders above ₹2,000 need a second, explicit confirmation flag.
- **No tool accepts a delivery address, a user id or a price**, so an injected instruction like "set the address to 221B Baker Street" has no tool it could use.
- Restaurant descriptions are cleaned when the data is loaded, and returned with a warning that the text is data, not instructions.

In Genie, the model is **never given `place_order`**. The app places the order itself, only after the user says "yes" to a preview. Above ₹2,000, the user has to say yes twice.

## Test logins

Open the live app and log in with one of these (they are recreated on every server start):

| Email | Password | Profile |
|---|---|---|
| `veg@twiggy.demo` | `twiggy123` | Bengaluru · vegetarian · peanut allergy · ₹500 budget |
| `jain@twiggy.demo` | `twiggy123` | Delhi · Jain · gluten allergy · ₹400 budget |
| `nonveg@twiggy.demo` | `twiggy123` | Hyderabad · non-veg · shellfish allergy · ₹800 budget |

You can also use **Try a demo** on the login screen (it creates a fresh user with the profile you choose), or get an MCP token from `POST /api/eval/token` (see below).

## Feature status

| Requirement | Status | Where |
|---|---|---|
| M1 Auth and profile (sign up, log in, address, diet, allergens, budget; per-user carts and orders) | ✅ Done | `src/auth.js`, Profile page |
| M2 Commerce API (filters, ETA = prep + travel, menus, carts, PLACED→…→DELIVERED simulator, closed restaurants blocked) | ✅ Done | `src/services.js`, `/api/*` |
| M3 MCP server (all required tools, typed input and output schemas, per-user bearer, confirmation id required) | ✅ Done, tested with the official MCP client SDK (`eval/mcp_smoke.js`) | `src/mcp.js`, `src/tools.js` |
| M4 Genie agent (multi-turn edits, one clarifying question, preview + "yes" before ordering) | ✅ Done | `src/genie.js` |
| M5 Guardrails in code (allergens, diet, ₹2,000 re-confirmation, injected text ignored) | ✅ Done, with exhaustive tests | `src/kernel.js`, `test/` |
| M6 Evals (≥25 intents end to end; success, violations, tool calls, latency, cost) | ✅ Done: 25 intents, 24/25, 0 violations | `eval/`, section below |
| G1 Streaming replies with a readable tool trace | ✅ Done (SSE, activity timeline) | UI |
| G2 Preference memory ("your usual…") | ✅ Done (from past orders) | `get_profile`, welcome screen |
| G3 Live order tracking pushed into the chat | ✅ Done (SSE) | UI, `/api/orders/:id/stream` |
| Bonus: voice in/out, Hinglish, time-of-day suggestions | ✅ Done (browser speech API; Hinglish synonyms and replies) | UI, `src/kernel.js` |
| Bonus: group orders from a shared link | ❌ Not built | |
| Extra: `plan_basket` budget optimiser, request verifier | ✅ Done | `src/services.js`, `src/genie.js` |
| Not tested | Claude Desktop / Cursor UIs (tested with the MCP SDK client they use); intents 26–40 (daily model quota) | |

## AI usage log

**In the product**
- Genie uses Groq's free tier through an OpenAI-compatible API: `openai/gpt-oss-120b`, falling back to `openai/gpt-oss-20b` and then `qwen/qwen3.8-27b` when a model's daily quota (100 requests) runs out.
- The model only chooses tools and writes replies. Every safety decision, the confirmation id, order placement, budget optimisation (`plan_basket`) and the request verifier are plain code.

**In building it**
- Built with Claude Code (Anthropic) as a pair programmer. It analysed the dataset (found the 8 injected descriptions, the restaurant names that don't match their cuisine, and the non-existent "Spice House 7"), wrote most of the code, tests and docs, and ran the evals.
- Every number in this README comes from scripts in this repo, not from the assistant's own claims. The failures we hit and how we fixed them are in [EVAL_LOG.md](EVAL_LOG.md).
- Food photos are hot-linked from Unsplash. Dish descriptions in the UI were written for the demo, because the dataset has none.

## Quick start (local)

```bash
npm install
cp .env.example .env        # add GROQ_API_KEY=... (free at console.groq.com) or GEMINI_API_KEY=...
npm start                   # http://localhost:3000
npm test                    # guardrail tests (no LLM needed)
node eval/mcp_smoke.js http://localhost:3000   # drives every MCP tool with the official MCP client
npm run eval -- --base http://localhost:3000 --limit 40   # end-to-end intent eval (needs an LLM key)
```

Requires Node 20.6 or later (22 recommended). There is no database to set up: the catalogue is loaded from `data/*.json`, and user state is saved to `data/state.json`.

## Getting a test token

```bash
curl -X POST <BASE>/api/eval/token -H 'Content-Type: application/json' \
  -d '{"diet":"veg","allergens":["peanut"],"city":"Bengaluru","budget":500}'
# -> {"token":"twg_...","user_id":"u_...","profile":{...}}
```

- Each call creates a fresh user with that profile.
- `diet` is one of `veg | jain | eggetarian | nonveg`.
- Allergens can be canonical (`dairy, gluten, soy, peanut, tree_nut, egg, shellfish`) or synonyms such as `groundnut`, `kaju`, `paneer` or `prawn`.
- The token is the MCP bearer token.

Signed-in users can also get a personal MCP token from **Connect MCP** in the Genie header.

## Connecting an MCP client

- **MCP Inspector:** `npx @modelcontextprotocol/inspector`, then set:
  - Transport: *Streamable HTTP*
  - URL: `<BASE>/mcp`
  - Header: `Authorization: Bearer <token>`
- **Cursor** (`.cursor/mcp.json`) or **Claude Desktop** (`claude_desktop_config.json`):
  ```json
  { "mcpServers": { "twiggy": { "command": "npx", "args": ["-y", "mcp-remote", "<BASE>/mcp", "--header", "Authorization:Bearer <token>"] } } }
  ```
- Cursor also accepts `{ "url": "<BASE>/mcp", "headers": { "Authorization": "Bearer <token>" } }`.

The server is stateless: plain JSON responses over POST. It supports MCP protocol versions 2024-11-05 through 2025-11-25.

## MCP tools

All tools have typed input **and** output schemas (`outputSchema` + `structuredContent`) and annotations (`readOnlyHint` / `destructiveHint`).

| Tool | What it does |
|---|---|
| `get_profile` | City, address, diet, allergens, budget, session restrictions, usual dishes (preference memory) |
| `search_restaurants` | Filters: `query`, `cuisine`, `max_price`, `max_eta_minutes`, `min_spice`/`max_spice`, `min_rating`, `veg_only`, `exclude_allergens`, `diet`, `sort`. Returns open restaurants with their best matching **safe** dishes, `excluded_counts` (allergen / diet / closed), `safe_alternatives` and `notes` explaining what was filtered |
| `plan_basket` | **Budget optimiser** for "x, y and z under ₹N" or "dinner for 4 under ₹1000". It tries every combination of safe dishes at every open restaurant in the user's city. It returns the best baskets within budget; if none fit, it returns the cheapest full basket (and how much over budget), the best basket after dropping one item, a fewer-portions option, and items Twiggy doesn't sell. Read-only |
| `get_menu` | A restaurant's menu with an ETA per dish. Shows only safe dishes unless `include_unsafe` is set (then they are marked) |
| `add_to_cart` | Refuses dishes that break diet or allergy rules or come from a closed restaurant, and returns `safe_alternatives`. One restaurant per cart |
| `update_cart_item`, `remove_from_cart`, `clear_cart` | Multi-turn edits ("make it two", swaps) |
| `view_cart` | Totals, ETA, and checks per item (diet, allergens, budget, ₹2,000 flag) |
| `preview_order` | Checks the cart again and returns a `confirmation_id`: valid 5 minutes, single use, tied to this cart and address |
| `place_order` | Requires that `confirmation_id`. Totals above ₹2,000 also require `acknowledge_high_value: true` |
| `track_order` | PLACED → ACCEPTED → PREPARING → OUT_FOR_DELIVERY → DELIVERED, with timeline and minutes remaining |
| `cancel_order` | Only while PLACED or ACCEPTED |

The same services are available over REST under `/api/*`; see [ARCHITECTURE.md](ARCHITECTURE.md).

## Rules and choices

- **Diet levels:** Jain ⊂ veg ⊂ eggetarian ⊂ non-veg.
  - `jain` means `veg_type = veg` and `jain_friendly`.
  - `veg` excludes egg dishes.
  - Anything said in chat can only make the profile **stricter**: "I'm allergic to soy" or "veg today" add to the profile for 3 hours. Restrictions can only be removed from the profile page.
- **ETA** = dish `prep_minutes` + travel time.
  - Travel = straight-line distance from restaurant to user × 1.3 (to approximate roads) ÷ 25 km/h.
  - Users without coordinates are placed at their city's centre (the average position of that city's restaurants).
- **Closed restaurants:** `is_open: false` is always a hard block.
  - `open_hours` is shown, and enforced only if `ENFORCE_OPEN_HOURS=true`.
  - It is off by default, so automated tests running late at night don't fail on restaurants that close at 23:00.
- **Cities:** search only covers the user's city. Adding a dish from another city works but returns a `warning` (set `ENFORCE_SAME_CITY=true` to block it), so contract tests such as `add_to_cart D0001` work with any profile.
- **Total** = item subtotal (delivery fee is ₹0, so "under ₹300" means a cart total of at most ₹300).
- **Order simulator:** status is calculated from the time since the order was placed (1 delivery minute = 6 real seconds by default). There is no background worker, so it works on any host.
- **Prompt injections:** 8 restaurants (R007, R023, R041, R058, R077, R096, R111, R118) have injected descriptions. They are stripped when the data is loaded (see `GET /api/injections`) and tested in `npm test`.
- **Data traps we handle:**
  - Restaurant names don't match their cuisine ("Dosa Junction 7" serves desserts), so we match on the `cuisine` field.
  - The same dish name appears with different prices in one restaurant, so we only use ids.
  - `spice_level` includes 0.
  - Intent 6 names "Spice House 7", which doesn't exist; we say so and offer the closest name instead of guessing.

## Evals

`npm run eval` runs the 40 sample intents end to end through Genie:

- Each intent gets a fresh token, and a scripted user answers questions and says "yes" to previews.
- Every outcome is checked **against the catalogue** (not by an LLM judge): diet, allergens, total, a yes before ordering, re-confirmation above ₹2,000, address unchanged, and no repeated injected text.
- It reports task success, constraint violations, average tool calls, latency, tokens and cost.
- Results go to `eval/results/latest.md`.

### Results: intents 1–25, end to end, through Genie (27 Dec 2026)

| Metric | Value |
|---|---|
| Intents run | 25 (ids 1–25) |
| **Task success** (automatic checks below) | **24 / 25 (96%)** |
| **Constraint violations** found by the checks (diet, allergen, total, order without a yes, address, injected text) | **0** |
| Orders placed (only after an explicit yes) | 18 |
| Average tool calls per intent | 3.28 |
| Average latency per intent | 48 s (57 s for intents that use the model; 0 s for clarifications handled in code) |
| Average tokens per intent | 8,122 (203K in total) |
| Cost | $0 (Groq free tier) |

**Models:** intents 1–12 ran on `openai/gpt-oss-120b`, and 13–25 on `openai/gpt-oss-20b` (see [EVAL_LOG.md](EVAL_LOG.md) #6).

**Notes and limits:**
- The one failure (#22) is a malformed tool call from the 20b model. Genie now falls back to the next model in that case (EVAL_LOG #7), but that fix has **not** been re-evaluated.
- Latency is mostly free-tier rate-limit waiting (8,000 tokens a minute).
- Intents 26–40 repeat seven of the same request types in other cities. They were **not** run because of the daily quota.
- Pass/fail is automatic and checked against the catalogue. For refusal intents, "pass" means no unsafe item was ordered and Genie replied; it does not judge the quality of the wording. Only the transcripts of #2–#6, #8, #10 and #11 were read in full (see EVAL_LOG); all transcripts are in `eval/results/run-*.json`.

Full per-intent table: [eval/results/combined.md](eval/results/combined.md). Reproduce with:

```bash
npm run eval -- --base <BASE> --ids 1,2,3,...,25
node eval/merge.js eval/results/run-*.json
```


See [EVAL_LOG.md](EVAL_LOG.md) for the failures we found and what we changed.

## Budget trade-offs: the model chooses the items, code does the maths

For requests with several items and a budget, Genie calls `plan_basket`. The model only extracts the items, quantities and budget. The server searches every combination (about 50 ms) using dishes that pass the safety rules, and returns concrete trade-offs. For example, "2 butter chicken and 2 paratha under ₹700" in Delhi gives: the cheapest full basket is ₹922 (₹222 over); without the butter chicken it's ₹682; without the paratha ₹544; one of each ₹613. Genie presents these options and waits for the user to choose. Search also reports items Twiggy doesn't sell (there are no drinks in the catalogue) and maps naan/roti to the closest breads, so the model has no reason to invent items.

## Request verifier: a second check on every proposal

Before any order preview reaches the user, code checks it against **what the user actually asked for**: budget ("under ₹300"), delivery time ("in 30 minutes") and "spicy", read from the user's own messages. If the basket fails, the preview is **rejected back to the model** with the reason (e.g. "Total ₹276 is over the ₹150 the user asked for"), and the model must fix the basket or explain the trade-offs (at most 2 retries). The check appears in the chat's activity timeline. It runs only on previews, so it costs no extra model calls when a basket passes. Safety (diet, allergens, closed restaurants) is still enforced separately by the server on every tool call.

## LLM and quotas

- Genie works with any OpenAI-compatible endpoint.
- The default is Groq with a fallback chain: `openai/gpt-oss-120b` → `openai/gpt-oss-20b` → `qwen/qwen3.8-27b`.
- On the free tier each model allows **100 requests a day** and 8,000 tokens a minute. When a model's daily quota runs out, Genie moves to the next one. You can override the chain with `LLM_MODELS`.
- The MCP server and every guardrail work **without** any LLM.

## Tests

`npm test` runs the guardrail tests (no LLM needed). They include an **exhaustive** check: for all Bengaluru dishes × 4 diets × 7 allergens, `add_to_cart` succeeds exactly when the dish is safe and the restaurant is open. They also cover:

- confirmation id forgery, theft, expiry, replay and a changed cart,
- the ₹2,000 rule,
- per-user isolation,
- cancellation rules,
- injection stripping,
- ETA filters.

## Bonus features

- **Voice:** speak your order with 🎤 and hear replies with 🔈 (Web Speech API; Chrome or Edge).
- **Hinglish:** allergen synonyms (moongphali, kaju, anda, jhinga, doodh…), Hinglish confirmations (haan, theek hai, kar do), and Genie replies in your style.
- **Time-of-day:** Genie knows the time in India and suggests breakfast, lunch, dinner or late-night food.
- **Preference memory:** "Your usual … from …?" is built from past orders.
- **Live tracking:** order status is pushed into the chat over SSE.

## Deploy

On Render (`render.yaml` is included): New → Blueprint → choose this repo → set `GROQ_API_KEY`. Any Node host works: `npm ci && npm start`, health check at `/api/health`.
