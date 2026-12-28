document.documentElement.classList.add('enhanced');
if (!('onpagereveal' in window)) document.documentElement.classList.add('page-enter');

const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');
const compactNavigation = matchMedia('(max-width: 760px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  navigation.classList.toggle('open', open);
  navigation.inert = compactNavigation.matches && !open;
}

setMenu(false);
menu.addEventListener('click', () => {
  navigation.classList.add('menu-animated');
  setMenu(menu.getAttribute('aria-expanded') !== 'true');
});
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
compactNavigation.addEventListener('change', () => setMenu(false));

const easeOut = 'cubic-bezier(.16, 1, .3, 1)';
const filterGrid = document.querySelector('[data-filter-grid]');
if (filterGrid) {
  const bar = document.querySelector('.filter-bar');
  const indicator = bar.querySelector('.filter-indicator');
  const filters = [...bar.querySelectorAll('[data-filter]')];
  const status = document.querySelector('#filter-status');
  const cards = [...filterGrid.children];
  const domains = cards.map((card) => card.dataset.domains.split(' '));
  const exits = new Set();
  const animations = new Set();
  let active = bar.querySelector('[aria-pressed="true"]');
  let indicatorAnimation;

  function positionIndicator(animate = false) {
    const bounds = bar.getBoundingClientRect();
    const previous = indicator.getBoundingClientRect();
    const target = active.getBoundingClientRect();
    indicatorAnimation?.cancel();
    const end = {
      transform: `translate(${target.left - bounds.left}px, ${target.top - bounds.top}px)`,
      width: `${target.width}px`,
      height: `${target.height}px`
    };
    Object.assign(indicator.style, end);
    bar.setAttribute('data-positioned', '');
    if (animate && !reducedMotion.matches && previous.width) {
      indicatorAnimation = indicator.animate([{
        transform: `translate(${previous.left - bounds.left}px, ${previous.top - bounds.top}px)`,
        width: `${previous.width}px`,
        height: `${previous.height}px`
      }, end], { duration: 380, easing: easeOut });
    }
  }

  function animateCard(card, frames, options, onFinish) {
    const animation = card.animate(frames, { easing: easeOut, ...options });
    animations.add(animation);
    animation.addEventListener('finish', () => {
      animations.delete(animation);
      onFinish?.();
    }, { once: true });
  }

  function clearAnimations() {
    for (const animation of animations) animation.cancel();
    for (const exit of exits) exit.remove();
    animations.clear();
    exits.clear();
  }

  function applyFilter(filter) {
    if (filter === active) return;
    const animate = !reducedMotion.matches;
    const previous = new Map();
    if (animate) {
      for (const card of cards) {
        if (!card.hidden) previous.set(card, card.getBoundingClientRect());
      }
    }

    clearAnimations();
    active.setAttribute('aria-pressed', 'false');
    active = filter;
    active.setAttribute('aria-pressed', 'true');
    positionIndicator(animate);

    const selected = filter.dataset.filter;
    cards.forEach((card, index) => {
      card.hidden = selected !== 'all' && !domains[index].includes(selected);
    });
    const visible = cards.filter((card) => !card.hidden);
    status.textContent = `${visible.length} ${visible.length === 1 ? 'project' : 'projects'}`;
    if (!animate) return;

    const grid = filterGrid.getBoundingClientRect();
    const current = visible.map((card) => [card, card.getBoundingClientRect()]);
    for (const [card, before] of previous) {
      if (!card.hidden) continue;
      const exit = card.cloneNode(true);
      exit.hidden = false;
      exit.inert = true;
      exit.classList.add('filter-exit');
      Object.assign(exit.style, {
        left: `${before.left - grid.left}px`, top: `${before.top - grid.top}px`,
        width: `${before.width}px`, height: `${before.height}px`
      });
      filterGrid.append(exit);
      exits.add(exit);
      animateCard(exit, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.98)' }], { duration: 170 }, () => {
        exit.remove();
        exits.delete(exit);
      });
    }
    current.forEach(([card, after], index) => {
      const before = previous.get(card);
      if (before) {
        const x = before.left - after.left;
        const y = before.top - after.top;
        if (x || y) animateCard(card, [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 380 });
        return;
      }
      animateCard(card, [{ opacity: 0, transform: 'translateY(10px) scale(.98)' }, { opacity: 1, transform: 'none' }], {
        duration: 340, delay: Math.min(index, 4) * 25, fill: 'backwards'
      });
    });
  }

  positionIndicator();
  for (const filter of filters) filter.addEventListener('click', () => applyFilter(filter));
  window.addEventListener('resize', () => positionIndicator());
  document.fonts?.ready.then(() => positionIndicator());
  reducedMotion.addEventListener('change', () => {
    clearAnimations();
    positionIndicator();
  });
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const reveals = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.removeAttribute('data-reveal-pending');
      entry.target.setAttribute('data-in-view', '');
      reveals.unobserve(entry.target);
    }
  });

  for (const item of document.querySelectorAll('[data-reveal]')) {
    if (item.closest('[data-filter-grid]') || item.getBoundingClientRect().top < window.innerHeight) continue;
    item.setAttribute('data-reveal-pending', '');
    reveals.observe(item);
  }
}

