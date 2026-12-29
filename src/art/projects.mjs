import { times } from '../html.mjs';
import { firTaps, polyline, uartFrame, wave } from './signals.mjs';

// Every drawing is 640 by 400 units. Names, values and timing come from the project repositories.
const round = (value) => Number(value.toFixed(1));

const label = (x, y, value, tone = '', anchor = 'middle') => `<text x="${x}" y="${y}"${tone && ` class="${tone}"`}${anchor === 'start' ? '' : ` text-anchor="${anchor}"`}>${value}</text>`;

const box = (x, y, width, height, tone = '') => `<rect class="box ${tone}" x="${x}" y="${y}" width="${width}" height="${height}" rx="4"/>`;

const loop = (name, seconds, delay = 0) => `style="--k:${name};--t:${seconds}s${delay ? `;--at:${round(delay)}s` : ''}"`;

// Shows an element between two points of a loop, given in percent.
const shown = (name, from, to, rest = 0) => `@keyframes ${name}{0%,${from}%{opacity:0}${from + .5}%,${to}%{opacity:1}${Math.min(to + .5, 100)}%,100%{opacity:${rest}}}`;

function ucie() {
  const states = ['RESET', 'SBINIT', 'MBINIT', 'MBTRAIN', 'LINKINIT', 'ACTIVE'];
  const starts = [0, 6, 18, 30, 44, 52, 96];
  const lane = (from) => Array.from({ length: 8 }, (_, index) => from + index * 8);
  const lanes = [...lane(68), ...lane(140)];
  const flits = (rows, tone, name) => times(3, (index) => `<path class="loop flit ${tone}" d="${rows.map((y) => `M222 ${y}h14`).join('')}" ${loop(name, 1.8, index * -.6)}/>`);
  const message = (y, tone, name, delay) => `<rect class="loop message ${tone}" x="222" y="${y - 4}" width="26" height="8" rx="2" ${loop(name, 1.6, delay)}/>`;
  const die = (side) => {
    const x = (value, width = 0) => side ? 640 - value - width : value;
    return `<path class="box die" d="${side ? 'M404 34H604L620 50V306H404Z' : 'M36 34H236V306H20V50Z'}"/>
      ${box(x(34, 86), 54, 86, 118, 'neutral')}${label(x(77), 118, 'MainSM')}
      ${box(x(34, 86), 186, 86, 104, 'neutral')}${label(x(77), 243, 'Registers')}
      ${box(x(132, 90), 54, 90, 150, 'rtl')}${label(x(177), 134, 'Mainband', 'on-rtl')}
      ${box(x(132, 90), 218, 90, 72, 'fw')}${label(x(177), 259, 'Sideband', 'on-fw')}
      ${label(side ? 620 : 20, 24, 'Die ' + side, 'on-ink', side ? 'end' : 'start')}`;
  };
  return `<style>
      ${states.map((_, index) => `@keyframes ltsm-${index}{0%,${starts[index]}%{opacity:0}${starts[index] + 1}%,${starts[index + 1]}%{opacity:1}${starts[index + 1] + 1}%,96%{opacity:${index === 5 ? 1 : .32}}97%,100%{opacity:0}}`).join('')}
      @keyframes link-sideband{0%,6%{opacity:0}7%,96%{opacity:1}97%,100%{opacity:0}}
      @keyframes link-train{0%,30%{opacity:0}33%{opacity:1}35%{opacity:.2}38%{opacity:1}40%{opacity:.2}43%,96%{opacity:1}97%,100%{opacity:0}}
      @keyframes link-active{0%,52%{opacity:0}53%,96%{opacity:1}97%,100%{opacity:0}}
      @keyframes to-right{to{transform:translateX(182px)}}@keyframes to-left{from{transform:translateX(182px)}to{transform:none}}
    </style>
    ${die(0)}${die(1)}
    <path class="line-dim" d="${lanes.map((y) => `M222 ${y}H418`).join('')}M222 244H418M222 266H418"/>
    <path class="line-rtl loop" d="${lanes.slice(0, 8).map((y) => `M222 ${y}H418`).join('')}" ${loop('link-train', 12)}/>
    <path class="line-fw loop" d="${lanes.slice(8).map((y) => `M222 ${y}H418`).join('')}" ${loop('link-train', 12)}/>
    <g class="loop" ${loop('link-active', 12)}>${flits(lanes.slice(0, 8), 'is-rtl', 'to-right')}${flits(lanes.slice(8), 'is-fw', 'to-left')}</g>
    <g class="loop" ${loop('link-sideband', 12)}>${message(244, 'is-fw', 'to-right', 0)}${message(266, 'is-fw', 'to-left', -.8)}</g>
    <path class="bumps" d="${[...lanes, 244, 266].map((y) => `M232 ${y}h8M400 ${y}h8`).join('')}"/>
    ${label(320, 50, 'x16')}${label(320, 292, 'sideband')}
    ${states.map((state, index) => {
      const x = 20 + index * 101.2;
      return `<g><rect class="box neutral" x="${round(x)}" y="332" width="94" height="38" rx="4"/><rect class="state ${index === 5 ? 'is-fw' : 'is-rtl'} loop" x="${round(x)}" y="332" width="94" height="38" rx="4" ${loop('ltsm-' + index, 12)}/>${label(round(x + 47), 356, state, 'on-ink')}</g>`;
    }).join('')}`;
}

