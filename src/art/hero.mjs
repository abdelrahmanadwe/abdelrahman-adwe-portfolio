import { asset, image } from '../html.mjs';
import { person } from '../content.mjs';
import { burst, polyline, travel } from './signals.mjs';

// The drawing is 920 by 720 units and the portrait covers x 196 to 724, so every trace meets its frame.
const frame = { left: 196, right: 724 };

// Ports of his UART on one side, the drivers he wrote for the ATmega32 on the other.
const nets = [
  ['rtl', 'PCLK', 96, 44, 44], ['rtl', 'PSEL', 158, 106, 6], ['rtl', 'PENABLE', 220, 168, 30],
  ['rtl', 'PWDATA', 360, 360, -10],
  ['rtl', 'irq', 500, 552, 40], ['rtl', 'tx_serial', 562, 614, 2], ['rtl', 'rx_serial', 624, 676, 20],
  ['fw', 'DIO', 96, 44, 868], ['fw', 'ADC', 158, 106, 904], ['fw', 'TIMER', 220, 168, 880],
  ['fw', 'USART', 360, 360, 912],
  ['fw', 'SPI', 500, 552, 880], ['fw', 'TWI', 562, 614, 904], ['fw', 'EXTI', 624, 676, 868]
];

function route([side, , y, end, x]) {
  const edge = side === 'rtl' ? frame.left : frame.right;
  const step = side === 'rtl' ? -1 : 1;
  const bend = Math.abs(end - y);
  return bend
    ? [[edge, y], [edge + step * 24, y], [edge + step * (24 + bend), end], [x, end]]
    : [[edge, y], [x, y]];
}

export function heroArt() {
  const routes = nets.map(route);
  const wires = nets.map((net, index) => {
    const [side, label, y] = net;
    const points = routes[index];
    const [x, end] = points.at(-1);
    const pad = side === 'rtl' ? frame.left - 12 : frame.right;
    const text = side === 'rtl' ? x + 14 : x - 14;
    return `<g class="is-${side}"><path class="net" d="${polyline(points)}"/><circle class="via" cx="${x}" cy="${end}" r="6"/><rect class="pad" x="${pad}" y="${y - 6}" width="12" height="12" rx="2"/><text x="${text}" y="${end - 11}"${side === 'fw' ? ' text-anchor="end"' : ''}>${label}</text></g>`;
  }).join('');
  const bits = nets.map(([side], index) => {
    const inward = side === 'rtl' ? routes[index].toReversed() : routes[index];
    return { keyframes: travel(`net-${index}`, inward, 62), bits: burst(`net-${index}`, { duration: 3.6 + index % 3 * .5, delay: -index * 1.37, tone: `is-${side}` }) };
  });

  return `<div class="hero-art" data-live>
    <svg class="nets" viewBox="0 0 920 720" fill="none" aria-hidden="true">
      <style>${bits.map(({ keyframes }) => keyframes).join('')}</style>
      ${wires}${bits.map((item) => item.bits).join('')}
    </svg>
    <figure class="portrait">
      <img class="portrait-die" src="${asset('die.svg')}" alt="" width="528" height="660">
      ${image('portrait.webp', `class="portrait-photo" alt="Portrait of ${person.name}" fetchpriority="high"`)}
    </figure>
  </div>`;
}
