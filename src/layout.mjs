import { person, site } from './content.mjs';
import { asset, e, link } from './html.mjs';
import { icon } from './icons.mjs';

const pages = [['Home', '/'], ['Projects', '/work'], ['Skills', '/skills'], ['Resume', '/resume'], ['Contact', '/contact']];

// An A drawn as two traces: copper for hardware, verdigris for firmware, joined by a bus.
const logo = `<svg viewBox="0 0 40 40" fill="none" stroke-width="3.2" stroke-linecap="square" aria-hidden="true">
  <path d="M10 1.5h28.5V30L30 38.5H1.5V10Z" fill="#121b27" stroke="#34475f" stroke-width="1.5"/>
  <path d="M10 31V17.5L17 10.5h3" stroke="#ff9f6b"/><path d="M30 31V17.5L23 10.5h-3" stroke="#74e0cc"/>
  <path d="M10 23.5h10" stroke="#ff9f6b"/><path d="M20 23.5h10" stroke="#74e0cc"/>
  <circle cx="10" cy="23.5" r="2.9" fill="#ff9f6b"/><circle cx="30" cy="23.5" r="2.9" fill="#74e0cc"/>
</svg>`;

const brand = `<a class="brand" href="/" aria-label="${e(person.name)}, home">${logo}<span>Abdelrahman Adwe</span></a>`;

const socials = [
  ...person.socials,
  ['Email', 'mailto:' + person.email]
].map(([name, href]) => `<a href="${e(href)}" aria-label="${name}"${href.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${icon(name === 'Email' ? 'mail' : name.toLowerCase(), 21)}</a>`).join('');

// Chromium prepares a page as soon as the pointer rests on its link. site.js covers the other browsers.
const speculationRules = JSON.stringify({
  prerender: [{
    where: { and: [
      { href_matches: '/*' },
      { not: { href_matches: ['/downloads/*', '/api/*', '/assets/*'] } },
      { not: { selector_matches: '[data-profile], [data-lightbox], [href*="#"]' } }
    ] },
    eagerness: 'moderate'
  }]
});

function navigation(pathname) {
  return pages.map(([name, href]) => {
    const current = pathname === href ? 'page' : pathname.startsWith(href + '/') ? 'true' : '';
    return `<a href="${href}"${current ? ` aria-current="${current}"` : ''}>${current ? '<span class="nav-pill"></span>' : ''}${name}</a>`;
  }).join('');
}

const personData = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: person.name,
  url: site,
  email: 'mailto:' + person.email,
  jobTitle: 'Digital Design, Verification and Embedded Engineer',
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Al-Azhar University' },
  address: { '@type': 'PostalAddress', addressLocality: 'Cairo', addressCountry: 'EG' },
  sameAs: person.socials.filter(([name]) => name !== 'WhatsApp').map(([, href]) => href)
});

export function shell({ title, description, body, pathname, head = '' }) {
  const canonical = pathname ? site + (pathname === '/' ? '' : pathname) : '';
  const shareImage = site + '/og-image.jpg';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
<meta name="theme-color" content="#0b1018">
${canonical ? `<link rel="canonical" href="${canonical}">
<meta property="og:url" content="${canonical}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${e(person.name)}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:image" content="${shareImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="${asset('chakra-petch-700.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${asset('dm-sans.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('site.css')}">
<script>document.documentElement.classList.add('js')</script>
<script type="module" src="${asset('site.js')}" onerror="document.documentElement.classList.remove('js')"></script>
<script type="speculationrules">${speculationRules}</script>${pathname === '/' ? `\n<script type="application/ld+json">${personData}</script>` : ''}${head}
</head>
<body id="top">
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <div class="container header-inner">
    ${brand}
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="navigation" aria-label="Open menu">${icon('menu', 26)}${icon('close', 26)}</button>
    <nav id="navigation" class="navigation" aria-label="Main">${navigation(pathname ?? '')}${link('Download CV', person.cv, { className: 'button primary nav-cv', symbol: 'download' })}</nav>
    ${link('Download CV', person.cv, { className: 'button outline small header-cv', symbol: 'download' })}
  </div>
</header>
${body}
<footer class="site-footer">
  <div class="footer-clock" aria-hidden="true"></div>
  <div class="container footer-inner">
    <div>${brand}<small>© ${new Date().getUTCFullYear()} ${e(person.name)}</small></div>
    <nav class="footer-nav" aria-label="Footer">${pages.map(([name, href]) => `<a href="${href}">${name}</a>`).join('')}</nav>
    <div class="footer-social">${socials}</div>
  </div>
</footer>
</body>
</html>
`;
}

// The same line in both languages: SystemVerilog on the left, C on the right.
export const include = (name) => `<span class="include" aria-hidden="true"><span><b>\`include</b> "${name}.svh"</span><span><i>#include</i> "${name}.h"</span></span>`;
