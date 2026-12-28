import { additional, education, filters, languages, learning, person, profiles, projects, stats, tools } from './content.mjs';
import { capture } from './art/captures.mjs';
import { diagrams } from './art/diagrams.mjs';
import { errorResponse, handshake } from './art/handshake.mjs';
import { heroArt } from './art/hero.mjs';
import { projectArt } from './art/projects.mjs';
import { registerStory } from './art/register.mjs';
import { timeline } from './art/timeline.mjs';
import { asset, e, image, link, tags } from './html.mjs';
import { icon } from './icons.mjs';
import { include, shell } from './layout.mjs';

const route = (id) => '/work/' + id;
export const profileRoute = (id) => id === profiles[0].id ? '/skills' : '/skills/' + id;

const contactLinks = [
  ['mail', person.email, 'mailto:' + person.email],
  ['phone', person.phone, 'tel:' + person.phone.replaceAll(' ', '')],
  ...person.socials.filter(([name]) => name !== 'Facebook').map(([name, href]) => [name.toLowerCase(), name, href]),
  ['pin', person.location]
];

const contactItem = ([symbol, text, href]) => `<li>${href
  ? `<a href="${e(href)}"${href.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${icon(symbol, 18)}${e(text)}</a>`
  : `<span>${icon(symbol, 18)}${e(text)}</span>`}</li>`;

const toolRow = (side) => `<ul class="tools is-${side}">${tools[side].map(([symbol, name]) => `<li><span class="tile">${icon(symbol, 25)}</span><b>${e(name)}</b></li>`).join('')}</ul>`;

const factList = (facts) => `<dl class="facts">${facts.map(([value, description]) => `<div><dt>${e(value)}</dt><dd>${e(description)}</dd></div>`).join('')}</dl>`;

function projectCard(project, heading = 'h2') {
  return `<article class="card project-card is-${project.side ?? 'rtl'}" data-domains="${project.domains.join(' ')}" data-live>
    <div class="card-art">${projectArt(project.id)}</div>
    <div class="card-copy">
      <p class="kind">${e(project.kind)}</p>
      <${heading}><a href="${route(project.id)}">${e(project.title)}</a></${heading}>
      <p>${e(project.intro)}</p>
      ${tags(project.tags)}
    </div>
  </article>`;
}

// Quoted from the capture in static/assets/ucie-hw-log.webp.
const bringUpLog = [
  ['[1] Init DMA / Sideband FIFO / EMIO GPIO...'],
  ['[2] Programming PHY regs + starting training...'],
  ['[3] Bringing RDI up to ACTIVE...'],
  ['    SUCCESS: UCIe link is ACTIVE.', true],
  ['      Negotiated wid : x16'],
  ['      Negotiated spd : 8 GT/s'],
  ['[5] MainBand DMA loopback (1024 bytes)...'],
  ['    TEST RESULT: PASS', true]
];

function featured(project) {
  return `<article class="panel featured" data-reveal>
    <div class="featured-art" data-live>${projectArt(project.id)}</div>
    <div class="featured-copy">
      <p class="kind">${e(project.kind)}</p>
      <h3><a href="${route(project.id)}">${e(project.title)}</a></h3>
      <p>${e(project.intro)}</p>
      ${factList(project.facts)}
      <figure class="log"><figcaption>From the bring-up log on the board</figcaption><pre>${bringUpLog.map(([text, passed]) => passed ? `<b>${e(text)}</b>` : `<span>${e(text)}</span>`).join('')}</pre></figure>
      <span class="text-link" aria-hidden="true"><span>Open the case study</span>${icon('arrow')}</span>
    </div>
  </article>`;
}

const focus = [
  ['rtl', 'rtl', 'Digital design & verification', 'Pipelined CPUs and register-mapped IP in SystemVerilog, checked with UVM scoreboards, assertions and functional coverage.'],
  ['embedded', 'fw', 'Embedded firmware & FPGA', 'Bare-metal C for AVR peripherals and Zynq bring-up, down to register control and DMA transfers in Vitis.'],
  ['dsp', 'rtl', 'DSP & communications', 'Fixed-point FIR filters, and Python models for signal reconstruction, OFDM channel estimation and link analysis.']
];

export function home() {
  return shell({
    pathname: '/',
    title: 'Abdelrahman Adwe Ali | Digital IC Design, Verification & Embedded',
    description: 'RTL design, UVM verification, FPGA bring-up and bare-metal C. See the UCIe 3.0 PHY, MIPS32 SoC, APB UART, FIR filter and ATmega32 drivers.',
    body: `<main id="main">
<section class="hero" aria-labelledby="hero-title">
  <div class="container hero-inner">
    <div class="hero-copy">
      <p class="hero-badge rise"><span class="is-rtl">${icon('chip', 17)}Digital IC design &amp; verification</span><span class="is-fw">${icon('terminal', 17)}Embedded</span></p>
      <h1 id="hero-title" class="rise" style="--d:.05s">Abdelrahman <span class="patina">Adwe Ali</span></h1>
      <p class="hero-lede rise" style="--d:.1s">I design digital hardware in SystemVerilog, verify it with UVM, bring it up on FPGA, and write the bare-metal C that drives it.</p>
      <div class="hero-actions rise" style="--d:.15s">
        ${link('View my work', '/work', { className: 'button primary', symbol: 'arrow' })}
        ${link('Download CV', person.cv, { className: 'button outline', symbol: 'download' })}
      </div>
      <ul class="contact-list rise" style="--d:.2s">${contactLinks.map(contactItem).join('')}</ul>
    </div>
    ${heroArt()}
  </div>
  <div class="band">
    <ul class="container hero-stats">${stats.map(([symbol, value, label], index) => `<li class="is-${index % 2 ? 'fw' : 'rtl'}"><span class="tile">${icon(symbol, 25)}</span><b>${e(value)}</b> <small>${e(label)}</small></li>`).join('')}</ul>
  </div>
</section>
<section class="toolbox" aria-labelledby="tools-title">
  <h2 class="sr-only" id="tools-title">Tools I work with</h2>
  <div class="container interconnect" data-live>
    ${toolRow('rtl')}
    <div class="interconnect-bus" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><b>AXI</b></div>
    ${toolRow('fw')}
  </div>
</section>
<section class="band section" id="whoami" aria-labelledby="about-title">
  <div class="container about">
    <div class="about-copy" data-reveal>
      ${include('about')}
      <h2 id="about-title"><span class="prompt">$</span> whoami</h2>
      <p>I’m an Electronics &amp; Communication Engineering graduate from Al-Azhar University, second in my class with honors. I work on RTL design, design verification and FPGA prototyping.</p>
      <p>I started on the firmware side, writing bare-metal C drivers for the ATmega32’s timers, ADC and serial interfaces. That led me to RTL, to build the hardware those programs talk to: a five-stage MIPS32 SoC and a configurable APB UART, with tests for processor hazards, interrupts and serial transfers.</p>
      <p>For my team’s UCIe 3.0 PHY graduation project I wrote the Sideband link-management and register-access logic, built parts of the dual-die UVM environment, and helped bring the link up on an Ultra96-V2 FPGA. The project placed third in the Egypt Semiconductor Challenge.</p>
      ${link('Education and training', '/resume', { symbol: 'arrow' })}
    </div>
    <ul class="focus">${focus.map(([id, side, title, copy], index) => `<li data-reveal style="--d:${index * .07}s"><a class="card focus-card is-${side}" href="${profileRoute(id)}"><span class="tile">${icon(profiles.find((profile) => profile.id === id).icon, 25)}</span><span><b>${e(title)}</b><small>${e(copy)}</small></span>${icon('arrow', 20)}</a></li>`).join('')}</ul>
  </div>
  <div class="container story">
    <div class="section-head" data-reveal>
      <div><h2>One register write, from both sides</h2><p>The C that programs my UART, the APB transfers it turns into, and the RTL that answers. Register names and values are the real ones from the project.</p></div>
      ${link('Read about the UART', route('apb-uart'), { symbol: 'arrow' })}
    </div>
    <div data-reveal>${registerStory()}</div>
  </div>
</section>
<section class="section container" id="work" aria-labelledby="work-title">
  <div class="section-head" data-reveal>
    <div>${include('projects')}<h2 id="work-title">Selected work</h2></div>
    ${link(`All ${projects.length} projects`, '/work', { symbol: 'arrow' })}
  </div>
  ${featured(projects[0])}
  <div class="selected">${projects.slice(1, 5).map((project, index) => `<div data-reveal style="--d:${index * .06}s">${projectCard(project, 'h3')}</div>`).join('')}</div>
</section>
<section class="container closing" aria-labelledby="closing-title">
  <div class="panel closing-panel" data-reveal>
    <div class="closing-copy">
      <h2 id="closing-title">Have a block to build, verify or bring up?</h2>
      <p>Write to me about RTL design, verification, FPGA or embedded work.</p>
      <div class="hero-actions">
        ${link('Get in touch', '/contact', { className: 'button primary', symbol: 'arrow' })}
        ${link(person.email, 'mailto:' + person.email, { className: 'button outline', symbol: 'mail', before: true })}
      </div>
    </div>
    ${handshake()}
  </div>
</section>
</main>`
  });
}

export function work() {
  const count = (id) => projects.filter((project) => id === 'all' || project.domains.includes(id)).length;
  return shell({
    pathname: '/work',
    title: 'Projects | Abdelrahman Adwe Ali',
    description: 'Architecture, testbenches and results from projects in digital hardware, firmware and signal processing.',
    body: `<main id="main">
<div class="container page-head work-head">
  <div>${include('projects')}<h1>Projects</h1></div>
  <p>Digital hardware, firmware and signal processing. Each case study covers the design, the implementation and how it was verified.</p>
  <div class="filters" role="group" aria-label="Filter projects by field">${filters.map(([id, name], index) => `<button type="button" aria-pressed="${!index}" data-filter="${id}">${e(name)}<span>${count(id)}</span></button>`).join('')}</div>
  <p class="sr-only" role="status" data-filter-status></p>
</div>
<div class="container"><div class="project-grid" data-project-grid>${projects.map((project) => projectCard(project)).join('')}</div></div>
<section class="section container" aria-labelledby="more-title">
  <div class="section-head"><h2 id="more-title">Smaller projects and exercises</h2></div>
  <ul class="more-work">${additional.map(({ title, icon: symbol, side, body, href }) => `<li class="is-${side}"><span class="tile">${icon(symbol, 25)}</span><div><h3>${e(title)}</h3><p>${e(body)}</p>${href ? link('View repository', href) : ''}</div></li>`).join('')}</ul>
</section>
</main>`
  });
}

// Captured signals are drawn at reading size. Diagrams, plots and photos open in the preview.
function evidenceFigure({ file, label, note }) {
  const drawing = diagrams.get(file);
  const picture = drawing ?? (capture(file) ? '' : image(file, `alt="${e(label)}" loading="lazy" decoding="async"`));
  return `<figure class="evidence">
    ${picture ? `<a class="card" href="${asset(drawing ? file + '.svg' : file)}" data-lightbox="${e(label)}" aria-label="Enlarge: ${e(label)}">${picture}<span>${icon('zoom', 20)}</span></a>` : capture(file)}
    <figcaption><b>${e(label)}</b> ${e(note)}</figcaption>
  </figure>`;
}

export function caseStudy(project) {
  const index = projects.indexOf(project);
  const previous = projects.at(index - 1);
  const next = projects[(index + 1) % projects.length];
  const [source, ...files] = project.links;
  return shell({
    pathname: route(project.id),
    title: `${project.title} | Abdelrahman Adwe Ali`,
    description: project.intro,
    body: `<main id="main">
<header class="container case-head is-${project.side ?? 'rtl'}">
  <div class="case-title">
    ${link('All projects', '/work', { className: 'text-link back-link', symbol: 'back', before: true })}
    <p class="kind">${e(project.kind)}</p>
    <h1>${e(project.title)}</h1>
    <p>${e(project.detail)}</p>
    ${tags(project.tags)}
    ${source ? `<div class="hero-actions">${link(source[0], source[1], { className: 'button primary', symbol: 'github', before: true })}${files.length ? `<a class="button outline" href="#files"><span>Project files</span>${icon('down')}</a>` : ''}</div>` : ''}
  </div>
  <div class="panel case-art" data-live>${projectArt(project.id)}</div>
</header>
<section class="band case-brief" aria-labelledby="premise-title">
  <div class="container">
    <h2 id="premise-title">${e(project.premise)}</h2>
    <p>${e(project.challenge)}</p>
    ${project.facts ? factList(project.facts) : ''}
  </div>
</section>
<div class="container case-body">
  ${project.contributions.map(([heading, copy], row) => {
    const figures = project.evidence[row].map((entry) => project.gallery[entry]);
    return `<section class="chapter">
      <h2>${e(heading)}</h2>
      <div><p>${e(copy)}</p>${figures.length ? `<div class="evidence-grid" data-count="${figures.length}">${figures.map(evidenceFigure).join('')}</div>` : ''}</div>
    </section>`;
  }).join('')}
  ${files.length ? `<section class="chapter" id="files">
    <h2>Project files</h2>
    <div class="file-links">${project.links.map(([name, href]) => link(name, href, { className: 'button outline small', symbol: href.startsWith('/downloads') ? 'download' : 'external' })).join('')}</div>
  </section>` : ''}
</div>
<nav class="container case-nav" aria-label="More projects">
  ${[[previous, 'Previous project', 'back'], [next, 'Next project', 'arrow']].map(([item, text, symbol]) => `<a class="card" href="${route(item.id)}">${icon(symbol, 26)}<span><small>${text}</small><b>${e(item.title)}</b></span></a>`).join('')}
</nav>
<dialog class="lightbox" aria-label="Image preview">
  <div class="lightbox-bar">
    <p aria-live="polite"></p>
    ${project.gallery.filter(({ file }) => !capture(file)).length > 1 ? `<button type="button" data-step="-1" aria-label="Previous image">${icon('back', 22)}</button><button type="button" data-step="1" aria-label="Next image">${icon('arrow', 22)}</button>` : ''}
    <button type="button" data-close aria-label="Close preview" autofocus>${icon('close', 24)}</button>
  </div>
  <div class="lightbox-view"></div>
</dialog>
</main>`
  });
}

const byId = (list, id) => list.find((item) => item.id === id);

function skillRegion(profile, active) {
  const current = profile === active;
  return `<section class="region is-${profile.side}" data-region="${profile.id}"${current ? ' data-active' : ''}>
    <h2><a href="${profileRoute(profile.id)}" data-profile="${profile.id}"${current ? ' aria-current="page"' : ''}>${icon(profile.icon, 20)}<span>${e(profile.name)}</span></a></h2>
    <ul>${profile.skills.map(([name, symbol, note, projectId], index) => {
      const project = byId(projects, projectId);
      return `<li><button type="button" aria-pressed="${current && !index}" data-note="${e(note)}"${project ? ` data-project="${e(project.title)}" data-href="${route(project.id)}"` : ''}>${icon(symbol, 22)}<span>${e(name).replace(/\w+-(?:[A-Z]\d*|\d+)\b/g, '<span class="nowrap">$&</span>')}</span></button></li>`;
    }).join('')}</ul>
  </section>`;
}

// The five AXI channels, each running the way it does between a processor and programmable logic.
const channels = [['AW', 'fw'], ['W', 'fw'], ['B', 'rtl'], ['AR', 'fw'], ['R', 'rtl']];

function profilePanel(profile, active) {
  return `<article class="container profile" data-panel="${profile.id}"${profile === active ? '' : ' hidden'}>
    <div>
      <h2>${e(profile.name)}</h2>
      <p data-summary>${e(profile.summary)}</p>
      <div class="hero-actions">
        <button class="button outline small" type="button" data-copy="summary">${icon('copy')}<span>Copy summary</span></button>
        <button class="button outline small" type="button" data-copy="profile">${icon('copy')}<span>Copy full profile</span></button>
        ${link('All profiles (.md)', '/downloads/abdelrahman-adwe-profiles.md', { className: 'button outline small', symbol: 'download', before: true })}
      </div>
      <p class="copy-status" role="status"></p>
    </div>
    <div>
      <ul class="bullets">${profile.bullets.map((bullet) => `<li>${e(bullet)}</li>`).join('')}</ul>
      ${profile.projects.length ? `<div class="profile-projects">${profile.projects.map((id) => link(byId(projects, id).title, route(id), { symbol: 'arrow' })).join('')}</div>` : ''}
    </div>
  </article>`;
}

export function skills(profile) {
  const [name, symbol, note, projectId] = profile.skills[0];
  const project = byId(projects, projectId);
  const region = (id) => skillRegion(byId(profiles, id), profile);
  return shell({
    pathname: profileRoute(profile.id),
    title: `${profile.name} | Abdelrahman Adwe Ali`,
    description: profile.summary,
    body: `<main id="main" data-skills>
<div class="container page-head"><div>${include('skills')}<h1>Skills</h1></div><p>Laid out like the Zynq I worked on: software on the processor side, hardware in the logic, AXI in between. Pick a skill to see where I used it.</p></div>
<div class="container">
  <div class="device" data-live>
    <div class="readout is-${profile.side}" aria-live="polite">
      <span class="tile" data-readout-icon>${icon(symbol, 25)}</span>
      <p><b data-readout-name>${e(name)}</b><span data-readout-note>${e(note)}</span></p>
      <a class="text-link" data-readout-link${project ? ` href="${route(project.id)}"` : ' hidden'}><span>${project ? e(project.title) : ''}</span>${icon('arrow')}</a>
    </div>
    <div class="device-half is-fw"><p>PS <span>Processing system</span></p>${region('embedded')}${region('systems')}</div>
    <div class="axi" aria-hidden="true">${channels.map(([channel, side], index) => `<span class="is-${side}" data-from="${side}"><b>${channel}</b><i style="--at:${index * -.7}s"></i></span>`).join('')}</div>
    <div class="device-half is-rtl"><p>PL <span>Programmable logic</span></p>${region('rtl')}${region('dsp')}</div>
  </div>
</div>
<div class="section">${profiles.map((item) => profilePanel(item, profile)).join('')}</div>
</main>`
  });
}

export function resume() {
  return shell({
    pathname: '/resume',
    title: 'Resume | Abdelrahman Adwe Ali',
    description: 'Education, training and background in electronics, firmware and digital design, with a CV to download.',
    body: `<main id="main">
<div class="container page-head">
  <div>${include('resume')}<h1>Resume</h1></div>
  <div><p>I’m an Electronics &amp; Communication Engineering graduate from Al-Azhar University. I started by writing firmware for microcontrollers, then moved into RTL and verification to build the hardware those programs talk to.</p>${link('Download CV', person.cv, { className: 'button primary', symbol: 'download' })}</div>
</div>
<div class="container">${timeline()}</div>
<section class="section container" aria-labelledby="education-title">
  <div class="section-head"><h2 id="education-title">Education</h2></div>
  <div class="education">
    <div class="panel is-rtl"><span class="tile">${icon('degree', 28)}</span><div><h3>${e(education.school)}</h3><p>${e(education.degree)}</p><p><b>${e(education.honors)}</b></p></div><span class="year">${e(education.year)}</span></div>
    <div class="panel is-fw"><span class="tile">${icon('languages', 28)}</span><dl>${languages.map(([name, level]) => `<div><dt>${e(name)}</dt><dd>${e(level)}</dd></div>`).join('')}</dl></div>
  </div>
</section>
<section class="band section" aria-labelledby="training-title">
  <div class="container">
    <div class="section-head"><h2 id="training-title">Training and self-study</h2></div>
    <ul class="training">${learning.map((item) => `<li class="card is-${item.side}" data-reveal><span class="tile">${icon(item.icon, 25)}</span><p class="kind">${e(item.meta)}</p><h3>${e(item.title)}</h3><p>${e(item.body)}</p><div>${item.links.map(([name, href]) => link(name, href)).join('')}</div></li>`).join('')}</ul>
  </div>
</section>
</main>`
  });
}

const field = (name, text, attributes, tag = 'input') => `<label><span>${text}</span><${tag} name="${name}" ${attributes} required>${tag === 'textarea' ? '</textarea>' : ''}</label>`;

export function contact() {
  const details = [
    ['mail', 'Email', person.email, 'mailto:' + person.email],
    ['phone', 'Phone', person.phone, 'tel:' + person.phone.replaceAll(' ', '')],
    ...person.socials.map(([name, href]) => [name.toLowerCase(), name, name === 'WhatsApp' ? person.phone : href.split('/').at(-1), href]),
    ['pin', 'Location', person.location]
  ];
  return shell({
    pathname: '/contact',
    title: 'Contact | Abdelrahman Adwe Ali',
    description: 'Send Abdelrahman Adwe Ali a message about RTL design, verification, FPGA or embedded work.',
    body: `<main id="main">
<div class="container page-head"><div>${include('contact')}<h1>Get in touch</h1></div><p>Write to me about RTL design, verification, FPGA or embedded work. The link below is up, so go ahead.</p></div>
<div class="container">
  <div class="link-up" data-link aria-hidden="true">
    <div class="node is-fw"><span class="tile">${icon('terminal', 28)}</span><b>You</b></div>
    <div class="lanes"><i></i><i></i><i></i><i></i><i></i><i></i><span class="flits"></span><span class="ack"></span></div>
    <div class="node is-rtl"><span class="tile">${image('portrait.webp', 'alt=""')}</span><b>Abdelrahman</b></div>
    <ol>${['RESET', 'SBINIT', 'MBINIT', 'MBTRAIN', 'LINKINIT', 'ACTIVE'].map((state, index) => `<li style="--i:${index}">${state}</li>`).join('')}</ol>
  </div>
  <div class="contact-grid">
    <section class="panel contact-form" aria-labelledby="form-title">
      <h2 id="form-title">Send a message</h2>
      <form action="/api/contact" method="post" data-contact-form>
        ${field('name', 'Name', 'type="text" autocomplete="name" maxlength="100"')}
        ${field('email', 'Email', 'type="email" autocomplete="email" maxlength="254"')}
        ${field('subject', 'Subject', 'type="text" maxlength="150"')}
        ${field('message', 'Message', 'rows="6" maxlength="5000"', 'textarea')}
        <div hidden><label>Website <input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>
        <button class="button primary" type="submit" disabled><span>Send message</span>${icon('send')}</button>
        <p class="form-status" role="status" aria-atomic="true"></p>
        <noscript><p>The form needs JavaScript. You can <a class="text-link" href="mailto:${e(person.email)}">email me directly</a> instead.</p></noscript>
      </form>
    </section>
    <section aria-labelledby="details-title">
      <h2 class="sr-only" id="details-title">Contact details</h2>
      <ul class="contact-details">${details.map(([symbol, name, value, href]) => {
        const body = `<span class="tile">${icon(symbol, 23)}</span><span><small>${name}</small><b>${e(value)}</b></span>`;
        return `<li>${href ? `<a href="${e(href)}"${href.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${body}${icon(href.startsWith('https:') ? 'external' : 'arrow', 19)}</a>` : `<div>${body}</div>`}</li>`;
      }).join('')}</ul>
    </section>
  </div>
</div>
</main>`
  });
}

export function notFound() {
  return shell({
    title: 'Page not found | Abdelrahman Adwe Ali',
    description: 'There is no page at this address.',
    body: `<main id="main" class="container missing">
  <div><p class="kind">404</p><h1>Nothing is mapped at this address</h1><p>The decoder found no page here, so the bus answered with an error. The projects are one hop away.</p>
    <div class="hero-actions">${link('Back to home', '/', { className: 'button primary', symbol: 'arrow' })}${link('See the projects', '/work', { className: 'button outline', symbol: 'arrow' })}</div></div>
  ${errorResponse()}
</main>`
  });
}

export function profilesMarkdown() {
  const contacts = person.socials.map(([name, href]) => `${name}: ${href}`).join('\n');
  return `# ${person.name}\n\n${person.location} · ${person.email}\n\n${contacts}\n\n${education.school} · ${education.degree} · ${education.year}\n${education.honors}\n\n` +
    profiles.map((profile) => `## ${profile.name}\n\n${profile.summary}\n\n**Skills**\n\n${profile.skills.map(([name]) => name).join(' · ')}\n\n**Project bullets**\n\n${profile.bullets.map((bullet) => '- ' + bullet).join('\n')}\n\n`).join('');
}
