#!/usr/bin/env node
// stdio transport: newline-delimited JSON-RPC on stdin/stdout.
import { createInterface } from 'node:readline';
import { handleRpc } from './core.mjs';
const rl = createInterface({ input: process.stdin });
rl.on('line', line => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch { process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n'); return; }
  const msgs = Array.isArray(msg) ? msg : [msg];
  for (const m of msgs) { const r = handleRpc(m); if (r) process.stdout.write(JSON.stringify(r) + '\n'); }
});
