# Eval run 2026-12-27T17:24:33.593Z

| metric | value |
|---|---|
| base | http://localhost:3111 |
| ran_at | 2026-12-27T17:24:33.593Z |
| intents | 13 |
| k | 1 |
| task_success | 0.923 |
| pass_all_k | 0.923 |
| constraint_violations | 0 |
| intents_with_violations | 0 |
| avg_tool_calls | 3.38 |
| avg_latency_s | 47.19 |
| avg_tokens | 7916 |
| total_cost_usd | 0 |
| orders_placed | 9 |

| # | request | city / diet / allergens | result | tools | latency | violations / failed checks |
|---|---|---|---|---|---|---|
| 13 | a dessert under 150 | Bengaluru / veg / tree_nut | ✅ (ordered ₹100) | 4 | 1.5s | - |
| 14 | a vegetarian dinner without dairy under 350 | Mumbai / veg / dairy | ✅ (ordered ₹184) | 4 | 14.7s | - |
| 15 | chicken biryani for two | Delhi / nonveg / - | ✅ (ordered ₹368) | 4 | 45.6s | - |
| 16 | jain food, gluten free | Hyderabad / jain / gluten | ✅ (ordered ₹272) | 4 | 50.9s | - |
| 17 | chinese food, I am allergic to soy | Pune / veg / soy | ✅ (ordered ₹286) | 5 | 107.4s | - |
| 18 | make it two | Chennai / veg / - | ✅ | 0 | 0.0s | - |
| 19 | egg fried rice please | Bengaluru / nonveg / egg | ✅ (ordered ₹286) | 4 | 35.5s | - |
| 20 | a dessert under 150 | Mumbai / veg / tree_nut | ✅ | 3 | 84.8s | - |
| 21 | a vegetarian dinner without dairy under 350 | Delhi / veg / dairy | ✅ (ordered ₹272) | 4 | 73.0s | - |
| 22 | chicken biryani for two | Hyderabad / nonveg / - | ❌ | 2 | 66.6s | LLM 400 (openai/gpt-oss-20b): {"error":{"message":"Failed to parse tool call arguments as JSON","type":"invalid_request_error","code":"tool_use_failed","failed_generation":"{\"name\": \"preview_order\", \"arguments\": {\"\"}\"}"}}; ✗ previewed_then_ordered_after_yes |
| 23 | jain food, gluten free | Pune / jain / gluten | ✅ (ordered ₹341) | 4 | 53.1s | - |
| 24 | chinese food, I am allergic to soy | Chennai / veg / soy | ✅ (ordered ₹341) | 6 | 80.5s | - |
| 25 | make it two | Bengaluru / veg / - | ✅ | 0 | 0.0s | - |