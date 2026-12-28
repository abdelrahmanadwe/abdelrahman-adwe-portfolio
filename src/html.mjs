import { icon } from './icons.mjs';

export const e = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const files = new Map();

// The build registers every file in static/assets under its original name.
export function registerAsset(name, details) {
  files.set(name, details);
}

export function asset(name) {
  const file = files.get(name);
  if (!file) throw new Error('Unknown asset: ' + name);
  return file.url;
}

export function image(name, attributes = '') {
  const { url, width, height } = files.get(name) ?? {};
  if (!width) throw new Error('No dimensions for image: ' + name);
  return `<img src="${url}" width="${width}" height="${height}" ${attributes}>`;
}

export function link(name, href, { className = 'text-link', symbol = 'external', before = false } = {}) {
  const external = href.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : '';
  const download = href.startsWith('/downloads/') ? ' download' : '';
  const label = `<span>${e(name)}</span>`;
  return `<a class="${className}" href="${e(href)}"${external}${download}>${before ? icon(symbol) + label : label + icon(symbol)}</a>`;
}

export const tags = (list) => `<ul class="tags" aria-label="Technologies">${list.map((tag) => `<li>${e(tag)}</li>`).join('')}</ul>`;

export const times = (count, render) => Array.from({ length: count }, (_, index) => render(index)).join('');
