const sequence = (count, render) => Array.from({ length: count }, (_, index) => render(index)).join('');

const dice = (label) => `<div class="die"><div class="die-core">${sequence(4, () => '<i></i>')}<span>PHY</span></div><b>${label}</b></div>`;

const frame = (label, bits, value) => `<div class="serial-row"><b>${label}</b><div class="serial-wave">${bits.map((bit, index) => {
  const edge = index > 0 && bit !== bits[index - 1];
  return `<i class="${bit ? 'high' : 'low'}${edge ? ' edge' : ''}"></i>`;
}).join('')}</div><b>${value}</b></div>`;

const bus = (labels) => `<div class="art-bus">${labels.map((name) => `<span>${name}<i></i></span>`).join('')}</div>`;

export const stories = {
  'ucie-phy': {
    premise: 'Bring two dies up as one link',
    challenge: 'A die-to-die link has to train, exchange control traffic, and move data reliably. Our team took the digital PHY through RTL, dual-die simulation, and a physical FPGA self-loopback.',
    evidence: [[0, 3], [5], [2], [4], [1, 6]],
    art: `<div class="die-link">${dice('DIE A')}<div class="die-tracks">${sequence(9, () => '<i></i>')}</div>${dice('DIE B')}</div>`,
    annotation: 'Die-to-die interconnect',
    callout: '512-bit flits'
  },
  'mips32-soc': {
    premise: 'Turn a pipelined core into a system',
    challenge: 'A five-stage CPU needs more than correct instruction execution to run firmware. The core also has to handle data hazards, redirect on exceptions, and move traffic between memory and peripherals.',
    evidence: [[1], [0], [], [2]],
    art: `<div class="pipeline">${['IF', 'ID', 'EX', 'MEM', 'WB'].map((stage) => `<span><i></i><b>${stage}</b></span>`).join('')}</div>`,
    annotation: 'Instruction pipeline',
    callout: '11 / 11 tests passed'
  },
  'apb-uart': {
    premise: 'Verify the serial path from registers to pins',
    challenge: 'UART behavior depends on both the programmed configuration and the timing at its pins. The project tests the APB interface, transmit and receive frames, and interrupt behavior together.',
    evidence: [[1], [2], [], [0]],
    art: `<div class="serial-frames">${frame('TX', [1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1], '0xA5')}${frame('RX', [1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1], '0x5A')}</div>`,
    annotation: 'Illustrative 8N1 frames',
    callout: '0 UVM loopback errors'
  },
  'fir-filter': {
    premise: 'Keep the samples correct under backpressure',
    challenge: 'A streaming filter must deliver the intended frequency response with finite precision and keep the sample sequence intact when the receiver stalls.',
    evidence: [[1], [], [2], [0, 3]],
    art: `<div class="filter-art"><div class="filter-spectrum">${sequence(39, (index) => {
      const low = Math.exp(-((index - 7) ** 2) / 17);
      const high = Math.exp(-((index - 29) ** 2) / 25);
      const amplitude = 6 + 83 * low + 53 * high + 5 * Math.sin(index * 1.7) ** 2;
      return `<i style="--amplitude:${amplitude.toFixed(1)}%"></i>`;
    })}</div><span>PASSBAND</span><span>REJECTED BAND</span></div>`,
    annotation: 'Low-pass filtering concept',
    callout: '7 / 7 RTL tests passed'
  },
  'avr-embedded': {
    premise: 'Build reusable firmware from the registers up',
    challenge: 'The same peripheral code should support multiple applications. I separated register-level drivers from external device interfaces and application logic.',
    evidence: [[0], [], [], []],
    art: `<div class="avr-art"><div class="avr-pins">${sequence(20, () => '<i></i>')}</div><div class="avr-chip"><b>ATmega32</b><span>AVR</span></div><div class="avr-pins">${sequence(20, () => '<i></i>')}</div></div>`,
    annotation: 'Microcontroller drivers',
    callout: 'MCAL / HAL'
  },
  'ofdm-link': {
    premise: 'Follow the signal from baseband to the link budget',
    challenge: 'Modulation, channel conditions, receiver choices and distance all affect a wireless link. I built a common simulation chain to see how those choices change error rate and coverage.',
    evidence: [[0], [2], [1, 3]],
    art: `<div class="constellations">${[2, 4].map((order) => `<div class="constellation"><div>${sequence(order ** 2, (index) => `<i style="--point-x:${(index % order + 1) * 100 / (order + 1)}%;--point-y:${(Math.floor(index / order) + 1) * 100 / (order + 1)}%"></i>`)}</div><b>${order === 2 ? 'QPSK' : '16-QAM'}</b></div>`).join('')}</div>`,
    annotation: 'Idealized constellations',
    callout: 'Baseband I / Q'
  },
  'spi-ram': {
    premise: 'Reuse the block monitors at system level',
    challenge: 'Once the SPI slave and memory are connected, a host transaction crosses both blocks. The integration testbench needs to observe that path without adding drivers that contend with the RTL.',
    evidence: [[], [0], []],
    art: `<div class="spi-art"><b>HOST</b>${bus(['SCLK', 'MOSI', 'MISO', 'SS'])}<b>SPI<br>SLAVE</b><i class="ram-wire"></i><b>RAM</b></div>`,
    annotation: 'Host-to-memory path',
    callout: 'SPI / RAM'
  },
  'fifo-alsu': {
    premise: 'Make boundary cases part of the test plan',
    challenge: 'Full and empty transitions, concurrent requests and edge-case operands are easy to miss in nominal tests. These exercises put those conditions into the verification plan.',
    evidence: [[0], [], []],
    art: `<div class="fifo-art"><div class="fifo-slots">${sequence(7, () => '<i></i>')}</div><span>READ</span><span>WRITE</span></div>`,
    annotation: 'FIFO queue concept',
    callout: 'Read / Write'
  }
};

export function projectPoster(project) {
  const { art, annotation, callout } = stories[project.id];
  return `<div class="project-poster poster-${project.id}" aria-hidden="true">
    <div class="poster-stage">${art}</div>
    <div class="poster-caption"><span>${annotation}</span><span>${callout}</span></div>
  </div>`;
}
