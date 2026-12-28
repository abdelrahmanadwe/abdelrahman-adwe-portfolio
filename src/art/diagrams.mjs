import { readFileSync } from 'node:fs';

const block = (x, y, width, height, name, detail, tone = 'neutral') => `<rect class="box ${tone}" x="${x}" y="${y}" width="${width}" height="${height}" rx="6"/><text class="name" x="${x + width / 2}" y="${y + height / 2 - 3}" text-anchor="middle">${name}</text><text x="${x + width / 2}" y="${y + height / 2 + 18}" text-anchor="middle">${detail}</text>`;

// Points of a right-angled connection. The head sits on the last one.
function arrow(points, tone = 'dim') {
  const [[ax, ay], [bx, by]] = points.slice(-2);
  const [dx, dy] = [Math.sign(bx - ax), Math.sign(by - ay)];
  const [cx, cy] = [bx - dx * 10, by - dy * 10];
  return `<path class="line-${tone}" d="M${points.map((point) => point.join(' ')).join('L')}"/><path class="fill-${tone}" d="M${bx} ${by}L${cx - dy * 5} ${cy + dx * 5}L${cx + dy * 5} ${cy - dx * 5}Z"/>`;
}

const sheet = (width, height, body) => `<svg class="diagram" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" fill="none">${body}</svg>`;

const overviews = {
  'ucie-diagram': sheet(720, 330, [
    arrow([[156, 145], [202, 145], [202, 62], [244, 62]]), arrow([[156, 165], [244, 165]]), arrow([[156, 185], [202, 185], [202, 268], [244, 268]]),
    arrow([[472, 165], [532, 165]], 'fw'), arrow([[472, 268], [619, 268], [619, 207]], 'rtl'),
    block(14, 123, 142, 84, 'Adapter', 'Raw die-to-die'),
    block(244, 24, 228, 76, 'MainSM', 'RDI state + link training'),
    block(244, 127, 228, 76, 'Sideband', 'Training + register access', 'fw'),
    block(244, 230, 228, 76, 'Mainband', '512-bit flit path', 'rtl'),
    block(532, 123, 174, 84, 'Link partner', 'Mainband + Sideband')
  ].join('')),
  'avr-diagram': sheet(720, 330, [
    arrow([[360, 104], [360, 126]], 'fw'), arrow([[360, 206], [360, 228]], 'fw'),
    block(24, 24, 672, 80, 'Application layer', 'Calculator · traffic signal · ADC and timer examples'),
    block(24, 126, 672, 80, 'Hardware abstraction layer', 'LCD · keypad · seven-segment · LM35'),
    block(24, 228, 672, 80, 'Microcontroller abstraction layer', 'GPIO · ADC · timer · SPI · USART · TWI', 'fw')
  ].join('')),
  'spi-diagram': sheet(720, 290, [
    arrow([[292, 68], [428, 68]], 'rtl'), arrow([[158, 112], [158, 174]]), arrow([[562, 112], [562, 174]]),
    block(24, 24, 268, 88, 'SPI slave', 'Serial command + data', 'rtl'),
    block(428, 24, 268, 88, 'Single-port RAM', 'Addressable storage', 'rtl'),
    block(24, 174, 672, 92, 'Wrapper verification environment', 'Passive SPI + RAM monitors · assertions · coverage')
  ].join('')),
  'fifo-diagram': sheet(720, 180, [
    arrow([[220, 90], [260, 90]]), arrow([[460, 90], [500, 90]]),
    block(20, 40, 200, 100, 'Stimulus', 'Read / write / reset'),
    block(260, 40, 200, 100, 'FIFO RTL', 'Data + status flags', 'rtl'),
    block(500, 40, 200, 100, 'Checks', 'Scoreboard + coverage')
  ].join(''))
};

// Converted from the Draw.io files in static/downloads by scripts/drawio-to-svg.py.
const drawn = ['fir-architecture', 'mips-core', 'mips-soc'];

export const diagrams = new Map([
  ...Object.entries(overviews),
  ...drawn.map((id) => [id, readFileSync(new URL(`../diagrams/${id}.svg`, import.meta.url), 'utf8').trim()])
]);