function mips() {
  const stages = ['IF', 'ID', 'EX', 'MEM', 'WB'];
  const program = [
    ['addi $t0,$0,42', 0, stages], ['addi $t1,$0,58', 1, stages], ['add $t2,$t0,$t1', 2, stages],
    ['addi $t3,$0,100', 3, stages], ['bne $t2,$t3,ERROR', 4, ['IF', 'stall', 'ID', 'EX', 'MEM', 'WB']]
  ];
  const left = (cycle) => 164 + cycle * 46;
  const top = (row) => 88 + row * 56;
  const cell = (row, cycle, name) => name === 'stall'
    ? `<rect class="box stall" x="${left(cycle)}" y="${top(row)}" width="38" height="40" rx="4"/>${label(left(cycle) + 19, top(row) + 25, 'ID', 'on-dim')}`
    : `<rect class="stage-${stages.indexOf(name)}" x="${left(cycle)}" y="${top(row)}" width="38" height="40" rx="4"/>${label(left(cycle) + 19, top(row) + 25, name, 'stage-' + stages.indexOf(name))}`;
  // Results reach the next instruction from MEM and WB in the same cycle.
  const forward = (cycle, row) => {
    const x = left(cycle);
    return `<path class="line-ink" d="M${x + 38} ${top(row - 2) + 20}h4V${top(row) + 14}h-1"/><path class="line-ink" d="M${x + 19} ${top(row - 1) + 40}V${top(row) - 3}"/><path class="fill-ink" d="m${x + 38} ${top(row) + 14} 6-4v8zM${x + 19} ${top(row)}l-4-6h8z"/>`;
  };
  const steps = times(11, (index) => `${round(4 + index * 6)}%{transform:translateX(${index * 46}px)}`);
  return `<style>@keyframes cycle{0%{opacity:0;transform:none}3%{opacity:1;transform:none}${steps}66%,96%{opacity:0;transform:translateX(460px)}97%,100%{opacity:0;transform:none}}</style>
    ${label(12, 40, 'clk', '', 'start')}
    <path class="line-dim" d="${wave(Array.from({ length: 20 }, (_, index) => index % 2 ? 0 : 1), { x: 160, unit: 23, high: 24, low: 44 })}"/>
    ${times(10, (cycle) => label(left(cycle) + 19, 70, cycle + 1))}
    ${program.map(([text, start, path], row) => label(12, top(row) + 25, text, 'on-ink', 'start') + path.map((name, index) => cell(row, start + index, name)).join('')).join('')}
    ${label(left(5) + 19, top(4) + 58, 'stall')}
    ${forward(4, 2)}${forward(6, 4)}
    <g class="loop stepped cover" ${loop('cycle', 11)}><rect class="cover-fill" x="161" y="52" width="520" height="340"/><path class="line-fw" d="M161 16V384"/></g>`;
}

