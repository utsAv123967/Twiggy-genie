// Remote MCP server (Streamable HTTP, stateless). Bearer token -> user; tools run as that user only.
import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { TOOLS, SERVER_INSTRUCTIONS } from './tools.js';
import { userFromToken, bearer, ToolError } from './auth.js';
import { logEvent } from './store.js';

export function runTool(user, name, args) {
  const t = TOOLS.find((x) => x.name === name);
  if (!t) throw new ToolError('UNKNOWN_TOOL', `Unknown tool ${name}`);
  return t.run(user, args || {});
}

export function toolResult(fn) {
  try {
    const data = fn();
    return { content: [{ type: 'text', text: JSON.stringify(data) }], structuredContent: data };
  } catch (e) {
    const err = e instanceof ToolError ? { error: e.code, message: e.message, ...e.extra } : { error: 'INTERNAL', message: String(e.message || e) };
    if (!(e instanceof ToolError)) console.error(e);
    return { isError: true, content: [{ type: 'text', text: JSON.stringify(err) }] };
  }
}

function buildServer(user) {
  const server = new McpServer({ name: 'twiggy', version: '1.0.0' }, { instructions: SERVER_INSTRUCTIONS });
  for (const t of TOOLS) {
    server.registerTool(t.name, { title: t.title, description: t.description, inputSchema: t.input, outputSchema: z.object(t.output).passthrough(), annotations: t.annotations },
      async (args) => {
        const res = toolResult(() => t.run(user, args || {}));
        logEvent(user.id, 'MCP_TOOL', { tool: t.name, ok: !res.isError });
        return res;
      });
  }
  return server;
}

export async function handleMcp(req, res) {
  const user = userFromToken(bearer(req));
  if (!user) {
    res.set('WWW-Authenticate', 'Bearer realm="twiggy", error="invalid_token"');
    return res.status(401).json({ jsonrpc: '2.0', error: { code: -32001, message: 'Unauthorized: send Authorization: Bearer <token>. Get a test token via POST /api/eval/token.' }, id: null });
  }
  if (req.method !== 'POST') {
    return res.status(405).set('Allow', 'POST').json({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed (stateless server: use POST).' }, id: null });
  }
  const server = buildServer(user);
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  res.on('close', () => { transport.close(); server.close(); });
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
}
