document.documentElement.classList.add('enhanced');

const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  navigation.classList.toggle('open', open);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));

const filters = [...document.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('.project-card')];
for (const filter of filters) {
  filter.addEventListener('click', () => {
    const selected = filter.dataset.filter;
    for (const option of filters) option.setAttribute('aria-pressed', String(option === filter));
    for (const card of cards) {
      card.hidden = selected !== 'all' && !card.dataset.domains.split(' ').includes(selected);
    }
    const count = cards.filter((card) => !card.hidden).length;
    document.querySelector('#filter-status').textContent = `${count} projects shown.`;
  });
}

const tabList = document.querySelector('.profile-tabs');
if (tabList) {
  const tabs = [...tabList.querySelectorAll('[data-tab]')];
  const panels = [...document.querySelectorAll('[data-profile]')];
  tabList.setAttribute('role', 'tablist');

  function activate(tab, focus = false) {
    for (const option of tabs) {
      option.setAttribute('aria-selected', String(option === tab));
      option.tabIndex = option === tab ? 0 : -1;
    }
    for (const panel of panels) panel.hidden = panel.dataset.profile !== tab.dataset.tab;
    if (focus) tab.focus();
  }

  for (const tab of tabs) {
    tab.setAttribute('role', 'tab');
    tab.removeAttribute('aria-pressed');
    tab.setAttribute('aria-controls', 'profile-' + tab.dataset.tab);
    tab.addEventListener('click', () => activate(tab));
  }

  for (const panel of panels) {
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', 'tab-' + panel.dataset.profile);
  }

  tabList.addEventListener('keydown', (event) => {
    const current = tabs.indexOf(event.target);
    if (current < 0) return;
    const positions = {
      ArrowLeft: (current + tabs.length - 1) % tabs.length,
      ArrowRight: (current + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!(event.key in positions)) return;
    event.preventDefault();
    activate(tabs[positions[event.key]], true);
  });

  for (const link of document.querySelectorAll('[data-go-profile]')) {
    link.addEventListener('click', () => activate(tabs.find((tab) => tab.dataset.tab === link.dataset.goProfile)));
  }
  activate(tabs[0]);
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

for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const panel = button.closest('.profile-panel');
    const summary = panel.querySelector('[data-summary]').textContent;
    const skills = [...panel.querySelectorAll('.tags li')].map((item) => item.textContent).join(', ');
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

const lightbox = document.querySelector('.lightbox');
if (lightbox?.showModal) {
  const preview = lightbox.querySelector('img');
  const caption = lightbox.querySelector('p');
  let trigger = null;
  for (const imageLink of document.querySelectorAll('[data-lightbox]')) {
    imageLink.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = imageLink;
      preview.src = imageLink.href;
      preview.alt = imageLink.dataset.caption;
      caption.textContent = imageLink.dataset.caption;
      lightbox.showModal();
    });
  }
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox.addEventListener('close', () => {
    trigger?.focus();
    preview.removeAttribute('src');
  });
}
