const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const easing = 'cubic-bezier(.16, 1, .3, 1)';

// Menu
const toggle = $('.menu-toggle');
const navigation = $('.navigation');
const compact = matchMedia('(max-width: 860px)');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  navigation.classList.toggle('open', open);
}

const menuOpen = () => navigation.classList.contains('open');
toggle.addEventListener('click', () => setMenu(!menuOpen()));
navigation.addEventListener('click', (event) => event.target.closest('a') && setMenu(false));
compact.addEventListener('change', () => setMenu(false));
document.addEventListener('click', (event) => menuOpen() && !event.target.closest('.site-header') && setMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !menuOpen()) return;
  setMenu(false);
  toggle.focus();
});

// Browsers without speculation rules fetch the next page when a link is hovered or touched.
if (!HTMLScriptElement.supports?.('speculationrules')) {
  const fetched = new Set([location.pathname]);
  const prefetch = (event) => {
    const link = event.target.closest?.('a[href^="/"]');
    if (!link || link.hash || link.hasAttribute('download') || fetched.has(link.pathname)) return;
    fetched.add(link.pathname);
    document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: link.pathname }));
  };
  document.addEventListener('pointerover', prefetch, { passive: true });
  document.addEventListener('touchstart', prefetch, { passive: true });
}

// Drawings loop only while they are on screen.
const live = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) target.classList.toggle('is-live', isIntersecting);
}, { rootMargin: '80px' });
$$('[data-live]').forEach((drawing) => live.observe(drawing));

// Content fades in on its way up. Anything already passed is shown straight away, so nothing stays blank.
const reveal = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting, boundingClientRect } of entries) {
    if (!isIntersecting && boundingClientRect.top > 0) continue;
    target.classList.add('is-in');
    reveal.unobserve(target);
  }
}, { rootMargin: '0px 0px -5% 0px' });
$$('[data-reveal]').forEach((item) => reveal.observe(item));

// Project filter
const grid = $('[data-project-grid]');
if (grid) {
  const buttons = $$('[data-filter]');
  const cards = [...grid.children];
  const status = $('[data-filter-status]');
  let running = [];

  function applyFilter(button) {
    const filter = button.dataset.filter;
    const before = new Map(cards.filter((card) => !card.hidden).map((card) => [card, card.getBoundingClientRect()]));
    running.forEach((animation) => animation.cancel());
    running = [];
    for (const item of buttons) item.setAttribute('aria-pressed', item === button);
    grid.toggleAttribute('data-filtered', filter !== 'all');
    for (const card of cards) card.hidden = filter !== 'all' && !card.dataset.domains.split(' ').includes(filter);

    const visible = cards.filter((card) => !card.hidden);
    status.textContent = `${visible.length} projects shown`;
    history.replaceState(null, '', filter === 'all' ? location.pathname : '#' + filter);
    if (calm.matches) return;
    const after = visible.map((card) => [card, card.getBoundingClientRect()]);
    for (const [card, to] of after) {
      const from = before.get(card);
      const moved = from && (from.left !== to.left || from.top !== to.top);
      if (from && !moved) continue;
      running.push(card.animate(from
        ? [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }]
        : [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing }));
    }
  }

  for (const button of buttons) button.addEventListener('click', () => applyFilter(button));
  const linked = buttons.find((button) => button.dataset.filter === location.hash.slice(1));
  if (linked) applyFilter(linked);
}

// Skills
const skills = $('[data-skills]');
if (skills) {
  const readout = $('.readout', skills);
  const tiles = $$('.region button', skills);
  const project = $('[data-readout-link]', readout);

  function choose(tile) {
    for (const item of tiles) item.setAttribute('aria-pressed', item === tile);
    const side = tile.closest('.region').classList.contains('is-fw') ? 'is-fw' : 'is-rtl';
    readout.classList.remove('is-fw', 'is-rtl');
    readout.classList.add(side);
    $('[data-readout-icon]', readout).replaceChildren($('.icon', tile).cloneNode(true));
    $('[data-readout-name]', readout).textContent = tile.textContent;
    $('[data-readout-note]', readout).textContent = tile.dataset.note;
    project.hidden = !tile.dataset.href;
    if (tile.dataset.href) project.href = tile.dataset.href;
    $('span', project).textContent = tile.dataset.project ?? '';
  }

  function showProfile(id) {
    for (const region of $$('.region', skills)) region.toggleAttribute('data-active', region.dataset.region === id);
    for (const link of $$('[data-profile]', skills)) {
      if (link.dataset.profile === id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    for (const panel of $$('[data-panel]', skills)) panel.hidden = panel.dataset.panel !== id;
    document.title = document.title.replace(/^.*?(?= \| )/, $(`[data-panel="${id}"] h2`, skills).textContent);
  }

  skills.addEventListener('click', (event) => {
    const tile = event.target.closest('.region button');
    const link = event.target.closest('[data-profile]');
    if (tile) {
      choose(tile);
      const { region } = tile.closest('.region').dataset;
      if (!$(`[data-region="${region}"][data-active]`, skills)) {
        showProfile(region);
        history.replaceState({ profile: region }, '', $(`[data-profile="${region}"]`, skills).href);
      }
    } else if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
      event.preventDefault();
      showProfile(link.dataset.profile);
      choose($('button', link.closest('.region')));
      history.replaceState({ profile: link.dataset.profile }, '', link.href);
    }
  });

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const active = document.activeElement;
      const area = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
      area.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
      document.body.append(area);
      area.select();
      const copied = document.execCommand('copy');
      area.remove();
      active?.focus();
      if (!copied) throw new Error('Clipboard unavailable');
    }
  }

  for (const button of $$('[data-copy]', skills)) {
    button.addEventListener('click', async () => {
      const panel = button.closest('[data-panel]');
      const summary = $('[data-summary]', panel).textContent;
      const names = $$(`[data-region="${panel.dataset.panel}"] button`, skills).map((tile) => tile.textContent).join(', ');
      const bullets = $$('.bullets li', panel).map((item) => '- ' + item.textContent).join('\n');
      const status = $('.copy-status', panel);
      try {
        await copyText(button.dataset.copy === 'summary' ? summary : `${summary}\n\nSkills\n${names}\n\nProject bullets\n${bullets}`);
        status.textContent = 'Copied to the clipboard.';
      } catch {
        status.textContent = 'Copying is blocked here. Download the profiles instead.';
      }
    });
  }
}