function uart() {
  const cell = 48;
  const lane = (name, byte, y, tone, from) => {
    const levels = uartFrame(byte);
    const names = ['start', ...levels.slice(1, 9), 'stop'];
    const ticks = levels.map((bit, index) => `M${88 + index * cell} ${bit ? y : y + 54}h0`).join('');
    return `${label(20, y - 24, name, 'on-ink', 'start')}${label(620, y - 24, '0x' + byte.toString(16).toUpperCase(), tone === 'rtl' ? 'on-rtl' : 'on-fw', 'end')}
      <path class="line-dim" d="${times(11, (index) => `M${64 + index * cell} ${y - 6}v66`)}" stroke-dasharray="2 5"/>
      <path class="line-${tone} thick" d="M20 ${y}${wave([1, ...levels, 1], { x: 16, unit: cell, high: y, low: y + 54 }).replace(/^M[\d.]+ [\d.]+/, '')}H620"/><path class="samples ${tone}" d="${ticks}"/>
      ${names.map((text, index) => label(88 + index * cell, y + 82, text)).join('')}
      <g class="loop cover" ${loop('serial-' + tone, 10)}><rect class="cover-fill" x="64" y="${y - 10}" width="580" height="98"/><path class="line-${tone} thick" d="M64 ${y}H640"/></g>`;
  };
  const sweep = (name, from, to) => `@keyframes ${name}{0%{opacity:0}1%,${from}%{opacity:1;transform:none}${to}%{opacity:1;transform:translateX(480px)}${to + .5}%,100%{opacity:0;transform:translateX(480px)}}`;
  return `<style>${sweep('serial-rtl', 4, 40)}${sweep('serial-fw', 46, 82)}</style>
    ${lane('tx_serial', 0xA5, 74, 'rtl')}<path class="line-dim" d="M20 200H620"/>${lane('rx_serial', 0x5A, 262, 'fw')}`;
}

function fir() {
  // The project's own test: a 0.65 V tone at 5 kHz with 0.30 V of 35 kHz noise, sampled at 100 kHz.
  const input = (n) => .65 * Math.sin(2 * Math.PI * n / 20) + .3 * Math.sin(2 * Math.PI * 7 * n / 20);
  const output = (n) => firTaps.reduce((sum, tap, k) => sum + tap * input(n - k), 0);
  const plot = (signal, from, to, step) => polyline(Array.from({ length: Math.round((to - from) / step) + 1 }, (_, index) => {
    const x = from + index * step;
    return [round(x), round(200 - 92 * signal(x))];
  }));
  const dots = (signal, from, to) => times((to - from) / 8, (index) => `M${from + index * 8} ${round(200 - 92 * signal(from + index * 8))}h0`);
  const noisy = (x) => input(-x / 8);
  const clean = (x) => output((200 - x) / 8);
  const tap = (index) => 240 + index * 10.67;
  return `<style>@keyframes flow{to{transform:translateX(160px)}}</style>
    <path class="line-dim" d="M0 200H640" stroke-dasharray="3 6"/>
    <g class="loop" ${loop('flow', 4)}><path class="line-dim noisy" d="${plot(noisy, -160, 232, 2)}"/><path class="samples muted" d="${dots(noisy, -160, 232)}"/></g>
    <g class="loop" ${loop('flow', 4)}><path class="line-fw thick" d="${plot(clean, 248, 640, 8)}"/><path class="samples fw" d="${dots(clean, 248, 640)}"/></g>
    ${box(212, 44, 216, 312, 'solid rtl')}
    <path class="line-rtl faint" d="M232 262H408"/>
    <path class="line-rtl thick" d="${firTaps.map((value, index) => `M${round(tap(index))} 262V${round(262 - value * 440)}`).join('')}"/>
    <path class="samples rtl big" d="${firTaps.map((value, index) => `M${round(tap(index))} ${round(262 - value * 440)}h0`).join('')}"/>
    ${label(320, 76, '16 taps, Q15', 'on-rtl')}${label(320, 336, 'AXI4-Stream')}
    ${label(20, 372, '5 kHz + 35 kHz', '', 'start')}${label(620, 372, '5 kHz', 'on-fw', 'end')}`;
}

