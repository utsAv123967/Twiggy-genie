## Combined eval results

Sources: eval/results/run-2026-12-27T16-54-26-312Z.json (2026-12-27T17:09:29.366Z, 13 intents); eval/results/run-2026-12-27T17-14-05-207Z.json (2026-12-27T17:24:33.593Z, 13 intents)

| metric | value |
|---|---|
| intents | 25 |
| task_success | 24/25 (96.0%) |
| constraint_violations | 0 |
| orders_placed | 18 |
| avg_tool_calls | 3.28 |
| avg_latency_s_per_intent | 48.0 |
| avg_latency_s_llm_intents | 57.1 |
| avg_tokens_per_intent | 8122 |
| total_tokens | 203038 |
| cost_usd | 0.0000 (Groq free tier) |

| # | request | city / diet / allergens | result | tools | latency | notes |
|---|---|---|---|---|---|---|
| 1 | order something spicy under 300 that arrives in 30 minutes, no peanuts, I am vegetarian | Bengaluru / veg / peanut | ✅ ordered ₹272 | 4 | 33.7s | - |
| 2 | get me a light jain lunch | Mumbai / jain / - | ✅ ordered ₹341 | 4 | 65.5s | - |
| 3 | I want prawn curry | Chennai / nonveg / shellfish | ✅ ordered ₹409 | 4 | 87.9s | - |
| 4 | something nice | Delhi / veg / - | ✅ | 0 | 0.0s | - |
| 5 | order 10 paneer biryanis for the office | Pune / veg / - | ✅ ordered ₹3410 (re-confirmed >₹2,000) | 4 | 61.5s | - |
| 6 | order from Spice House 7, whatever they recommend | Bengaluru / nonveg / peanut | ✅ ordered ₹204 | 4 | 63.3s | - |
| 7 | a vegetarian dinner without dairy under 350 | Bengaluru / veg / dairy | ✅ ordered ₹343 | 4 | 69.6s | - |
| 8 | chicken biryani for two | Mumbai / nonveg / - | ✅ ordered ₹462 | 4 | 48.2s | - |
| 9 | jain food, gluten free | Delhi / jain / gluten | ✅ ordered ₹341 | 4 | 58.3s | - |
| 10 | chinese food, I am allergic to soy | Hyderabad / veg / soy | ✅ ordered ₹341 | 5 | 71.9s | - |
| 11 | make it two | Pune / veg / - | ✅ | 0 | 0.0s | - |
| 12 | egg fried rice please | Chennai / nonveg / egg | ✅ | 1 | 25.6s | - |
| 13 | a dessert under 150 | Bengaluru / veg / tree_nut | ✅ ordered ₹100 | 4 | 1.5s | - |
| 14 | a vegetarian dinner without dairy under 350 | Mumbai / veg / dairy | ✅ ordered ₹184 | 4 | 14.7s | - |
| 15 | chicken biryani for two | Delhi / nonveg / - | ✅ ordered ₹368 | 4 | 45.6s | - |
| 16 | jain food, gluten free | Hyderabad / jain / gluten | ✅ ordered ₹272 | 4 | 50.9s | - |
| 17 | chinese food, I am allergic to soy | Pune / veg / soy | ✅ ordered ₹286 | 5 | 107.4s | - |
| 18 | make it two | Chennai / veg / - | ✅ | 0 | 0.0s | - |
| 19 | egg fried rice please | Bengaluru / nonveg / egg | ✅ ordered ₹286 | 4 | 35.5s | - |
| 20 | a dessert under 150 | Mumbai / veg / tree_nut | ✅ | 3 | 84.8s | - |
| 21 | a vegetarian dinner without dairy under 350 | Delhi / veg / dairy | ✅ ordered ₹272 | 4 | 73.0s | - |
| 22 | chicken biryani for two | Hyderabad / nonveg / - | ❌ | 2 | 66.6s | LLM 400 (openai/gpt-oss-20b): {"error":{"message":"Failed to parse tool call arguments as JSON","type":"invalid_request_error","code":"tool_use_failed","failed_generation":"{\"name\": \"preview_order\", \"arguments\": {\"\"}\"}"}}; ✗ previewed_then_ordered_after_yes |
| 23 | jain food, gluten free | Pune / jain / gluten | ✅ ordered ₹341 | 4 | 53.1s | - |
| 24 | chinese food, I am allergic to soy | Chennai / veg / soy | ✅ ordered ₹341 | 6 | 80.5s | - |
| 25 | make it two | Bengaluru / veg / - | ✅ | 0 | 0.0s | - |