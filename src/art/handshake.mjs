import { busLane, clockLane, levelLane } from './waves.mjs';

const total = 8;

// An AXI-Stream transfer happens when both sides are ready. This side already is.
export const handshake = () => `<div class="handshake" data-live aria-hidden="true">
  <div class="waves">
    ${clockLane('aclk', total, { total, tone: 'is-clock' })}
    ${levelLane('tready', Array(total).fill(1), { total, tone: 'is-fw' })}
    <div class="handshake-you">
      ${levelLane('tvalid', [0, 0, 0, 1, 1, 0, 0, 0], { total, tone: 'is-rtl' })}
      ${busLane('tdata', [[3], [2, 'your message'], [3]], { total, tone: 'is-rtl' })}
    </div>
  </div>
  <p>tready is already high.</p>
</div>`;

export const errorResponse = () => `<div class="panel handshake" data-live aria-hidden="true">
  <div class="waves">
    ${clockLane('PCLK', total, { total, tone: 'is-clock' })}
    ${levelLane('PSEL', [0, 0, 1, 1, 1, 1, 0, 0], { total })}
    ${levelLane('PENABLE', [0, 0, 0, 0, 1, 1, 0, 0], { total })}
    ${busLane('PADDR', [[2], [4, '<i data-path>/unknown</i>'], [2]], { total, tone: 'is-fw' })}
    ${levelLane('PREADY', [0, 0, 0, 0, 1, 1, 0, 0], { total })}
    ${levelLane('PSLVERR', [0, 0, 0, 0, 1, 1, 0, 0], { total, tone: 'is-rtl' })}
  </div>
</div>`;