function avr() {
  const pin = (index) => 40 + index * 23;
  const top = { 0: 'PA0', 7: 'PA7', 16: 'PC2', 18: 'PC0' };
  const keys = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '?', '0', '=', '+'];
  const spot = (index) => [446 + index % 4 * 45, 28 + Math.floor(index / 4) * 45];
  // The calculator: keypad on PORTD, LCD data on PORTA, LCD control on PORTC.
  const presses = [['7', 8], ['*', 19], ['6', 30], ['=', 41]];
  const lcd = (column, row, text) => [...text].map((character, index) => `<text x="${50 + (column + index) * 21}" y="${row ? 114 : 77}" class="lcd-text" text-anchor="middle">${character}</text>`).join('');
  const rows = [0, 1, 2, 3, 4, 5, 6].map((index) => `M${pin(13 + index)} 340v${8 + (6 - index) * 6}H${526 + (6 - index) * 14}V209`).join('');
  return `<style>${presses.map(([, at], index) => shown('key-' + index, at, at + 5)).join('')}${presses.slice(0, 3).map(([, at], index) => `@keyframes type-${index}{0%,${at + 1}%{opacity:0}${at + 1.5}%,94%{opacity:1}94.5%,100%{opacity:0}}`).join('')}@keyframes type-3{0%,43%{opacity:0}43.5%,94%{opacity:1}94.5%,100%{opacity:0}}</style>
    <rect class="box neutral" x="20" y="28" width="376" height="112" rx="6"/><rect class="lcd" x="34" y="44" width="348" height="80" rx="3"/>
    <path class="lcd-cells" d="${times(32, (index) => `M${41 + index % 16 * 21} ${index < 16 ? 51 : 88}h18v31h-18z`)}"/>
    <g>${['7', '*', '6'].map((text, index) => `<g class="loop" ${loop('type-' + index, 9)}>${lcd(index, 0, text)}</g>`).join('')}<g class="loop" ${loop('type-3', 9)}>${lcd(0, 1, '42')}</g></g>
    <path class="line-fw faint" d="${times(8, (index) => `M${pin(index)} 236V140`)}"/>
    <path class="line-rtl faint" d="M${pin(16)} 236V212H330V140M${pin(17)} 236V200H350V140M${pin(18)} 236V222H436V188H370V140"/>
    <path class="line-fw faint" d="${rows}M${pin(19)} 236V224H512V209"/><rect class="box neutral" x="438" y="20" width="189" height="189" rx="6"/>
    ${keys.map((key, index) => {
      const [x, y] = spot(index);
      const press = presses.findIndex(([name]) => name === key);
      return `<rect class="box" x="${x}" y="${y}" width="38" height="38" rx="5"/>${press < 0 ? '' : `<rect class="state is-fw loop rest-off" x="${x}" y="${y}" width="38" height="38" rx="5" ${loop('key-' + press, 9)}/>`}${label(x + 19, y + 25, key, 'on-ink key')}`;
    }).join('')}
    <path class="pins" d="${times(20, (index) => `M${pin(index)} 236v14M${pin(index)} 326v14`)}"/>
    <path class="box solid fw" d="M30 250H488V326H30V300A12 12 0 0 0 30 276Z"/>
    ${label(259, 296, 'ATmega32', 'on-fw chip-name')}
    ${Object.entries(top).map(([index, name]) => label(pin(+index), 266, name, 'pin-name')).join('')}
    ${label(pin(13), 319, 'PD0', 'pin-name')}${label(pin(19), 319, 'PD6', 'pin-name')}<circle class="fill-fw" cx="44" cy="312" r="3"/>`;
}

