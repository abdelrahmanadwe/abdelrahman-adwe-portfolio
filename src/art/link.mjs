import { e, image, times } from '../html.mjs';
import { icon } from '../icons.mjs';

const states = ['RESET', 'SBINIT', 'MBINIT', 'MBTRAIN', 'LINKINIT', 'ACTIVE'];

// What the two sides say once the link is up, as [visitor, Abdelrahman].
// Every line is 12 plain ASCII characters, so it fills one flit and fits the displays.
// The styles run the loop for three turns, so a fourth needs new percentages there.
const talk = [
  ['Got an idea?', "Let's see it"],
  ['RTL or code?', 'I write both'],
  ['Ready to go?', 'tready <= 1;']
];
const sides = ['fw', 'rtl'];
const lanes = 3;

const turns = (side, render) => talk.map((lines, turn) => render(lines[sides.indexOf(side)], turn)).join('');

// The real bytes of a line, striped over the lanes as UCIe does it: byte 0 on lane 0, byte 1 on lane 1.
// The first byte leaves first, so its column is at the front of the flit in either direction.
function flit(text, turn, side) {
  const bytes = Array.from(text, (char) => `<b>${char.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')}</b>`);
  const columns = Array.from({ length: bytes.length / lanes }, (_, column) => bytes.slice(column * lanes, (column + 1) * lanes).join(''));
  if (side === 'fw') columns.reverse();
  return `<span class="link-flit" style="--turn:${turn}">${columns.join('')}</span>`;
}

const bus = (side) => `<div class="link-bus is-${side}">${times(lanes, (lane) => `<i style="--n:${lane + sides.indexOf(side) * lanes}"></i>`)}${turns(side, (text, turn) => flit(text, turn, side))}<span class="burst"></span></div>`;

// Each side shows both lines: what it sent and what it heard.
const display = (owner) => `<div class="link-say is-${owner}">${sides.map((side) => `<div class="is-${side}">${turns(side, (text, turn) => `<span style="--turn:${turn}">${e(text)}</span>`)}</div>`).join('')}</div>`;

// A die-to-die link that trains like the one in his graduation project, then carries a conversation both ways.
export const linkUp = () => `<div class="link-up" data-link data-live aria-hidden="true">
    <div class="node is-fw"><span class="tile">${icon('terminal', 26)}</span><b>You</b></div>
    <div class="lanes">${sides.map(bus).join('')}</div>
    <div class="node is-rtl"><span class="tile">${image('portrait.webp', 'alt=""')}</span><b>Abdelrahman</b></div>
    ${display('you')}
    ${display('him')}
    <ol>${states.map((state, index) => `<li style="--i:${index}">${state}</li>`).join('')}</ol>
  </div>`;
