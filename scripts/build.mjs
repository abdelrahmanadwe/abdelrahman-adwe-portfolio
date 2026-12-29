import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import { profiles, projects, site } from '../src/content.mjs';
import { registerAsset } from '../src/html.mjs';

const root = new URL('../', import.meta.url);
const output = new URL('dist/', root);
const read = (path, encoding) => readFile(new URL(path, root), encoding);
const write = (path, content) => writeFile(new URL(path, output), content);

// Every file under /assets/ carries a hash of its content, so browsers can cache it for good.
async function publish(name, content, details) {
  const { name: stem, ext } = parse(name);
  const hash = createHash('sha256').update(content).digest('hex').slice(0, 10);
  const url = `/assets/${stem}.${hash}${ext}`;
  await write(url.slice(1), content);
  registerAsset(name, { url, ...details });
  return url;
}

function webpSize(file) {
  const format = file.toString('latin1', 12, 16);
  if (format === 'VP8X') return { width: file.readUIntLE(24, 3) + 1, height: file.readUIntLE(27, 3) + 1 };
  if (format === 'VP8L') {
    const bits = file.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return { width: file.readUInt16LE(26) & 0x3fff, height: file.readUInt16LE(28) & 0x3fff };
}

await rm(output, { recursive: true, force: true });
await mkdir(new URL('assets/', output), { recursive: true });
await Promise.all(['skills/', 'work/'].map((path) => mkdir(new URL(path, output))));

const assetUrls = new Map();
for (const name of await readdir(new URL('static/assets/', root))) {
  const content = await read('static/assets/' + name);
  assetUrls.set(name, await publish(name, content, name.endsWith('.webp') ? webpSize(content) : {}));
}

const styles = await Promise.all((await readdir(new URL('src/styles/', root))).sort().map((name) => read('src/styles/' + name, 'utf8')));
const css = styles.join('\n')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\n\s*/g, '\n')
  .replace(/url\(asset:([^)]+)\)/g, (_, name) => {
    if (!assetUrls.has(name)) throw new Error('Unknown asset in CSS: ' + name);
    return `url(${assetUrls.get(name)})`;
  });
const stylesheet = await publish('site.css', css);
await publish('site.js', await read('src/client/site.js'));

await cp(fileURLToPath(new URL('static/', root)), fileURLToPath(output), {
  recursive: true,
  filter: (source) => !source.startsWith(fileURLToPath(new URL('static/assets', root)))
});

// Pages carry their diagrams inline. These copies are what opens in a new tab, styled by the same file.
const { diagrams } = await import('../src/art/diagrams.mjs');
for (const [name, svg] of diagrams) await publish(name + '.svg', `<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet href="${stylesheet}"?>\n${svg}\n`);

const { caseStudy, contact, home, notFound, profileRoute, profilesMarkdown, resume, skills, work } = await import('../src/views.mjs');
const pages = [
  ['/', home()],
  ['/work', work()],
  ...projects.map((project) => [`/work/${project.id}`, caseStudy(project)]),
  ...profiles.map((profile) => [profileRoute(profile.id), skills(profile)]),
  ['/resume', resume()],
  ['/contact', contact()]
];

await Promise.all([
  ...pages.map(([route, html]) => write(route === '/' ? 'index.html' : route.slice(1) + '.html', html)),
  write('404.html', notFound()),
  write('downloads/abdelrahman-adwe-profiles.md', profilesMarkdown()),
  write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`),
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([route]) => `  <url><loc>${site}${route}</loc></url>`).join('\n')}\n</urlset>\n`)
]);
console.log(`Built ${pages.length} pages and ${assetUrls.size + diagrams.size + 2} fingerprinted assets.`);