// Resume timeline: a cursor that reads every signal at one moment.
const timeline = $('[data-timeline]');
if (timeline) {
  const cursor = $('.timeline-cursor', timeline);
  const date = $('span', cursor);
  const rows = $$('li', timeline);
  const lane = $('.timeline-axis div', timeline);
  const { first, months } = timeline.dataset;
  const format = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' });

  timeline.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const bounds = lane.getBoundingClientRect();
    const month = (event.clientX - bounds.left) / bounds.width * months;
    const inside = month >= 0 && month < months;
    timeline.classList.toggle('probing', inside);
    if (!inside) return;
    cursor.style.transform = `translateX(${event.clientX - timeline.getBoundingClientRect().left}px)`;
    cursor.classList.toggle('flip', month > months * .9);
    date.textContent = format.format(new Date(Number(first), Math.floor(month)));
    for (const row of rows) row.classList.toggle('high', month >= row.dataset.start && month < row.dataset.end);
  });
  timeline.addEventListener('pointerleave', () => timeline.classList.remove('probing'));
}

// Contact form
const form = $('[data-contact-form]');
if (form) {
  const submit = $('button[type="submit"]', form);
  const caption = $('span', submit);
  const status = $('.form-status', form);
  const wires = $('[data-link]');
  const sendError = 'Message sending is unavailable right now. Please try again or email me directly.';
  let previousPayload = '';
  let submissionId;

  function report(state, text) {
    status.dataset.state = state;
    status.textContent = text;
    wires.dataset.link = state === 'success' ? 'delivered' : '';
  }

  submit.disabled = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const payload = JSON.stringify(Object.fromEntries(new FormData(form)));
    submit.disabled = true;
    caption.textContent = 'Sending…';
    status.textContent = '';
    wires.dataset.link = 'sending';

    try {
      if (payload !== previousPayload) {
        submissionId = crypto.randomUUID();
        previousPayload = payload;
      }
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submissionId },
        body: payload,
        signal: AbortSignal.timeout(15000)
      });
      const result = await response.json();
      if (response.ok && result?.ok === true) {
        form.reset();
        previousPayload = '';
        report('success', 'Message sent. Thanks for reaching out!');
      } else {
        report('error', response.status === 400 && typeof result?.error === 'string' ? result.error : sendError);
      }
    } catch {
      report('error', sendError);
    } finally {
      submit.disabled = false;
      caption.textContent = 'Send message';
    }
  });
}

// Image preview
const lightbox = $('.lightbox');
if (lightbox?.showModal) {
  const figures = $$('[data-lightbox]');
  const view = $('.lightbox-view', lightbox);
  const caption = $('p', lightbox);
  let current = 0;

  function show(index) {
    current = (index + figures.length) % figures.length;
    const label = figures[current].dataset.lightbox;
    const picture = $('img, .diagram', figures[current]).cloneNode(true);
    if (picture.matches('img')) picture.loading = 'eager';
    view.replaceChildren(picture);
    view.scrollTo(0, 0);
    caption.textContent = figures.length > 1 ? `${label} (${current + 1} of ${figures.length})` : label;
  }

  figures.forEach((figure, index) => figure.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(index);
    lightbox.showModal();
  }));
  lightbox.addEventListener('click', (event) => {
    const step = event.target.closest('[data-step]');
    if (step) show(current + Number(step.dataset.step));
    else if (event.target.closest('[data-close]') || event.target === view) lightbox.close();
  });
  lightbox.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step && figures.length > 1) show(current + step);
  });
  lightbox.addEventListener('close', () => figures[current].focus());
}

// The 404 page shows which address was asked for.
const path = $('[data-path]');
if (path) path.textContent = location.pathname.length > 26 ? location.pathname.slice(0, 25) + '…' : location.pathname;
