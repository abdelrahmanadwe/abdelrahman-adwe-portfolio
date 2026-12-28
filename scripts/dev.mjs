import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import './build.mjs';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.pdf': 'application/pdf',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.md': 'text/plain; charset=utf-8'
};

createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    let file = resolve(root, '.' + pathname);
    if (pathname === '/') file = resolve(root, 'index.html');
    if (!extname(file)) file += '.html';
    if (!file.startsWith(resolve(root) + sep)) throw new Error('Outside site root');
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'Content-Type': types['.html'] });
    response.end(await readFile(resolve(root, '404.html')));
  }
}).listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
  console.log(`Portfolio available at http://127.0.0.1:${process.env.PORT || 4173}`);
});
