// Cloudflare Pages advanced-mode worker: Streamable HTTP MCP endpoint at /mcp (stateless, JSON responses).
import { handleRpc, SERVER_INFO, TOOLS } from './core.mjs';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version, Authorization',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, Mcp-Protocol-Version'
};
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...CORS } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/mcp' || url.pathname === '/mcp/') {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
      if (request.method === 'GET') return new Response('This MCP endpoint does not offer an SSE stream. Send JSON-RPC with POST.', { status: 405, headers: { Allow: 'POST', ...CORS } });
      if (request.method === 'DELETE') return new Response(null, { status: 405, headers: CORS });
      if (request.method !== 'POST') return new Response(null, { status: 405, headers: CORS });
      let body;
      try { body = await request.json(); } catch { return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400); }
      if (Array.isArray(body)) {
        const out = body.map(handleRpc).filter(Boolean);
        return out.length ? json(out) : new Response(null, { status: 202, headers: CORS });
      }
      const res = handleRpc(body);
      return res ? json(res) : new Response(null, { status: 202, headers: CORS });
    }
    if (url.pathname === '/.well-known/mcp.json' || url.pathname === '/server-card.json') {
      return json({ ...SERVER_INFO, transport: { type: 'streamable-http', url: url.origin + '/mcp' }, tools: TOOLS.map(t => ({ name: t.name, description: t.description })) });
    }
    return env.ASSETS.fetch(request);
  }
};
