import { cp, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { projects } from '../src/content.mjs';
import { caseStudy, home, notFound, profilesMarkdown } from '../src/views.mjs';

const source = new URL('../static/', import.meta.url);
const output = new URL('../dist/', import.meta.url);
const write = (path, content) => writeFile(new URL(path, output), content);

await mkdir(output, { recursive: true });
await cp(fileURLToPath(source), fileURLToPath(output), { recursive: true });
await mkdir(new URL('work/', output), { recursive: true });
await Promise.all([
  write('index.html', home()),
  write('404.html', notFound()),
  write('downloads/abdelrahman-adwe-profiles.md', profilesMarkdown()),
  ...projects.map((project) => write(`work/${project.id}.html`, caseStudy(project)))
]);
console.log(`Built the portfolio and ${projects.length} case studies.`);
