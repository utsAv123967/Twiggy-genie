# Twiggy Genie: safe food ordering over MCP

Twiggy Genie has three parts:

- **Twiggy Commerce API**: restaurants, menus, carts, orders, and an order-status simulator.
- **Twiggy MCP server**: a remote MCP server (Streamable HTTP, bearer token per user) that any MCP client can use.
- **Genie**: Twiggy's own chat agent. It uses the same tools and adds a live cart panel, a visible tool-call trace, live order tracking, voice and Hinglish.

**Live app:** `<DEPLOYED_URL>` · **MCP endpoint:** `<DEPLOYED_URL>/mcp`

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

<!-- EVAL_RESULTS -->

See [EVAL_LOG.md](EVAL_LOG.md) for the failures we found and what we changed.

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
