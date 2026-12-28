import { person, filters, projects, profiles, learning, additional } from './content.mjs';
import { projectPoster, stories } from './project-stories.mjs';

const paths = {
  down: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
  up: '<path d="M12 20V5m-6 6 6-6 6 6"/>',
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
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone: '<path d="M6.5 3h2l2 5-2.4 1.7a13 13 0 0 0 6.2 6.2L16 13.5l5 2v2.1a3.4 3.4 0 0 1-3.7 3.4A17.4 17.4 0 0 1 3 6.7 3.4 3.4 0 0 1 6.5 3Z"/>',
  send: '<path d="m21 3-5.8 18-4.8-7.4L3 8.8 21 3ZM21 3 10.4 13.6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  github: '<path d="M9 19c-4 1.4-4-2.3-6-2.8M15 22v-3.4a3 3 0 0 0-.8-2.3c2.9-.3 5.9-1.4 5.9-6.4a5 5 0 0 0-1.4-3.5 4.6 4.6 0 0 0-.1-3.5s-1.1-.4-3.6 1.4a13 13 0 0 0-6 0C6.5 2.5 5.4 2.9 5.4 2.9a4.6 4.6 0 0 0-.1 3.5 5 5 0 0 0-1.4 3.5c0 5 3 6.1 5.9 6.4a3 3 0 0 0-.8 2.3V22"/>',
  linkedin: '<rect x="3" y="9" width="4" height="12" rx=".6"/><circle cx="5" cy="5" r="2"/><path d="M11 21V9h4v1.5a3.5 3.5 0 0 1 6 2.5v8h-4v-7a1 1 0 0 0-2 0v7h-4Z"/>',
  whatsapp: '<path d="M20.9 11.8a8.9 8.9 0 0 1-13.2 7.8l-4.5 1.2 1.2-4.4a8.9 8.9 0 1 1 16.5-4.6Z"/><path d="M8.2 8.4c-.8 1.9 2.2 5.8 4.8 6.8 1.2.5 2.9.2 3.2-1.3l-2.4-1.2-1.1 1a7.3 7.3 0 0 1-2.6-2.7l.7-.9-1-2.3c-.6-.1-1.3.1-1.6.6Z"/>',
  facebook: '<path d="M14.5 21v-8h2.7l.4-3h-3.1V8c0-.9.4-1.4 1.5-1.4h1.8V3.9c-.6-.1-1.4-.2-2.5-.2-2.7 0-4.4 1.6-4.4 4.5V10H8v3h2.9v8"/>'
};

