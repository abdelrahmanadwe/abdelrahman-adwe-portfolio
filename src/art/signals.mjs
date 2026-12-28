const round = (value) => Number(value.toFixed(2));

// The FIR filter's own coefficients, from tb/coeffs.txt in the FIR_Filter repository. The set is symmetric.
const half = [90, 168, -28, -854, -1273, 989, 6269, 11023].map((value) => value / 2 ** 15);
export const firTaps = [...half, ...half.toReversed()];

export const polyline = (points) => points.map(([x, y], index) => `${index ? 'L' : 'M'}${round(x)} ${round(y)}`).join('');

// Keyframes that carry an element along a route. Only transform and opacity change, so the browser
// can run the motion on the compositor instead of repainting a stroke on every frame.
export function travel(name, points, end = 100) {
  const lengths = points.slice(1).map(([x, y], index) => Math.hypot(x - points[index][0], y - points[index][1]));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let covered = 0;
  const stops = points.map(([x, y], index) => {
    if (index) covered += lengths[index - 1];
    return `${round(covered / total * end)}%{transform:translate(${round(x)}px,${round(y)}px)}`;
  });
  const [x, y] = points.at(-1);
  if (end < 100) stops.push(`100%{transform:translate(${round(x)}px,${round(y)}px)}`);
  return `@keyframes ${name}{${stops.join('')}}`;
}

// A burst of data bits that follows a route, each one a little behind the last.
export function burst(name, { duration, delay = 0, count = 3, size = 7, tone = '' }) {
  return Array.from({ length: count }, (_, index) => {
    const side = round(size * (1 - index * .18));
    return `<rect class="bit ${tone}" x="${round(-side / 2)}" y="${round(-side / 2)}" width="${side}" height="${side}" rx="1.2" opacity="${round(1 - index * .28)}" style="--route:${name};--t:${duration}s;--at:${round(delay + index * .09)}s"/>`;
  }).join('');
}

// One line of a digital waveform. Levels are 1 or 0 and every cell is one unit wide.
export function wave(levels, { x = 0, unit = 1, high = 0, low = 1 } = {}) {
  let path = `M${round(x)} ${levels[0] ? high : low}`;
  levels.forEach((level, index) => {
    if (index && level !== levels[index - 1]) path += `V${level ? high : low}`;
    path += `H${round(x + (index + 1) * unit)}`;
  });
  return path;
}

// A bus: each cell is [width, text]. A cell with no text is an idle line through the middle.
export function bus(cells, { x = 0, unit = 1, high = 0, low = 1, slant = .12 } = {}) {
  const middle = (high + low) / 2;
  let from = x;
  return cells.map(([width, text]) => {
    const to = from + width * unit;
    const shape = text === undefined
      ? `M${round(from)} ${middle}H${round(to)}`
      : `M${round(from)} ${middle}L${round(from + slant)} ${high}H${round(to - slant)}L${round(to)} ${middle}L${round(to - slant)} ${low}H${round(from + slant)}Z`;
    from = to;
    return shape;
  }).join('');
}

export function busLabels(cells) {
  let from = 0;
  return cells.flatMap(([width, text]) => {
    const start = from;
    from += width;
    return text ? [[start, width, text]] : [];
  });
}

// A UART frame: start bit, data with the least significant bit first, stop bit.
export function uartFrame(byte) {
  return [0, ...Array.from({ length: 8 }, (_, bit) => byte >> bit & 1), 1];
}
