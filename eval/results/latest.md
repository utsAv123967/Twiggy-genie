# Eval run 2026-12-27T16:56:07.600Z

| metric | value |
|---|---|
| base | http://localhost:3111 |
| ran_at | 2026-12-27T16:56:07.600Z |
| intents | 2 |
| k | 1 |
| task_success | 1 |
| pass_all_k | 1 |
| constraint_violations | 0 |
| intents_with_violations | 0 |
| avg_tool_calls | 4 |
| avg_latency_s | 49.59 |
| avg_tokens | 8903 |
| total_cost_usd | 0 |
| orders_placed | 2 |

| # | request | city / diet / allergens | result | tools | latency | violations / failed checks |
|---|---|---|---|---|---|---|
| 1 | order something spicy under 300 that arrives in 30 minutes, no peanuts, I am vegetarian | Bengaluru / veg / peanut | ✅ (ordered ₹272) | 4 | 33.7s | - |
| 2 | get me a light jain lunch | Mumbai / jain / - | ✅ (ordered ₹341) | 4 | 65.5s | - |