function ofdm() {
  const sinc = (x) => x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
  const carrier = polyline(Array.from({ length: 97 }, (_, index) => {
    const x = -3 + index / 16;
    return [round(x * 44), round(-sinc(x) * 178)];
  }));
  const cloud = [[-13, -9], [11, -13], [-6, 12], [14, 8], [2, -4], [-15, 4], [7, 15], [-3, -15]];
  const axis = (index) => 412 + index * 58;
  const row = (index) => 98 + index * 58;
  const symbols = times(16, (index) => {
    const column = index % 4;
    const line = Math.floor(index / 4);
    const turn = index * 67 % 360;
    return `<g transform="translate(${axis(column)} ${row(line)}) rotate(${turn})"><g class="loop cloud" ${loop('equalize', 9)}><path class="samples ${(column + line) % 2 ? 'fw' : 'rtl'}" d="${cloud.map(([x, y]) => `M${x} ${y}h0`).join('')}"/></g></g>`;
  });
  return `<style>@keyframes equalize{0%,18%{opacity:1;transform:scale(1.25)}40%,88%{opacity:.18;transform:scale(.5)}100%{opacity:1;transform:scale(1.25)}}@keyframes settle{0%,26%{opacity:0}42%,86%{opacity:1}96%,100%{opacity:0}}@keyframes modulate{0%,100%{transform:scaleY(1)}35%{transform:scaleY(.42)}70%{transform:scaleY(.8)}}</style>
    <path class="line-dim" d="M20 270H352"/>
    ${times(5, (index) => `<g transform="translate(${98 + index * 44} 270)"><path class="carrier stage-${index} loop" d="${carrier}" ${loop('modulate', 6, index * -1.3)}/></g>`)}
    <path class="line-dim" d="${times(5, (index) => `M${98 + index * 44} 270v10`)}"/>
    ${label(186, 346, 'subcarriers', 'on-ink')}
    <rect class="box neutral" x="378" y="64" width="242" height="242" rx="4"/>
    <path class="line-dim" d="M499 64V306M378 185H620"/>
    <path class="targets" d="${times(16, (index) => `M${axis(index % 4) - 5} ${row(Math.floor(index / 4))}h10m-5-5v10`)}"/>
    ${symbols}<path class="samples big ink loop rest-off" d="${times(16, (index) => `M${axis(index % 4)} ${row(Math.floor(index / 4))}h0`)}" ${loop('settle', 9)}/>${label(499, 346, '16-QAM', 'on-ink')}`;
}

function spi() {
  const left = 112;
  const cell = 36;
  const byte = [0, 1, 0, 1, 1, 0, 1, 0];
  const mosi = [0, 0, 0, 1, ...byte, 0, 0];
  const lane = (name, y, levels, tone, unit = cell) => `${label(20, y + 19, name, 'on-ink', 'start')}<path class="line-${tone} thick" d="${wave(levels, { x: left, unit, high: y, low: y + 26 })}"/>`;
  const clock = Array.from({ length: 28 }, (_, index) => index % 2);
  const x = (index) => left + index * cell;
  const [column, line] = [42 % 32, Math.floor(42 / 32)];
  const size = 15.75;
  const cellX = left + column * size;
  const cellY = 252 + line * size;
  return `<style>@keyframes shift{0%{opacity:0}1%,4%{opacity:1;transform:none}56%{opacity:1;transform:translateX(504px)}56.5%,100%{opacity:0;transform:translateX(504px)}}@keyframes store{0%,57%{opacity:0}59%,95%{opacity:1}97%,100%{opacity:0}}</style>
    ${lane('clk', 26, clock, 'dim', cell / 2)}${lane('SS_n', 72, [1, ...Array(11).fill(0), 1, 1], 'fw')}${lane('MOSI', 118, mosi, 'rtl')}
    <path class="line-dim" d="M${x(1)} 158v8H${x(2) - 4}v-8M${x(2)} 158v8H${x(4) - 4}v-8M${x(4)} 158v8H${x(12) - 4}v-8"/>
    ${label(x(1) + 16, 188, '0')}${label(x(3) - 2, 188, '01')}${label(x(8) - 2, 188, '0x5A', 'on-rtl')}
    <g class="loop cover" ${loop('shift', 9)}><rect class="cover-fill" x="${left}" y="60" width="560" height="136"/><path class="line-ink" d="M${left} 18V196"/></g>
    ${label(20, 294, 'RAM', 'on-ink', 'start')}${label(20, 318, '256 x 8', '', 'start')}
    <path class="cells" d="${times(33, (index) => `M${round(left + index * size)} 252v126`)}${times(9, (index) => `M${left} ${round(252 + index * size)}h504`)}"/>
    <g class="loop" ${loop('store', 9)}><path class="select" d="M${round(cellX)} 252h${size}v126h-${size}zM${left} ${round(cellY)}h504v${size}h-504z"/><rect class="fill-fw" x="${round(cellX)}" y="${round(cellY)}" width="${size}" height="${size}"/></g>
    ${label(616, 234, 'MEM[0x2A]', 'on-fw', 'end')}`;
}

