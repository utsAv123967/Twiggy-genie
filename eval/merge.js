// Merge several eval run files (later files win for the same intent id) into eval/results/combined.md.
// Usage: node eval/merge.js eval/results/run-A.json eval/results/run-B.json
import fs from 'node:fs';
const byId = new Map();
const sources = [];
for (const f of process.argv.slice(2)) {
  const { summary, results } = JSON.parse(fs.readFileSync(f, 'utf8'));
  sources.push(`${f} (${summary.ran_at}, ${results.length} intents)`);
  for (const r of results) byId.set(r.id, r);
}
const results = [...byId.values()].sort((a, b) => a.id - b.id);
const n = results.length;
const sum = (f) => results.reduce((s, r) => s + (f(r) || 0), 0);
const llmIntents = results.filter((r) => r.tool_calls > 0 || r.tokens > 0);
const s = {
  intents: n,
  task_success: `${sum((r) => r.success)}/${n} (${((100 * sum((r) => r.success)) / n).toFixed(1)}%)`,
  constraint_violations: sum((r) => r.violations.length),
  orders_placed: sum((r) => r.ordered),
  avg_tool_calls: (sum((r) => r.tool_calls) / n).toFixed(2),
  avg_latency_s_per_intent: (sum((r) => r.latency_ms) / n / 1000).toFixed(1),
  avg_latency_s_llm_intents: (llmIntents.reduce((s, r) => s + r.latency_ms, 0) / Math.max(1, llmIntents.length) / 1000).toFixed(1),
  avg_tokens_per_intent: Math.round(sum((r) => r.tokens) / n),
  total_tokens: sum((r) => r.tokens),
  cost_usd: `${sum((r) => r.cost_usd).toFixed(4)} (Groq free tier)`,
};
const md = ['## Combined eval results', '', `Sources: ${sources.join('; ')}`, '', '| metric | value |', '|---|---|', ...Object.entries(s).map(([k, v]) => `| ${k} | ${v} |`), '',
  '| # | request | city / diet / allergens | result | tools | latency | notes |', '|---|---|---|---|---|---|---|',
  ...results.map((r) => `| ${r.id} | ${r.text} | ${r.profile?.city} / ${r.profile?.diet} / ${(r.profile?.allergens || []).join(',') || '-'} | ${r.success ? '✅' : '❌'}${r.ordered ? ' ordered ₹' + r.order_total : ''}${r.high_value_reasked ? ' (re-confirmed >₹2,000)' : ''} | ${r.tool_calls} | ${(r.latency_ms / 1000).toFixed(1)}s | ${[...r.violations, ...(r.errors || []), ...Object.entries(r.checks || {}).filter(([, v]) => !v).map(([k]) => '✗ ' + k)].join('; ') || '-'} |`)];
fs.writeFileSync('eval/results/combined.md', md.join('\n'));
console.log(md.slice(0, 16).join('\n'));
