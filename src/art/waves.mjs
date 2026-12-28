import { bus, busLabels, wave } from './signals.mjs';

const high = 5;
const low = 27;

const percent = (value, total) => (value / total * 100).toFixed(3) + '%';

export function lane(name, path, { total, tone = '', labels = [] }) {
  return `<div class="wave-row ${tone}">
    <span class="wave-name">${name}</span>
    <div class="wave-lane"><svg viewBox="0 0 ${total} 32" preserveAspectRatio="none"><path d="${path}"/></svg>${labels.map(([from, width, text, extra = '']) => `<span class="wave-label ${extra}" style="left:${percent(from, total)};width:${percent(width, total)}">${text}</span>`).join('')}</div>
  </div>`;
}

export function clockLane(name, periods, options) {
  const levels = Array.from({ length: periods * 2 }, (_, index) => index % 2 ? 0 : 1);
  return lane(name, wave(levels, { unit: options.total / levels.length, high, low }), options);
}

export function levelLane(name, levels, options) {
  return lane(name, wave(levels, { unit: options.total / levels.length, high, low }), options);
}

export function busLane(name, cells, options) {
  return lane(name, bus(cells, { high, low, slant: options.slant ?? .12 }), { labels: busLabels(cells), ...options });
}