const circuit = document.querySelector('[data-circuit]');
if (circuit && 'IntersectionObserver' in window) {
  const circuitVisibility = new IntersectionObserver(([entry]) => {
    circuit.toggleAttribute('data-circuit-visible', entry.isIntersecting);
  });
  circuitVisibility.observe(circuit);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const active = document.activeElement;
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.append(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    active?.focus();
    if (!copied) throw new Error('Clipboard unavailable');
  }
}

const skillBoard = document.querySelector('[data-skill-board]');
if (skillBoard) {
  const compactPinout = matchMedia('(max-width: 760px)');
  const pins = [...skillBoard.querySelectorAll('[data-pin]')];
  const readout = skillBoard.querySelector('#skill-readout');
  const number = readout.querySelector('[data-readout-number]');
  const name = readout.querySelector('[data-readout-name]');
  const note = readout.querySelector('[data-readout-note]');
  const project = readout.querySelector('.readout-link');
  const projectName = project.querySelector('span');
  const status = skillBoard.querySelector('[data-pin-status]');
  let selected = pins[0];

  function placeReadout() {
    if (compactPinout.matches) selected.closest('.skill-pin').append(readout);
    else skillBoard.insertBefore(readout, status);
  }

  placeReadout();
  compactPinout.addEventListener('change', placeReadout);
  for (const pin of pins) {
    pin.disabled = false;
    pin.addEventListener('click', () => {
      if (pin === selected) return;
      selected.setAttribute('aria-pressed', 'false');
      selected = pin;
      selected.setAttribute('aria-pressed', 'true');

      const { pin: index, note: description, project: title, projectUrl } = pin.dataset;
      const skill = pin.querySelector('[data-skill-name]').textContent;
      number.textContent = index;
      name.textContent = skill;
      note.textContent = description;
      project.hidden = !projectUrl;
      projectName.textContent = title ?? '';
      if (projectUrl) project.href = projectUrl;
      else project.removeAttribute('href');
      if (compactPinout.matches) placeReadout();
      status.textContent = `Pin ${index}, ${skill}. ${description}`;
    });
  }
}

for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const panel = button.closest('.profile-panel');
    const summary = panel.querySelector('[data-summary]').textContent;
    const skills = [...skillBoard.querySelectorAll('[data-skill-name]')].map((item) => item.textContent).join(', ');
    const bullets = [...panel.querySelectorAll('.profile-details li')].map((item) => '- ' + item.textContent).join('\n');
    const status = panel.querySelector('.copy-status');
    try {
      await copyText(button.dataset.copy === 'summary' ? summary : `${summary}\n\nSkills\n${skills}\n\nProject bullets\n${bullets}`);
      status.textContent = 'Copied to clipboard.';
    } catch {
      status.textContent = 'Copy unavailable. Download the profiles below.';
    }
  });
}

const contactForm = document.querySelector('[data-contact-form]');
if (contactForm) {
  const submit = contactForm.querySelector('button[type="submit"]');
  const caption = submit.querySelector('span');
  const status = document.querySelector('.contact-status');
  const signal = document.querySelector('[data-contact-signal]');
  const sendError = 'Message sending is unavailable right now. Please try again or email me directly.';
  let previousPayload = '';
  let submissionId;

  submit.disabled = false;
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;

    const payload = JSON.stringify(Object.fromEntries(new FormData(contactForm)));
    submit.disabled = true;
    caption.textContent = 'Sending…';
    status.textContent = 'Sending your message…';
    status.removeAttribute('data-state');
    signal.removeAttribute('data-delivered');

    try {
      if (payload !== previousPayload) {
        submissionId = crypto.randomUUID();
        previousPayload = payload;
      }
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submissionId },
        body: payload,
        signal: AbortSignal.timeout(15000)
      });
      const result = await response.json();
      if (!response.ok || result?.ok !== true) {
        status.dataset.state = 'error';
        status.textContent = response.status === 400 && typeof result?.error === 'string'
          ? result.error : sendError;
        return;
      }

      contactForm.reset();
      previousPayload = '';
      status.dataset.state = 'success';
      status.textContent = 'Message sent. Thanks for reaching out!';
      signal.setAttribute('data-delivered', '');
    } catch {
      status.dataset.state = 'error';
      status.textContent = sendError;
    } finally {
      submit.disabled = false;
      caption.textContent = 'Send message';
    }
  });
}

const lightbox = document.querySelector('.lightbox');
if (lightbox?.showModal) {
  const figures = [...document.querySelectorAll('[data-lightbox]')];
  const preview = lightbox.querySelector('img');
  const caption = lightbox.querySelector('p');
  const count = lightbox.querySelector('.lightbox-count');
  let trigger = null;
  let current = 0;

  function showFrame(index) {
    current = (index + figures.length) % figures.length;
    const figure = figures[current];
    preview.src = figure.href;
    preview.alt = figure.dataset.caption;
    caption.textContent = figure.dataset.caption;
    if (count) count.textContent = `${current + 1} / ${figures.length}`;
  }

  figures.forEach((figure, index) => {
    figure.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = figure;
      showFrame(index);
      lightbox.showModal();
    });
  });

  for (const button of lightbox.querySelectorAll('[data-image-step]')) {
    button.addEventListener('click', () => showFrame(current + Number(button.dataset.imageStep)));
  }
  lightbox.addEventListener('keydown', (event) => {
    if (!count || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showFrame(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('close', () => {
    trigger?.focus();
    preview.removeAttribute('src');
  });
}
