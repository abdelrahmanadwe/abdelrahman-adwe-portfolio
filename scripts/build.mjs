import { cp, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { profiles, projects } from '../src/content.mjs';
import { caseStudy, contact, home, notFound, profileRoute, profilesMarkdown, resume, skills, work } from '../src/views.mjs';

const source = new URL('../static/', import.meta.url);
const output = new URL('../dist/', import.meta.url);
const write = (path, content) => writeFile(new URL(path, output), content);

await mkdir(output, { recursive: true });
await cp(fileURLToPath(source), fileURLToPath(output), { recursive: true });
await Promise.all(['skills/', 'work/'].map((path) => mkdir(new URL(path, output), { recursive: true })));
await Promise.all([
  write('index.html', home()),
  write('work.html', work()),
  write('resume.html', resume()),
  write('contact.html', contact()),
  write('404.html', notFound()),
  write('downloads/abdelrahman-adwe-profiles.md', profilesMarkdown()),
  ...profiles.map((profile) => write(`${profileRoute(profile.id).slice(1)}.html`, skills(profile))),
  ...projects.map((project) => write(`work/${project.id}.html`, caseStudy(project)))
]);
console.log(`Built the portfolio and ${projects.length} case studies.`);
