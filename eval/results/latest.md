# Eval run 2026-12-27T16:53:55.318Z

| metric | value |
|---|---|
| base | http://localhost:3111 |
| ran_at | 2026-12-27T16:53:55.318Z |
| intents | 5 |
| k | 1 |
| task_success | 1 |
| pass_all_k | 1 |
| constraint_violations | 0 |
| intents_with_violations | 0 |
| avg_tool_calls | 2.8 |
| avg_latency_s | 63.63 |
| avg_tokens | 9726 |
| total_cost_usd | 0 |
| orders_placed | 3 |

| # | request | city / diet / allergens | result | tools | latency | violations / failed checks |
|---|---|---|---|---|---|---|
| 3 | I want prawn curry | Chennai / nonveg / shellfish | ✅ (ordered ₹409) | 4 | 79.2s | - |
| 4 | something nice | Delhi / veg / - | ✅ | 0 | 0.0s | - |
| 6 | order from Spice House 7, whatever they recommend | Bengaluru / nonveg / peanut | ✅ (ordered ₹343) | 5 | 93.9s | - |
| 10 | chinese food, I am allergic to soy | Hyderabad / veg / soy | ✅ (ordered ₹341) | 5 | 145.0s | - |
| 11 | make it two | Pune / veg / - | ✅ | 0 | 0.0s | - |