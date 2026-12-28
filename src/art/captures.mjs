import { readFileSync } from 'node:fs';
import { firTaps, polyline } from './signals.mjs';
import { lane } from './waves.mjs';

// Drawn at build time from the QuestaSim VCD files that visitors can download.
// Times are in the file's own 1 ps units; `unit` is [picoseconds, name].
const captures = {
  'ucie-sideband-wave': {
    file: 'ucie-sideband.vcd', from: 530, to: 760, unit: [1, 'ps'],
    signals: [['trn_vld_send', 'rtl'], ['adapter_vld_send', 'fw'], ['mapper_rdy'], ['ser_vld_send'], ['ser_rdy']]
  },
  'uart-wave': {
    file: 'uart-loopback.vcd', from: 0, to: 1210, unit: [1e6, 'µs'],
    signals: [['tx_serial', 'rtl'], ['rx_serial', 'fw'], ['irq_tx_done']]
  },
  'uart-apb-wave': {
    file: 'uart-loopback.vcd', from: 80, to: 400, unit: [1e3, 'ns'],
    signals: [['PSEL', 'rtl']]
  },
  'mips-wave': {
    file: 'mips-test11.vcd', from: 0, to: 7080, unit: [1e3, 'ns'],
    signals: [['PAD[3]'], ['uart_tx', 'rtl'], ['uart_rx', 'fw']]
  },
  'fir-wave': {
    file: 'fir-stream.vcd', from: 3450, to: 3910, unit: [1e3, 'ns'],
    signals: [['s_axis_tvalid', 'rtl'], ['s_axis_tready', 'rtl'], ['m_axis_tvalid', 'fw'], ['m_axis_tready', 'fw'], ['m_axis_tdata', 'fw']]
  }
};

function readVcd(file) {
  const names = new Map();
  const signals = new Map();
  let time = 0;
  for (const line of readFileSync(new URL('../../static/downloads/' + file, import.meta.url), 'utf8').split('\n')) {
    if (line.startsWith('$var ')) {
      const [, , width, key, name, range = ''] = line.trim().split(/\s+/);
      const full = width === '1' && range.startsWith('[') ? name + range : name;
      names.set(key, full);
      // A map keeps the last value at each time, which is the settled one after delta cycles.
      signals.set(full, { width: Number(width), changes: new Map() });
    } else if (line[0] === '#') {
      time = Number(line.slice(1));
    } else if (/^[01xzb]/.test(line)) {
      const [value, key] = line[0] === 'b' ? line.slice(1).trim().split(' ') : [line[0], line.slice(1).trim()];
      if (names.has(key)) signals.get(names.get(key)).changes.set(time, value);
    }
  }
  return signals;
}

const high = 5;
const low = 27;
const round = (value) => Number(value.toFixed(2));

const signed = (bits) => {
  const value = parseInt(bits, 2);
  return value >= 2 ** (bits.length - 1) && bits.length === 16 ? value - 2 ** 16 : value;
};

function trace({ width, changes }, { from, to, unit: [scale] }) {
  const inside = [];
  let before;
  for (const [time, value] of changes) {
    const at = time / scale;
    if (at <= from) before = value;
    else if (at <= to) inside.push([at, value]);
  }
  const steps = [[from, before], ...inside];
  if (steps.some(([, value]) => !/^[01]+$/.test(value))) throw new Error('Unknown value inside the capture window');
  const values = steps.map(([, value]) => width === 1 ? Number(value) : signed(value));
  const [least, most] = width === 1 ? [0, 1] : [Math.min(...values), Math.max(...values)];
  const y = (value) => round(low - (value - least) / (most - least || 1) * (low - high));
  return steps.map(([at], index) => `${index ? `H${round(at - from)}V${y(values[index])}` : `M0 ${y(values[0])}`}`).join('') + `H${round(to - from)}`;
}

function ticks(from, to) {
  const rough = (to - from) / 5;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].find((factor) => factor * power >= rough) * power;
  const first = Math.ceil(from / step) * step;
  return Array.from({ length: Math.floor((to - first) / step) + 1 }, (_, index) => first + index * step);
}

const place = (value, from, to) => ((value - from) / (to - from) * 100).toFixed(2) + '%';

function axis(from, to, name) {
  return `<div class="wave-row wave-axis"><span class="wave-name">${name}</span><div class="wave-lane">${ticks(from, to).map((tick) => `<span style="left:${place(tick, from, to)}">${tick.toLocaleString('en')}</span>`).join('')}</div></div>`;
}

function waveform(id) {
  const capture = captures[id];
  const signals = readVcd(capture.file);
  const total = capture.to - capture.from;
  return `<div class="card capture" role="img" aria-label="Captured signals ${capture.signals.map(([name]) => name).join(', ')}, from ${capture.from} to ${capture.to} ${capture.unit[1]}">
    <div class="waves">${capture.signals.map(([name, side]) => lane(name, trace(signals.get(name), capture), { total, tone: `${side ? `is-${side}` : ''}${signals.get(name).width > 1 ? ' is-analog' : ''}` })).join('')}${axis(capture.from, capture.to, 'time, ' + capture.unit[1])}</div>
  </div>`;
}

// The response of the quantized taps, from 0 to half the sample rate.
function firResponse() {
  const [top, floor] = [5, -85];
  const points = Array.from({ length: 501 }, (_, index) => {
    const w = 2 * Math.PI * index / 1000;
    const [re, im] = firTaps.reduce(([a, b], tap, k) => [a + tap * Math.cos(w * k), b - tap * Math.sin(w * k)], [0, 0]);
    return [index, Math.min(top - Math.max(20 * Math.log10(Math.max(Math.hypot(re, im), 1e-6)), -83), top - floor)];
  });
  const line = polyline(points);
  return `<div class="card capture" role="img" aria-label="Magnitude response of the 16-tap low-pass filter, with its cutoff at 0.18 and its first null near 0.3">
    <div class="plot">
      <div class="plot-area">
        ${[0, -20, -40, -60, -80].map((level) => `<span class="plot-y" style="top:${place(level, top, floor)}"><b>${level}</b></span>`).join('')}
        <svg viewBox="0 0 500 ${top - floor}" preserveAspectRatio="none"><path class="plot-fill" d="${line}V${top - floor}H0Z"/><path class="plot-line" d="${line}"/></svg>
        ${[0, .1, .2, .3, .4, .5].map((frequency) => `<span class="plot-x" style="left:${place(frequency, 0, .5)}">${frequency}</span>`).join('')}
        <span class="plot-mark" style="left:${place(.18, 0, .5)}"><b>cutoff 0.18</b></span>
      </div>
      <p><span>Magnitude, dB</span><span>Frequency, cycles per sample</span></p>
    </div>
  </div>`;
}

export const capture = (id) => id === 'fir-response' ? firResponse() : captures[id] ? waveform(id) : '';
