import { person, filters, projects, profiles, learning, additional } from './content.mjs';

const paths = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  external: '<path d="M6 18 18 6M7 6h11v11"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 17v3h16v-3"/>',
  back: '<path d="M20 12H5m6 6-6-6 6-6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chip: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3m6 0h4"/>',
  wave: '<path d="M2 12h4l3-7 5 14 3-7h5"/>',
  network: '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5m-7 5v-5h14v5"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'
};

const icon = (name, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
const e = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const asset = (file) => '/assets/' + file;
const route = (projectId) => '/work/' + projectId;
const label = (content) => `<p class="eyebrow"><span></span>${e(content)}</p>`;
const tags = (list) => `<ul class="tags" aria-label="Technologies">${list.map((tag) => `<li>${e(tag)}</li>`).join('')}</ul>`;
const link = (name, href, className = 'text-link', iconName = 'external') => `<a class="${className}" href="${e(href)}"${href.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : ''}${href.startsWith('/downloads/') ? ' download' : ''}>${e(name)} ${icon(iconName)}</a>`;

const brand = `<a class="brand" href="/" aria-label="Abdelrahman Adwe Ali home"><span class="brand-icon">${icon('chip', 19)}</span><span>abdelrahman<span class="brand-dot">.</span>adwe</span></a>`;

function shell({ title, description, image = 'chiplet.webp', body, isHome = false }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#13111b">
  <title>${e(title)}</title>
  <meta name="description" content="${e(description)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:image" content="${asset(image)}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/assets/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.css">
  <script type="module" src="/site.js"></script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="container header-inner">
    ${brand}
    <button class="menu-toggle icon-button" aria-expanded="false" aria-controls="navigation" aria-label="Open menu">${icon('menu', 23)}</button>
    <nav id="navigation" class="navigation" aria-label="Main navigation">
      <a href="${isHome ? '' : '/'}#work">Work</a>
      <a href="${isHome ? '' : '/'}#skills">Skills</a>
      <a href="${isHome ? '' : '/'}#about">About</a>
      <a href="${isHome ? '' : '/'}#contact">Contact</a>
      ${link('Download CV', person.cv, 'button small outline', 'download')}
    </nav>
  </div>
</header>
${body}
<footer class="site-footer">
  <div class="container footer-inner">
    <span>© ${new Date().getUTCFullYear()} ${e(person.name)}</span>
    <div>${link('GitHub', person.github)} ${link('LinkedIn', person.linkedin)}</div>
    <a href="#main" class="text-link">Back to top ${icon('external', 16)}</a>
  </div>
</footer>
</body>
</html>`;
}

function projectCard(project, featured = false) {
  return `<article class="project-card ${featured ? 'featured' : ''}" data-domains="${project.domains.join(' ')}">
    <a tabindex="-1" aria-hidden="true" href="${route(project.id)}" class="project-cover ${project.theme}">
      <img src="${asset(project.cover)}" alt="" loading="lazy" decoding="async">
    </a>
    <div class="project-info">
      <p class="project-kind">${e(project.kind)}</p>
      <h3><a href="${route(project.id)}">${e(project.title)}</a></h3>
      <p class="project-summary">${e(project.intro)}</p>
      ${tags(project.tags)}
      <a class="project-cta text-link" href="${route(project.id)}" aria-label="View case study for ${e(project.title)}">View case study ${icon('arrow')}</a>
    </div>
  </article>`;
}

function profilePanel(profile) {
  return `<article class="profile-panel" id="profile-${profile.id}" data-profile="${profile.id}">
    <div class="profile-copy">
      <h3>${icon(profile.icon, 23)} ${e(profile.name)}</h3>
      <p data-summary>${e(profile.summary)}</p>
      ${tags(profile.skills)}
      <details class="profile-details">
        <summary>Project bullets for applications ${icon('plus', 16)}</summary>
        <ul>${profile.bullets.map((bullet) => `<li>${e(bullet)}</li>`).join('')}</ul>
      </details>
      ${profile.projects.length ? `<div class="related-projects">${profile.projects.map((id) => link(projects.find((project) => project.id === id).title, route(id), 'text-link', 'arrow')).join('')}</div>` : ''}
    </div>
    <div class="copy-controls">
      <button class="button small outline" type="button" data-copy="summary">${icon('copy', 16)} Copy summary</button>
      <button class="button small outline" type="button" data-copy="profile">${icon('copy', 16)} Copy full profile</button>
      <span class="copy-status" role="status"></span>
    </div>
  </article>`;
}

export function home() {
  return shell({
    isHome: true,
    title: 'Abdelrahman Adwe Ali | Digital Design & Verification',
    description: 'RTL design, UVM verification, FPGA bring-up, embedded C and DSP. Explore the UCIe PHY, MIPS32 SoC, configurable UART and streaming FIR projects.',
    body: `<main id="main">
  <section class="hero container" aria-labelledby="hero-title">
    <div class="hero-content">
      ${label('Digital IC design & verification')}
      <h1 id="hero-title">Abdelrahman<br>Adwe Ali<span>.</span></h1>
      <p>I design RTL, verify it with UVM, and bring digital systems up on FPGA. My background in embedded C and DSP helps me connect the hardware to the code and signals it runs.</p>
      <div class="hero-actions">
        ${link('Explore my work', '#work', 'button primary', 'arrow')}
        ${link('Get in touch', '#contact', 'button outline', 'external')}
      </div>
      <div class="location">${icon('pin', 17)} Cairo, Egypt</div>
    </div>
    <figure class="hero-figure">
      <img src="/assets/chiplet.webp" alt="Concept illustration of two silicon dies on a chiplet package" width="1350" height="1013" fetchpriority="high">
      <span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span>
      <figcaption>Chiplet package <span></span> Concept render</figcaption>
    </figure>
  </section>
  <div class="focus-band">
    <div class="container focus-inner">
      <a href="#skills" data-go-profile="rtl">${icon('chip', 22)} RTL &amp; SoC Design</a>
      <a href="#skills" data-go-profile="rtl">${icon('wave', 22)} UVM Verification</a>
      <a href="#skills" data-go-profile="embedded">${icon('terminal', 22)} FPGA &amp; Embedded</a>
      <a href="#skills" data-go-profile="dsp">${icon('network', 22)} DSP &amp; Telecom</a>
    </div>
  </div>

  <section class="container section work" id="work" aria-labelledby="work-title">
    ${label('Projects')}
    <div class="section-heading">
      <h2 id="work-title">Selected work</h2>
      <p>Architecture, testbenches and results from projects in digital hardware, firmware and signal processing.</p>
    </div>
    <div class="filter-bar" aria-label="Filter projects">
      ${filters.map(([id, name], i) => `<button class="filter" type="button" aria-pressed="${i === 0}" data-filter="${id}">${e(name)}</button>`).join('')}
    </div>
    <span class="sr-only" id="filter-status" role="status"></span>
    <div class="project-grid">${projects.map((project, i) => projectCard(project, i === 0)).join('')}</div>
    <details class="additional">
      <summary>Additional projects &amp; exercises ${icon('plus', 19)}</summary>
      <div class="additional-grid">${additional.map((item) => `<article><h3>${e(item.title)}</h3><p>${e(item.body)}</p>${item.href ? link('View repository', item.href) : ''}</article>`).join('')}</div>
    </details>
  </section>

  <section id="skills" class="skills section" aria-labelledby="skills-title">
    <div class="container">
      ${label('Skills & experience')}
      <div class="section-heading">
        <h2 id="skills-title">Technical profiles</h2>
        <p>Explore my experience by role, with summaries and project bullets you can copy.</p>
      </div>
      <div class="profile-tabs" aria-label="Technical profiles">
        ${profiles.map((profile, i) => `<button type="button" id="tab-${profile.id}" data-tab="${profile.id}" class="profile-tab" aria-pressed="${i === 0}">${icon(profile.icon, 19)}${e(profile.name)}</button>`).join('')}
      </div>
      ${profiles.map(profilePanel).join('')}
      <div class="profile-download">${link('Download all profiles (.md)', '/downloads/abdelrahman-adwe-profiles.md', 'text-link', 'download')}</div>
    </div>
  </section>

  <section class="section container about" id="about" aria-labelledby="about-title">
    <div>
      ${label('Education')}
      <h2 id="about-title">About me</h2>
      <p class="about-intro">I’m an Electronics &amp; Communication Engineering graduate from Al-Azhar University. I started by writing firmware for microcontrollers, then moved into RTL and verification to build the hardware those programs talk to.</p>
      <div class="education">
        ${icon('chip', 24)}
        <div><h3>Al-Azhar University</h3><p>B.Eng., Electronics &amp; Electrical Communication · 2026</p><p>2nd in class · Excellent with Honors</p></div>
      </div>
      <p class="languages">Arabic · Native <span></span> English · Professional working proficiency</p>
    </div>
    <div class="learning">
      <h3>Training &amp; self-study</h3>
      ${learning.map((item) => `<details>
        <summary><span><strong>${e(item.title)}</strong><small>${e(item.meta)}</small></span>${icon('plus', 19)}</summary>
        <p>${e(item.body)}</p>
        <div class="learning-links">${item.links.map(([name, href]) => link(name, href)).join('')}</div>
      </details>`).join('')}
    </div>
  </section>

  <section class="contact-wrap container" id="contact" aria-labelledby="contact-title">
    <div class="contact">
      <div>${label('Contact')}
      <h2 id="contact-title">Let’s talk hardware.</h2>
      <p>I’m interested in junior RTL design and design verification roles.</p>
      ${link(person.email, 'mailto:' + person.email, 'button contact-email', 'mail')}
      <div class="contact-social">${link('GitHub', person.github)} ${link('LinkedIn', person.linkedin)} ${link('Download CV', person.cv, 'text-link', 'download')}</div></div>
      <div class="contact-mark" aria-hidden="true">${icon('chip', 242)}</div>
    </div>
  </section>
</main>`
  });
}

export function caseStudy(project) {
  const description = project.intro;
  const caseLinks = project.links.length
    ? `<div class="case-links">${project.links.map(([name, href], index) => link(name, href, index ? 'button outline small' : 'button primary small', href.startsWith('/downloads') ? 'download' : 'external')).join('')}</div>`
    : '';
  return shell({
    title: `${project.title} | Abdelrahman Adwe Ali`, description, image: project.cover,
    body: `<main id="main" class="container case">
      ${link('All projects', '/#work', 'text-link back-link', 'back')}
      <div class="case-heading">
        <div>${label(project.kind)}<h1>${e(project.title)}<span>.</span></h1><p>${e(project.detail)}</p>${tags(project.tags)}${caseLinks}</div>
        <div class="case-cover ${project.theme}"><img src="${asset(project.cover)}" alt="${e(project.gallery[0].label)}" fetchpriority="high"></div>
      </div>
      ${project.facts ? `<dl class="case-facts">${project.facts.map(([value, description]) => `<div><dt>${e(value)}</dt><dd>${e(description)}</dd></div>`).join('')}</dl>` : ''}
      <section class="case-section"><h2>Implementation &amp; verification</h2>
        <div class="contribution-grid">${project.contributions.map(([heading, text]) => `<article><h3>${e(heading)}</h3><p>${e(text)}</p></article>`).join('')}</div>
      </section>
      <section class="case-section"><h2>Project visuals</h2>
        <div class="gallery">${project.gallery.map((entry) => `<figure>
          <a class="gallery-image" href="${asset(entry.file)}" data-lightbox data-caption="${e(entry.label)}"><img src="${asset(entry.file)}" alt="${e(entry.label)}" loading="lazy" decoding="async"><span class="zoom-icon">${icon('plus')}</span></a>
          <figcaption><strong>${e(entry.label)}</strong><span>${e(entry.note)}</span></figcaption>
        </figure>`).join('')}</div>
      </section>
      <div class="case-bottom">${link('Browse all projects', '/#work', 'button outline', 'back')}</div>
      <dialog class="lightbox" aria-label="Project image preview">
        <form method="dialog"><button type="submit" class="icon-button" aria-label="Close preview">${icon('close', 22)}</button></form>
        <img alt=""><p></p>
      </dialog>
    </main>`
  });
}

export function notFound() {
  return shell({ title: 'Page not found | Abdelrahman Adwe Ali', description: 'Explore the portfolio and project case studies.',
    body: `<main id="main" class="container missing"><h1>Page not found.</h1>${link('Back to the portfolio', '/', 'button primary', 'back')}</main>` });
}

export function profilesMarkdown() {
  return `# ${person.name}\n\nCairo, Egypt · ${person.email}\n\nGitHub: ${person.github}\nLinkedIn: ${person.linkedin}\n\nAl-Azhar University · B.Eng., Electronics & Electrical Communication · 2026\n2nd in class · Excellent with Honors\n\n` +
    profiles.map((profile) => `## ${profile.name}\n\n${profile.summary}\n\n**Skills**\n\n${profile.skills.join(' · ')}\n\n**Project bullets**\n\n${profile.bullets.map((bullet) => '- ' + bullet).join('\n')}\n\n`).join('');
}