function fifo() {
  const [cx, cy] = [196, 200];
  const point = (radius, degrees) => {
    const angle = degrees * Math.PI / 180;
    return `${round(cx + radius * Math.sin(angle))} ${round(cy - radius * Math.cos(angle))}`;
  };
  const slot = (index) => {
    const [a, b] = [index * 45 + 2, index * 45 + 43];
    return `M${point(164, a)}A164 164 0 0 1 ${point(164, b)}L${point(104, b)}A104 104 0 0 0 ${point(104, a)}Z`;
  };
  const middle = (index, radius) => point(radius, index * 45 + 22.5).split(' ').map(Number);
  const operations = ['OR', 'XOR', 'ADD', 'MULT', 'SHIFT', 'ROTATE'];
  return `<style>@keyframes pointer{from{transform:none}to{transform:rotate(360deg)}}@keyframes word{0%,62%{opacity:1}62.5%,100%{opacity:0}}@keyframes opcode{0%,16%{opacity:1}16.6%,100%{opacity:0}}</style>
    ${times(8, (index) => `<path class="slot" d="${slot(index)}"/><path class="slot-word loop${index < 5 ? '' : ' rest-off'}" d="${slot(index)}" ${loop('word', 8, index - 8)}/>`)}
    ${times(8, (index) => { const [x, y] = middle(index, 134); return label(x, y + 5, index, 'on-ink'); })}
    <g class="loop stepped-8 dial" transform="rotate(225 ${cx} ${cy})" ${loop('pointer', 8)}><path class="fill-rtl" d="M${point(98, 22.5)}L${point(76, 14)}L${point(76, 31)}Z"/><path class="line-rtl thick" d="M${point(76, 22.5)}L${point(34, 22.5)}"/></g>
    <g class="loop stepped-8 dial" ${loop('pointer', 8, -3)}><path class="fill-fw" d="M${point(98, 22.5)}L${point(76, 14)}L${point(76, 31)}Z"/><path class="line-fw thick" d="M${point(76, 22.5)}L${point(34, 22.5)}"/></g>
    <circle class="box neutral" cx="${cx}" cy="${cy}" r="31"/>${label(cx, cy + 5, 'FIFO', 'on-ink')}
    <path class="line-dim" d="M394 134H430M394 266H430M566 200H606"/>
    <path class="box solid rtl" d="M430 84V174L456 200L430 226V316L566 256V144Z"/>
    ${label(384, 139, 'A', 'on-ink', 'end')}${label(384, 271, 'B', 'on-ink', 'end')}${label(612, 205, 'out', 'on-ink')}
    <path class="line-dim" d="M498 58V112"/>${label(498, 46, 'opcode')}
    ${operations.map((name, index) => `<text class="on-rtl loop${index === 2 ? '' : ' rest-off'}" x="514" y="206" text-anchor="middle" ${loop('opcode', 12, index * 2 - 12)}>${name}</text>`).join('')}
    ${label(498, 350, 'ALSU')}`;
}

// Each drawing opens partway into its loop, so there is something to see straight away.
const drawings = {
  'ucie-phy': [ucie, 3.4], 'mips32-soc': [mips, 4.2], 'apb-uart': [uart, 2.6], 'fir-filter': [fir, 0],
  'avr-embedded': [avr, 2.4], 'ofdm-link': [ofdm, 0], 'spi-ram': [spi, 3], 'fifo-alsu': [fifo, 0]
};

export function projectArt(id) {
  const [draw, start] = drawings[id];
  return `<svg class="art" viewBox="0 0 640 400" fill="none" aria-hidden="true"${start ? ` style="--at:-${start}s"` : ''}>${draw()}</svg>`;
}
