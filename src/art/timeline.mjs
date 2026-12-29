import { bus, polyline } from './signals.mjs';

const [first, last] = [2022, 2027];
const span = (last - first) * 12;
const at = (year, month = 1) => (year - first) * 12 + month - 1;
const percent = (months) => (months / span * 100).toFixed(2) + '%';

// Each signal: name, tone, start, end, label, dates. The degree was already running when the capture starts.
const signals = [
  ['degree', 'rtl', -1, at(2026, 7), 'B.Eng., Electronics & Electrical Communication', 'Class of 2026'],
  ['firmware', 'fw', at(2022, 9), at(2023, 4), 'Embedded Systems Diploma', 'Sep 2022–Mar 2023'],
  ['digital_ic', 'rtl', at(2025, 6), at(2025, 10), 'Digital IC Design & Verification', 'Jun–Sep 2025'],
  ['ucie_phy', 'rtl', at(2025, 9), at(2026, 7), 'UCIe 3.0 PHY graduation project', '2025–2026'],
  ['award', 'fw', at(2026, 6), at(2026, 8), '3rd place, Egypt Semiconductor Challenge', '2026']
];

function trace([name, , start, end]) {
  if (name === 'award') return polyline([[0, 27], [start, 27], [start, 5], [end, 5], [end, 27], [span, 27]]);
  return bus([...(start > 0 ? [[start]] : []), [end - Math.max(start, -1), ''], [span - end]], { x: Math.min(start, 0), high: 5, low: 27, slant: .35 });
}

export function timeline() {
  const clock = Array.from({ length: last - first }, (_, year) => `H${year * 12}V5H${year * 12 + 6}V27`).join('').replace('H0', 'M0 27');
  return `<section class="panel timeline" aria-label="Timeline" data-timeline data-first="${first}" data-months="${span}">
    <div class="timeline-axis" aria-hidden="true"><span></span><div>${Array.from({ length: last - first }, (_, year) => `<b style="left:${percent(year * 12)}">${first + year}</b>`).join('')}</div></div>
    <div class="wave-row is-clock" aria-hidden="true"><span class="wave-name">clk_year</span><div class="wave-lane"><svg viewBox="0 0 ${span} 32" preserveAspectRatio="none"><path d="${clock}H${span}"/></svg></div></div>
    <ul>${signals.map((signal, index) => {
      const [name, tone, start, end, label, dates] = signal;
      const right = start > span * .45;
      return `<li class="wave-row is-${tone}" data-start="${start}" data-end="${end}" style="--i:${index}"><span class="wave-name">${name}</span><div class="wave-lane"><svg viewBox="0 0 ${span} 32" preserveAspectRatio="none" aria-hidden="true"><path d="${trace(signal)}"/></svg><p${index ? ` class="${right ? 'before' : 'after'}" style="${right ? `right:${percent(span - start)}` : `left:${percent(end)}`}"` : ' class="inside"'}><b>${label}</b> <span>${dates}</span></p></div></li>`;
    }).join('')}</ul>
    <div class="timeline-cursor" aria-hidden="true"><span></span></div>
  </section>`;
}
