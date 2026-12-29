import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import contact from '../api/contact.mjs';
import vercelConfig from '../vercel.json' with { type: 'json' };
import './build.mjs';

try {
  loadEnvFile(new URL('../.env.local', import.meta.url));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.pdf': 'application/pdf',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2',
  '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

// Send the same headers as production, so caching can be checked locally.
const headerRules = vercelConfig.headers.map(({ source, headers }) => [
  new RegExp(`^${source}$`), Object.fromEntries(headers.map(({ key, value }) => [key, value]))
]);
const headersFor = (pathname) => Object.assign({ 'Cache-Control': 'public, max-age=0, must-revalidate' },
  ...headerRules.filter(([pattern]) => pattern.test(pathname)).map(([, headers]) => headers));

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    if (pathname === '/api/contact') {
      const { method, headers } = request;
      const options = { method, headers };
      if (method === 'POST') {
        options.body = Readable.toWeb(request);
        options.duplex = 'half';
      }
      const result = await contact.fetch(new Request(url, options));
      response.writeHead(result.status, Object.fromEntries(result.headers));
      response.end(await result.text());
      return;
    }
    const redirect = vercelConfig.redirects.find(({ source }) => source === pathname.replace(/\.html$/, ''));
    if (redirect) {
      response.writeHead(redirect.permanent ? 308 : 307, { Location: redirect.destination + url.search });
      response.end();
      return;
    }
    let file = resolve(root, '.' + pathname);
    if (pathname === '/') file = resolve(root, 'index.html');
    if (!extname(file)) file += '.html';
    if (!file.startsWith(resolve(root) + sep)) throw new Error('Outside site root');
    const body = await readFile(file);
    const etag = `"${createHash('sha256').update(body).digest('hex').slice(0, 16)}"`;
    const headers = { ...headersFor(pathname), 'Content-Type': types[extname(file)] || 'application/octet-stream', ETag: etag };
    if (request.headers['if-none-match'] === etag) {
      response.writeHead(304, headers);
      response.end();
      return;
    }
    response.writeHead(200, headers);
    response.end(body);
  } catch {
    response.writeHead(404, { 'Content-Type': types['.html'] });
    response.end(await readFile(resolve(root, '404.html')));
  }
}).listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
  console.log(`Portfolio available at http://127.0.0.1:${process.env.PORT || 4173}`);
});
