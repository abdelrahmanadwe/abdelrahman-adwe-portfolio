import { uartFrame } from './signals.mjs';
import { busLane, clockLane, levelLane } from './waves.mjs';

const mark = (tone, text) => `<span class="${tone}">${text}</span>`;
const comment = (text) => mark('t-note', text);

// Values and register names come from docs/register_map.md in the UART repository.
const firmware = [
  comment('// main.c'),
  `UART-&gt;${mark('t-name', 'BAUD_DIV')} = ${mark('t-value', '27')};      ${comment('// 115200 baud')}`,
  `UART-&gt;${mark('t-name', 'CFG')}      = ${mark('t-value', '0x318')};   ${comment('// 8N1, TX + RX')}`,
  `${mark('t-key', 'while')} (!(UART-&gt;${mark('t-name', 'STATUS')} &amp; ${mark('t-value', '0x10')}));`,
  `UART-&gt;${mark('t-name', 'DATA')}     = ${mark('t-value', '0xA5')};`
];

const hardware = [
  comment('// uart_reg_file.sv'),
  `${mark('t-key', 'always_ff')} @(${mark('t-key', 'posedge')} PCLK ${mark('t-key', 'or negedge')} PRESETn)`,
  `  ${mark('t-key', 'if')} (!PRESETn)`,
  `    cfg_reg &lt;= ${mark('t-value', "12'h018")};`,
  `  ${mark('t-key', 'else if')} (reg_write &amp;&amp; PADDR == ${mark('t-name', 'ADDR_CFG')})`,
  `    cfg_reg &lt;= ${mark('t-name', 'PWDATA')}[${mark('t-value', '11:0')}];`
];

// Four transfers, three clocks each: an idle cycle, setup, access.
const transfers = [['10', '1B', true], ['00', '318', true], ['04', '10', false], ['0C', 'A5', true]];
const total = 12;
const each = (levels) => transfers.flatMap((transfer) => typeof levels === 'function' ? levels(transfer) : levels);
const cells = (pick) => transfers.flatMap((transfer) => {
  const text = pick(transfer);
  return text ? [[1], [2, text]] : [[3]];
});

const registers = [
  ['00', 'CFG', '0x018', '0x318', 2], ['04', 'STATUS', '', '0x10', 3], ['08', 'IER', '', '0x00', 0],
  ['0C', 'DATA', '0x00', '0xA5', 4], ['10', 'BAUD_DIV', '163', '27', 1]
];

const frame = uartFrame(0xA5);
const line = [1, ...frame, 1];
const bitNames = ['idle', 'start', ...Array.from({ length: 8 }, (_, bit) => 'D' + bit), 'stop', 'idle'];

export function registerStory() {
  return `<div class="panel both-sides" data-live aria-hidden="true">
    <div class="code is-fw"><p class="code-title">Firmware</p><pre>${firmware.map((text, step) => `<span class="code-line"${step ? ` data-step="${step}"` : ''}>${text}</span>`).join('')}</pre></div>
    <div class="apb">
      <p class="code-title">APB bus</p>
      <div class="waves"><span class="apb-window"></span>
        ${clockLane('PCLK', total, { total, tone: 'is-clock' })}
        ${levelLane('PSEL', each([0, 1, 1]), { total })}
        ${levelLane('PENABLE', each([0, 0, 1]), { total })}
        ${levelLane('PWRITE', each(([, , write]) => [0, +write, +write]), { total })}
        ${busLane('PADDR', cells(([address]) => address), { total })}
        ${busLane('PWDATA', cells(([, data, write]) => write && data), { total })}
        ${busLane('PRDATA', cells(([, data, write]) => !write && data), { total })}
      </div>
    </div>
    <div class="code is-rtl"><p class="code-title">RTL</p><pre>${hardware.map((text, index) => `<span class="code-line"${index > 3 ? ' data-step="2"' : ''}>${text}</span>`).join('')}</pre></div>
    <ul class="registers">${registers.map(([offset, name, before, after, step]) => `<li${step ? ` data-step="${step}"` : ''}><small>0x${offset}</small><b>${name}</b><span class="register-value">${before ? `<i class="was">${before}</i>` : ''}<i class="now">${after}</i></span></li>`).join('')}</ul>
    <div class="serial-out">
      <p><b>tx_serial</b><span>0xA5, least significant bit first</span></p>
      <div class="serial-bits">${line.map((bit, index) => `<i class="${bit ? 'hi' : 'lo'}${index && line[index - 1] !== bit ? ' edge' : ''}"><small>${bitNames[index]}</small></i>`).join('')}<span class="serial-cover"></span></div>
    </div>
  </div>`;
}
