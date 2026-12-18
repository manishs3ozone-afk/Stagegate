// Tiny static server for trying the app locally: node tools/serve.mjs [--local] [--port 8080]
// --local serves tests/config.local.js as config.js, pointing at `npm run db:start`.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const local = process.argv.includes('--local');
const port = +(process.argv[process.argv.indexOf('--port') + 1] || 8080) || 8080;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
http.createServer(async (req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (p.includes('..')) { res.writeHead(400); return res.end(); }
  if (p === '/') p = '/index.html';
  if (local && p === '/config.js') p = '/tests/config.local.js';
  try { const b = await readFile(join(ROOT, p)); res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(b); }
  catch { res.writeHead(404); res.end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`Ozone NPD tracker on http://127.0.0.1:${port}/` + (local ? ' (local Supabase)' : '')));