const icon = (name, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
const e = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const asset = (file) => '/assets/' + file;
const route = (projectId) => '/work/' + projectId;
export const profileRoute = (profileId) => profileId === profiles[0].id ? '/skills' : '/skills/' + profileId;
const label = (content) => `<p class="eyebrow"><span></span>${e(content)}</p>`;
const tags = (list) => `<ul class="tags" aria-label="Technologies">${list.map((tag) => `<li>${e(tag)}</li>`).join('')}</ul>`;
const link = (name, href, className = 'text-link', iconName = 'external') => `<a class="${className}" href="${e(href)}"${href.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : ''}${href.startsWith('/downloads/') ? ' download' : ''}>${e(name)} ${icon(iconName)}</a>`;
const socialLinks = person.socials.map(([name, href]) => link(name, href, 'text-link social-link', name.toLowerCase())).join(' ');

const brand = `<a class="brand" href="/" aria-label="Abdelrahman Adwe Ali home"><span class="brand-icon">${icon('chip', 19)}</span><span>adwe<span class="brand-dot">.</span></span></a>`;
const navigationPages = [['Home', '/'], ['About', '/#whoami'], ['Projects', '/work'], ['Skills', '/skills'], ['Resume', '/resume'], ['Contact', '/contact']];

function shell({ title, description, image = 'chiplet.webp', body, pathname = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#101720">
  <title>${e(title)}</title>
  <meta name="description" content="${e(description)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:image" content="${asset(image)}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/assets/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.css">
  <link rel="stylesheet" href="/posters.css">
  <script type="module" src="/site.js"></script>
</head>
<body id="top">
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="container header-inner">
    ${brand}
    <button class="menu-toggle icon-button" aria-expanded="false" aria-controls="navigation" aria-label="Open menu">${icon('menu', 23)}${icon('close', 23)}</button>
    <nav id="navigation" class="navigation" aria-label="Main navigation">
      ${navigationPages.map(([name, href]) => {
        const current = pathname === href ? 'page' : pathname.startsWith(href + '/') ? 'location' : '';
        return `<a href="${href}"${current ? ` aria-current="${current}"` : ''}>${name}${current ? '<span class="nav-indicator" aria-hidden="true"></span>' : ''}</a>`;
      }).join('\n      ')}
    </nav>
    <span class="header-field"><span></span> Digital IC &amp; FPGA</span>
  </div>
</header>
${body}
<footer class="site-footer">
  <div class="container footer-inner">
    <span>© ${new Date().getUTCFullYear()} ${e(person.name)}</span>
    <div>${socialLinks}</div>
    <a href="#top" class="text-link">Back to top ${icon('up', 16)}</a>
  </div>
</footer>
</body>
</html>`;
}

function projectCard(project, heading = 'h2', featured = false) {
  return `<article class="project-card${featured ? ' project-featured' : ''}" data-domains="${project.domains.join(' ')}" data-reveal>
    ${projectPoster(project)}
    <div class="project-info">
      <p class="project-kind">${e(project.kind)}</p>
      <${heading}><a href="${route(project.id)}">${e(project.title)}</a></${heading}>
      <p class="project-summary">${e(project.intro)}</p>
      <span class="project-open" aria-hidden="true">${icon('external', 23)}</span>
    </div>
  </article>`;
}

function profilePanel(profile) {
  return `<article class="profile-panel">
    <div class="profile-copy">
      <h2>${icon(profile.icon, 23)} ${e(profile.name)}</h2>
      <p data-summary>${e(profile.summary)}</p>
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

const pinNumber = (index) => String(index + 1).padStart(2, '0');

function skillBank(skills, start, side) {
  return `<ul class="skill-bank skill-bank-${side}" aria-label="${side === 'left' ? 'Left' : 'Right'} pins">
    ${skills.map(([name, note, projectId], index) => {
      const number = pinNumber(start + index);
      const project = projects.find(({ id }) => id === projectId);
      const end = 20 + (skills.length - 1 - 2 * index) * 1.3;
      const bend = 36 + (index % 3) * 9;
      const trace = `M0 20 H${bend} L${bend + 13} ${end} H100`;
      return `<li class="skill-pin" style="--pin-index:${start + index}">
        <div class="pin-line">
          <button class="pin-button" type="button" disabled aria-pressed="${number === '01'}" aria-controls="skill-readout" data-pin="${number}" data-note="${e(note)}"${project ? ` data-project="${e(project.title)}" data-project-url="${route(project.id)}"` : ''}>
            <span class="pin-number" aria-hidden="true">${number}</span><span data-skill-name>${e(name)}</span>
          </button>
          <svg class="pin-trace" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
            <path class="trace-wire" d="${trace}"/>
            <path class="trace-pulse" d="${trace}" pathLength="100"/>
            <path class="trace-contact" d="M94 ${end}H100"/>
          </svg>
        </div>
      </li>`;
    }).join('')}
  </ul>`;
}

function skillPinout(profile) {
  const split = Math.ceil(profile.skills.length / 2);
  const [firstName, firstNote, firstProjectId] = profile.skills[0];
  const firstProject = projects.find(({ id }) => id === firstProjectId);
  return `<section class="skill-board" aria-labelledby="pinout-title" data-skill-board>
    <header class="pinout-header">
      <div class="pinout-title">${icon(profile.icon, 20)}<h2 id="pinout-title">Skills pinout</h2></div>
      <p class="pinout-instructions">Select a pin to see it in practice.</p>
      <span class="pinout-count">${profile.skills.length} pins</span>
    </header>
    <div class="pinout-map">
      ${skillBank(profile.skills.slice(0, split), 0, 'left')}
      <div class="pinout-chip" aria-hidden="true">
        <div class="chip-die">
          <div class="chip-symbol">${icon(profile.icon, 34)}</div>
          <span class="chip-name">ADWE</span>
          <span class="chip-profile">${e(profile.name)}</span>
        </div>
      </div>
      ${skillBank(profile.skills.slice(split), split, 'right')}
    </div>
    <div id="skill-readout" class="pin-readout">
      <div class="readout-pin"><span>PIN</span><strong data-readout-number>01</strong></div>
      <div class="readout-copy"><h3 data-readout-name>${e(firstName)}</h3><p data-readout-note>${e(firstNote)}</p></div>
      <a class="text-link readout-link" ${firstProject ? `href="${route(firstProject.id)}"` : 'hidden'}><span>${firstProject ? e(firstProject.title) : ''}</span>${icon('arrow', 16)}</a>
    </div>
    <span class="sr-only" role="status" data-pin-status></span>
  </section>`;
}

function portraitCircuit() {
  const traces = [
    ['M120 96H93L49 52H19', 19, 52], ['M120 128H74L53 149H34', 34, 149],
    ['M120 193H70L43 220H12', 12, 220], ['M120 254H85L57 282H27', 27, 282],
    ['M480 51H503L533 21H564', 564, 21], ['M480 108H516L537 87H577', 577, 87],
    ['M480 201H505L545 241H581', 581, 241], ['M480 259H515L537 281H555', 555, 281]
  ];
  return `<svg class="portrait-circuit" viewBox="0 0 608 322" preserveAspectRatio="none" fill="none" aria-hidden="true" data-circuit>
    ${traces.map(([path, x, y], index) => `<g><path class="circuit-wire" d="${path}"/><circle class="circuit-via" cx="${x}" cy="${y}" r="4"/><path class="circuit-pulse" d="${path}" pathLength="100" style="--signal-delay:${index * -.52}s"/></g>`).join('')}
  </svg>`;
}

const homeProfiles = [
  {
    profile: profiles[0],
    title: 'Digital design & verification',
    description: 'Pipelined CPUs and register-mapped IP in SystemVerilog, with UVM scoreboards, assertions and functional coverage.'
  },
  {
    profile: profiles[1],
    title: 'Embedded firmware & FPGA',
    description: 'Bare-metal C for AVR peripherals and Zynq bring-up, including register control and DMA transfers in Vitis.'
  },
  {
    profile: profiles[2],
    title: 'DSP & communications',
    description: 'Fixed-point FIR filters and Python models for signal reconstruction, OFDM channel estimation and link analysis.'
  }
];

export function home() {
  return shell({
    pathname: '/',
    image: 'abdelrahman-adwe.webp',
    title: 'Abdelrahman Adwe Ali | Digital Design & Verification',
    description: 'RTL design, UVM verification, FPGA bring-up, embedded C and DSP. Explore the UCIe PHY, MIPS32 SoC, configurable UART and streaming FIR projects.',
    body: `<main id="main" class="home">
  <section class="hero" aria-labelledby="hero-title">
    <div class="container hero-inner">
      <div class="hero-content">
        ${label('Digital Design & Verification')}
        <h1 id="hero-title">Abdelrahman<br><span>Adwe Ali</span></h1>
        <p>I design digital hardware in SystemVerilog, verify it with UVM, and bring it to life on FPGA.</p>
        <div class="hero-actions">
          ${link('Explore projects', '/work', 'button primary', 'arrow')}
          ${link('Download CV', person.cv, 'button outline', 'download')}
        </div>
        <div class="hero-meta">
          <span>${icon('pin', 17)} ${e(person.location)}</span>
          <div class="hero-socials">
            ${person.socials.slice(0, 2).map(([name, url]) => `<a href="${e(url)}" target="_blank" rel="noopener noreferrer" aria-label="${e(name)}">${icon(name.toLowerCase(), 19)}</a>`).join('')}
            <a href="mailto:${e(person.email)}" aria-label="Email">${icon('mail', 19)}</a>
          </div>
        </div>
      </div>
      <div class="hero-portrait">
        ${portraitCircuit()}
        <figure class="portrait-frame">
          <img src="${asset('abdelrahman-adwe-portrait.webp')}" alt="Portrait of ${e(person.name)}" width="800" height="800" fetchpriority="high">
        </figure>
      </div>
    </div>
    <div class="hero-strip">
      <div class="container hero-strip-inner">
        ${link('Selected work', '#selected-work', 'hero-jump', 'down')}
        <div class="hero-specialties"><span>RTL design</span><span>UVM verification</span><span>FPGA bring-up</span></div>
      </div>
    </div>
  </section>
  <section class="home-about" id="whoami" aria-labelledby="home-about-title">
    <div class="container home-about-inner">
      <div class="home-bio" data-reveal="left">
        <h2 id="home-about-title"><span aria-hidden="true">$</span> whoami</h2>
        <p>I studied Electronics &amp; Communication Engineering at Al-Azhar University, where I ranked second in my class and graduated with honors. My work focuses on RTL design, design verification and FPGA prototyping.</p>
        <p>I started with bare-metal C on the ATmega32, writing drivers for timers, ADCs and serial interfaces. That work led me to RTL design. I built a five-stage MIPS32 SoC and a configurable APB UART, then wrote tests for processor hazards, interrupts and serial transfers.</p>
        <p>For my team’s UCIe 3.0 Digital PHY graduation project, I implemented Sideband link-management and register-access logic, built parts of the dual-die UVM environment and helped bring up the link on an Ultra96-V2 FPGA. The project placed third in the Egypt Semiconductor Challenge.</p>
        <p>I also work on signal processing in Python and RTL. For my streaming FIR project, I used a Python reference model to check the fixed-point hardware output sample by sample.</p>
        ${link('Education & training', '/resume', 'text-link', 'arrow')}
      </div>
      <div class="home-focus" data-reveal="right">
        <h3 id="home-focus-title">Technical focus</h3>
        <ul class="home-profiles" aria-labelledby="home-focus-title">
          ${homeProfiles.map(({ profile, title, description }) => `<li>
            <a href="${profileRoute(profile.id)}">
              <span class="profile-icon">${icon(profile.icon, 23)}</span>
              <span><strong>${e(title)}</strong><small>${e(description)}</small></span>
              ${icon('arrow', 18)}
            </a>
          </li>`).join('')}
        </ul>
      </div>
    </div>
  </section>
  <section class="container section home-work" id="selected-work" aria-labelledby="selected-title">
    <div class="section-heading" data-reveal>
      <h2 class="page-title" id="selected-title">Selected work<span>.</span></h2>
      ${link('All projects', '/work', 'text-link', 'arrow')}
    </div>
    <div class="project-grid home-project-grid">${projects.slice(0, 4).map((project, index) => projectCard(project, 'h3', index === 0)).join('')}</div>
  </section>
  <section class="container home-contact" aria-labelledby="home-contact-title" data-reveal>
    <h2 id="home-contact-title">Let’s talk hardware<span>.</span></h2>
    ${link('Get in touch', '/contact', 'button primary', 'external')}
  </section>
</main>`
  });
}

export function work() {
  return shell({
    pathname: '/work',
    title: 'Selected Work | Abdelrahman Adwe Ali',
    description: 'Architecture, testbenches and results from projects in digital hardware, firmware and signal processing.',
    body: `<main id="main" class="container section work">
    <div class="section-heading work-heading">
      <h1 class="page-title">Project index<span>.</span></h1>
      <p>Digital hardware, firmware and signal processing. Each case study covers the design, implementation and verification.</p>
    </div>
    <div class="work-controls">
      <div class="filter-bar" aria-label="Filter projects">
        <span class="filter-indicator" aria-hidden="true"></span>
        ${filters.map(([id, name], i) => `<button class="filter" type="button" aria-pressed="${i === 0}" data-filter="${id}">${e(name)}</button>`).join('')}
      </div>
      <p class="project-count" id="filter-status" role="status">${projects.length} projects</p>
    </div>
    <div class="project-grid" data-filter-grid>${projects.map((project) => projectCard(project)).join('')}</div>
    <details class="additional">
      <summary>Additional projects &amp; exercises ${icon('plus', 19)}</summary>
      <div class="additional-grid">${additional.map((item) => `<article><h2>${e(item.title)}</h2><p>${e(item.body)}</p>${item.href ? link('View repository', item.href) : ''}</article>`).join('')}</div>
    </details>
</main>`
  });
}

export function skills(profile) {
  return shell({
    pathname: profileRoute(profile.id),
    title: `${profile.name} | Abdelrahman Adwe Ali`,
    description: profile.summary,
    body: `<main id="main" class="skills">
    <div class="container skills-container">
      <div class="skills-heading">
        <div class="skills-intro">
          <div>
            ${label('Skills & experience')}
            <h1 class="page-title">Technical <span>profiles</span></h1>
            <p>Explore my experience by role, with summaries and project bullets you can copy.</p>
          </div>
          <div class="skills-waveform" aria-hidden="true">
            <svg viewBox="0 0 310 88" fill="none">
              <path d="M5 31H43V13H80V31H117V13H154V31H191V13H228V31H265V13H305"/>
              <path d="M5 66H42L52 54H105L115 66H152L162 54H217L227 66H305M42 66L52 78H105L115 66M152 66L162 78H217L227 66"/>
              <circle cx="305" cy="13" r="3"/><circle cx="305" cy="66" r="3"/>
            </svg>
          </div>
        </div>
        <nav class="profile-tabs" aria-label="Technical profiles">
          ${profiles.map((option) => {
            const current = option.id === profile.id;
            return `<a href="${profileRoute(option.id)}" class="profile-tab"${current ? ' aria-current="page"' : ''}>${icon(option.icon, 19)}${e(option.name)}${current ? '<span class="profile-indicator" aria-hidden="true"></span>' : ''}</a>`;
          }).join('')}
        </nav>
      </div>
      ${skillPinout(profile)}
      ${profilePanel(profile)}
      <div class="profile-download" data-reveal>${link('Download all profiles (.md)', '/downloads/abdelrahman-adwe-profiles.md', 'text-link', 'download')}</div>
    </div>
</main>`
  });
}

export function resume() {
  return shell({
    pathname: '/resume',
    title: 'Resume | Abdelrahman Adwe Ali',
    description: 'Download my CV and explore my education, training and background in electronics and communication engineering.',
    body: `<main id="main" class="section container">
    <div class="section-heading resume-heading">
      <h1 class="page-title">Resume</h1>
      ${link('Download CV', person.cv, 'button primary', 'download')}
    </div>
    <div class="resume-content">
      <section aria-labelledby="about-title" data-reveal="left">
        <h2 id="about-title">About me</h2>
        <p class="about-intro">I’m an Electronics &amp; Communication Engineering graduate from Al-Azhar University. I started by writing firmware for microcontrollers, then moved into RTL and verification to build the hardware those programs talk to.</p>
        <div class="education">
          ${icon('chip', 24)}
          <div><h3>Al-Azhar University</h3><p>B.Eng., Electronics &amp; Electrical Communication · 2026</p><p>2nd in class · Excellent with Honors</p></div>
        </div>
        <p class="languages">Arabic · Native <span></span> English · Professional working proficiency</p>
      </section>
      <section class="learning" aria-labelledby="learning-title" data-reveal="right">
        <h2 id="learning-title">Training &amp; self-study</h2>
        ${learning.map((item) => `<details>
          <summary><span><strong>${e(item.title)}</strong><small>${e(item.meta)}</small></span>${icon('plus', 19)}</summary>
          <p>${e(item.body)}</p>
          <div class="learning-links">${item.links.map(([name, href]) => link(name, href)).join('')}</div>
        </details>`).join('')}
      </section>
    </div>
</main>`
  });
}

export function contact() {
  const details = [
    ['Email', person.email, 'mail', 'mailto:' + person.email],
    ['Phone', person.phone, 'phone', 'tel:' + person.phone.replaceAll(' ', '')],
    ['Location', person.location, 'pin']
  ];
  return shell({
    pathname: '/contact',
    title: 'Contact | Abdelrahman Adwe Ali',
    description: 'Send Abdelrahman Adwe Ali a message about RTL design, verification, or FPGA projects.',
    body: `<main id="main" class="contact-page container">
  <div class="contact-intro">
    <div>
      ${label('Contact')}
      <h1 class="page-title">Let’s talk <span>hardware.</span></h1>
      <p>Get in touch about RTL design, verification, or FPGA projects.</p>
    </div>
    <div class="contact-signal" data-contact-signal aria-hidden="true">
      <span class="signal-node">${icon('terminal', 25)}<span>You</span></span>
      <div class="signal-tracks">
        <div class="signal-track"><span class="signal-packet">${icon('send', 13)} MSG</span></div>
        <div class="signal-track signal-return"><span class="signal-packet">${icon('check', 13)} ACK</span></div>
      </div>
      <span class="signal-node">${icon('chip', 25)}<span>Abdelrahman</span></span>
    </div>
  </div>
  <div class="contact-grid">
    <section class="contact-card contact-compose" aria-labelledby="contact-form-title">
      <div class="contact-form-heading">
        <h2 id="contact-form-title">Send a message</h2>
        <span class="contact-icon">${icon('mail', 20)}</span>
      </div>
      <form class="contact-form" action="/api/contact" method="post" data-contact-form>
        <div class="contact-fields">
          <label>Name <input name="name" autocomplete="name" placeholder="Your name" maxlength="100" required></label>
          <label>Email <input name="email" type="email" autocomplete="email" placeholder="you@example.com" maxlength="254" required></label>
        </div>
        <label>Subject <input name="subject" placeholder="What’s on your mind?" maxlength="150" required></label>
        <label>Message <textarea name="message" rows="4" placeholder="Tell me a bit about it…" maxlength="5000" required></textarea></label>
        <div hidden><label>Website <input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>
        <button class="button primary" type="submit" disabled>${icon('send', 17)} <span>Send message</span></button>
        <noscript><p>To send a message, enable JavaScript or <a class="text-link" href="mailto:${e(person.email)}">email me directly</a>.</p></noscript>
      </form>
      <p class="contact-status" role="status" aria-atomic="true"></p>
    </section>
    <div class="contact-sidebar">
      <section class="contact-card" aria-labelledby="contact-details-title">
        <h2 id="contact-details-title">Contact details</h2>
        <dl class="contact-details">
          ${details.map(([name, value, symbol, href]) => `<div class="contact-detail">
            <dt><span class="contact-icon">${icon(symbol)}</span>${name}</dt>
            <dd>${href ? `<a href="${e(href)}">${e(value)}</a>` : e(value)}</dd>
          </div>`).join('\n          ')}
        </dl>
      </section>
      <section class="contact-card" aria-labelledby="contact-links-title">
        <h2 id="contact-links-title">Find me online</h2>
        <div class="contact-links">
          ${person.socials.map(([name, href]) => link(name, href, 'button outline social-link', name.toLowerCase())).join('\n          ')}
        </div>
      </section>
    </div>
  </div>
</main>`
  });
}

function evidenceFigure(entry) {
  return `<figure class="evidence-figure">
    <a class="gallery-image" href="${asset(entry.file)}" data-lightbox data-caption="${e(entry.label)}" aria-label="Enlarge ${e(entry.label)}">
      <img src="${asset(entry.file)}" alt="${e(entry.label)}" loading="lazy" decoding="async">
      <span class="zoom-icon" aria-hidden="true">${icon('plus')}</span>
    </a>
    <figcaption><strong>${e(entry.label)}</strong><span>${e(entry.note)}</span></figcaption>
  </figure>`;
}

export function caseStudy(project) {
  const { premise, challenge, evidence } = stories[project.id];
  const current = projects.indexOf(project);
  const next = projects[(current + 1) % projects.length];
  return shell({
    pathname: route(project.id),
    title: `${project.title} | Abdelrahman Adwe Ali`,
    description: project.intro, image: project.cover,
    body: `<main id="main" class="container case">
      ${link('All projects', '/work', 'text-link back-link', 'back')}
      <header class="case-heading">
        <div>${label(project.kind)}<h1>${e(project.title)}<span>.</span></h1></div>
        <div class="case-intro"><p>${e(project.detail)}</p>${tags(project.tags)}</div>
      </header>
      <div class="case-visual">${projectPoster(project)}</div>
      ${project.facts ? `<dl class="case-facts">${project.facts.map(([value, description]) => `<div><dt>${e(value)}</dt><dd>${e(description)}</dd></div>`).join('')}</dl>` : ''}
      <section class="case-overview" aria-labelledby="case-overview-title" data-reveal>
        ${label('The challenge')}
        <div><h2 id="case-overview-title">${e(premise)}</h2><p>${e(challenge)}</p></div>
      </section>
      <div class="case-body">
        <nav class="case-nav" aria-label="In this case study">
          <a href="#implementation">Implementation &amp; evidence</a>${project.links.length ? '<a href="#project-files">Project files</a>' : ''}
        </nav>
        <section class="case-section" id="implementation" aria-labelledby="implementation-title">
          <h2 id="implementation-title">Implementation &amp; evidence</h2>
          ${project.contributions.map(([heading, copy], index) => `<article class="case-chapter" data-reveal>
            <h3>${e(heading)}</h3>
            <p>${e(copy)}</p>
            ${evidence[index].length ? `<div class="evidence-grid">${evidence[index].map((entry) => evidenceFigure(project.gallery[entry])).join('')}</div>` : ''}
          </article>`).join('')}
        </section>
        ${project.links.length ? `<section id="project-files" class="case-section case-resources" aria-labelledby="project-files-title">
          <h2 id="project-files-title">Project files</h2>
          <div class="case-links">${project.links.map(([name, href]) => link(name, href, 'button outline small', href.startsWith('/downloads') ? 'download' : 'external')).join('')}</div>
        </section>` : ''}
      </div>
      <a class="case-next" href="${route(next.id)}">
        <span><span class="project-kind">Next project</span><strong>${e(next.title)}</strong></span>
        <span class="project-open">${icon('external', 28)}</span>
      </a>
      <dialog class="lightbox" aria-label="Project image preview">
        <div class="lightbox-controls">
          ${project.gallery.length > 1 ? `<div>
            <button type="button" class="icon-button" data-image-step="-1" aria-label="Previous image">${icon('back', 21)}</button>
            <span class="lightbox-count" aria-hidden="true"></span>
            <button type="button" class="icon-button" data-image-step="1" aria-label="Next image">${icon('arrow', 21)}</button>
          </div>` : ''}
          <form method="dialog"><button type="submit" class="icon-button" aria-label="Close preview" autofocus>${icon('close', 22)}</button></form>
        </div>
        <img alt=""><p role="status"></p>
      </dialog>
    </main>`
  });
}

export function notFound() {
  return shell({ title: 'Page not found | Abdelrahman Adwe Ali', description: 'Explore the portfolio and project case studies.',
    body: `<main id="main" class="container missing"><h1>Page not found.</h1>${link('Back to the portfolio', '/', 'button primary', 'back')}</main>` });
}

export function profilesMarkdown() {
  const contacts = person.socials.map(([name, href]) => `${name}: ${href}`).join('\n');
  return `# ${person.name}\n\nCairo, Egypt · ${person.email}\n\n${contacts}\n\nAl-Azhar University · B.Eng., Electronics & Electrical Communication · 2026\n2nd in class · Excellent with Honors\n\n` +
    profiles.map((profile) => `## ${profile.name}\n\n${profile.summary}\n\n**Skills**\n\n${profile.skills.map(([name]) => name).join(' · ')}\n\n**Project bullets**\n\n${profile.bullets.map((bullet) => '- ' + bullet).join('\n')}\n\n`).join('');
}
