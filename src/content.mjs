const gh = 'https://github.com/abdelrahmanadwe';
const projectLink = (repo, path = '') => gh + '/' + repo + path;
const media = (file, label, note) => ({ file, label, note });

// The address in canonical links, the sitemap and the share image. Set SITE_URL in Vercel to change it.
export const site = (process.env.SITE_URL?.trim() || 'https://abdelrahman-adwe-portfolio.vercel.app').replace(/\/+$/, '');

export const person = {
  name: 'Abdelrahman Adwe Ali',
  email: 'abdelrahmanadwe@gmail.com',
  phone: '+20 109 398 0406',
  location: 'Cairo, Egypt',
  socials: [
    ['GitHub', gh],
    ['LinkedIn', 'https://www.linkedin.com/in/abdelrahman-adwe'],
    ['WhatsApp', 'https://wa.me/201093980406'],
    ['Facebook', 'https://www.facebook.com/AbdelrahmanAdwe']
  ],
  cv: '/downloads/Abdelrahman-Adwe-Ali-CV.pdf'
};

export const stats = [
  ['degree', '2nd in class', 'Excellent with Honors, Al-Azhar'],
  ['award', '3rd place', 'Egypt Semiconductor Challenge'],
  ['cases', '8 case studies', 'RTL, verification, firmware, DSP'],
  ['passed', '11 / 11 tests', 'MIPS32 assembly regression']
];

// The tools on the home page. Each side hangs off the same bus.
export const tools = {
  rtl: [['flipflop', 'SystemVerilog'], ['gate', 'Verilog'], ['tree', 'UVM'], ['implies', 'SVA'], ['bus', 'AMBA buses'], ['viewer', 'QuestaSim'], ['fabric', 'Vivado'], ['feather', 'Tcl']],
  fw: [['c', 'Embedded C'], ['cplusplus', 'C++'], ['dip', 'AVR'], ['arm', 'Arm Cortex'], ['code', 'Vitis'], ['proteus', 'Proteus'], ['python', 'Python'], ['linux', 'Linux']]
};

export const filters = [
  ['all', 'All projects'], ['rtl', 'RTL & SoC'], ['dv', 'Verification'],
  ['embedded', 'Embedded'], ['dsp', 'DSP & Telecom']
];

export const projects = [
  {
    id: 'ucie-phy', title: 'UCIe 3.0 Digital PHY', kind: 'Graduation project · 3rd place, Egypt Semiconductor Challenge',
    domains: ['rtl', 'dv', 'embedded'],
    intro: 'A chiplet link from Sideband RTL and two-die UVM verification to live FPGA self-loopback.',
    detail: 'Our graduation team implemented the digital PHY for a UCIe 3.0 standard-package link. My work covered the Sideband subsystem, pieces of the dual-die UVM environment, and the software and data path used to bring up the digital PHY on FPGA.',
    premise: 'Bring two dies up as one link',
    challenge: 'A die-to-die link has to train, exchange control traffic, and move data reliably. Our team took the digital PHY through RTL, dual-die simulation, and a physical FPGA self-loopback.',
    tags: ['SystemVerilog', 'UVM', 'Zynq UltraScale+', 'Vitis'],
    facts: [['512-bit', 'Mainband flit'], ['29', 'System scenarios in team regression'], ['Ultra96-V2', 'FPGA platform']],
    contributions: [
      ['Sideband RTL', 'Implemented link-management, training-message and register-access logic. Used configurable priority or round-robin arbitration and ready/valid backpressure across message sources.'],
      ['Dual-die UVM', 'Built RDI configuration and Mainband agents, virtual sequences, and an end-to-end scoreboard. Developed the register model, adapter and predictor and added functional coverage for link-training transitions.'],
      ['FPGA bring-up', 'Helped package the digital PHY into an Ultra96-V2 self-loopback design, bridge Mainband and Sideband traffic to AXI, and write bare-metal Vitis C for PHY state control and DMA-driven flit transfers.'],
      ['Sideband simulation', 'A fresh QuestaSim run of the class-based Link Controller wrapper matched 201 TX and 604 RX transactions with zero scoreboard mismatches. The trace shows the training and adapter inputs and serializer handshake.'],
      ['Hardware and system validation', 'The team demonstrated link bring-up to ACTIVE and data integrity on the FPGA. The graduation deck records 29 system-level simulation scenarios and zero failing checks. The hardware prototype exercised the digital PHY in self-loopback.']
    ],
    evidence: [[0, 3], [5], [2], [4], [1, 6]],
    gallery: [
      media('ucie-diagram', 'Digital PHY architecture', 'Simplified data and control paths drawn from the team architecture.'),
      media('ucie-board.webp', 'Ultra96-V2 on the bench', 'Photo from the graduation presentation’s hardware validation section.'),
      media('ucie-vivado.webp', 'Vivado block design', 'Zynq processor, AXI interconnect, GPIO, DMA and the PHY wrapper as shown in the graduation presentation.'),
      media('ucie-sideband.webp', 'Sideband register access', 'Architecture from the project’s Sideband design documentation.'),
      media('ucie-sideband-wave', 'Link Controller handshake', 'Sideband training, adapter, mapper and serializer signals captured from the QuestaSim wrapper test.'),
      media('ucie-phy.webp', 'Logical PHY partitioning', 'Mainband, Sideband and MainSM blocks from the graduation presentation.'),
      media('ucie-hw-log.webp', 'Hardware bring-up log', 'Terminal capture from the team’s FPGA demonstration.')
    ],
    links: [['Source on GitHub', projectLink('UCIe-3.0-PHY-layer')], ['FPGA documentation', 'https://github.com/AbdallahMoSalah/UCIe-3.0-PHY-layer/tree/main/FPGA'], ['Editable architecture', '/downloads/ucie-phy.drawio'], ['Simulation waveform', '/downloads/ucie-sideband.vcd'], ['Questa wave layout', '/downloads/ucie-sideband-wave.do']]
  },
  {
    id: 'mips32-soc', title: 'MIPS32 Pipelined SoC', kind: 'Processor architecture',
    domains: ['rtl', 'embedded'],
    intro: 'A five-stage MIPS core with dynamic branch prediction, CP0 and a memory-mapped AHB-Lite/APB subsystem.',
    detail: 'I designed a MIPS32 processor and integrated it into a small SoC. Assembly programs drive the memory map, exercise the exception path and access the same classes of peripherals used in bare-metal firmware.',
    premise: 'Turn a pipelined core into a system',
    challenge: 'A five-stage CPU needs more than correct instruction execution to run firmware. The core also has to handle data hazards, redirect on exceptions, and move traffic between memory and peripherals.',
    tags: ['Verilog', 'AHB-Lite', 'APB', 'MIPS assembly'],
    facts: [['5 stages', 'IF → ID → EX → MEM → WB'], ['1,024', 'Branch target buffer entries'], ['32 KB', 'Four-bank data memory']],
    contributions: [
      ['CPU pipeline', 'Implemented forwarding and stall logic for RAW and load-use hazards, a two-bit dynamic branch predictor, and CP0 exception and interrupt handling with vectored redirection.'],
      ['Bus and peripherals', 'Integrated AHB-Lite address decode and slave muxing, byte-write BRAM, CMSDK GPIO and timer, and my own APB UART. The bridge adapts the timer and UART APB timing and resolves overlapping write-data and read-setup phases.'],
      ['Software and verification', 'Built an 11-program assembly regression spanning instruction execution, memory accesses, branch prediction, exceptions and peripheral interactions. Retained a single-cycle implementation as a reference.'],
      ['Fresh simulation', 'All 11 assembly tests passed in a fresh QuestaSim run. Test 11 exercised the core, BRAM, GPIO, timer and UART loopback and produced the expected $s0 signature of 0xFFFFD08E.']
    ],
    evidence: [[1], [0], [], [2]],
    gallery: [
      media('mips-soc', 'SoC interconnect', 'Draw.io block diagram of the Harvard instruction path, AHB-Lite system bus, APB peripherals and interrupt return.'),
      media('mips-core', 'Pipelined core', 'Draw.io overview of the five stages, hazard control, branch prediction and CP0 exception handling.'),
      media('mips-wave', 'Full SoC simulation', 'GPIO and settled UART pin values from QuestaSim Test 11. RX follows TX through the testbench loopback. The raw VCD records a zero-duration transition on both pins at 4,450 ns.')
    ],
    links: [['Source on GitHub', projectLink('MIPS32_SoC')], ['SoC Draw.io', '/downloads/mips-soc.drawio'], ['Pipeline Draw.io', '/downloads/mips-core.drawio'], ['Simulation waveform', '/downloads/mips-test11.vcd'], ['Questa wave layout', '/downloads/mips-wave.do']]
  },
  {
    id: 'apb-uart', title: 'Configurable APB UART', kind: 'IP design & UVM',
    domains: ['rtl', 'dv', 'embedded'],
    intro: 'A register-programmable UART with independent TX/RX, IRQs and a UVM environment that checks both directions.',
    detail: 'I built a configurable UART peripheral around an AMBA APB v2.0 register interface, then verified it through the bus, serial lines and interrupt outputs.',
    premise: 'Verify the serial path from registers to pins',
    challenge: 'UART behavior depends on both the programmed configuration and the timing at its pins. The project tests the APB interface, transmit and receive frames, and interrupt behavior together.',
    tags: ['SystemVerilog', 'APB', 'UVM 1.1d', 'SVA'],
    facts: [['5–8 bits', 'Programmable data width'], ['115,200', 'Documented baud setting'], ['0', 'UVM errors in loopback rerun']],
    contributions: [
      ['Register-mapped UART', 'Implemented configurable baud, five to eight data bits, parity, one or two stop bits, independent TX/RX enables and optional RTS/CTS flow control.'],
      ['Status and IRQs', 'Designed a consolidated STM32-style STATUS register, maskable interrupt sources and combined IRQ. Added overrun detection and guarded transmit writes.'],
      ['UVM and SVA', 'Built APB and serial agents and an interrupt-aware scoreboard. Exercised loopback, configuration boundaries, back-to-back frames, error injection and invalid APB accesses.'],
      ['Fresh simulation', 'The QuestaSim UVM loopback rerun matched TX 0xA5 and RX 0x5A with zero UVM warnings, errors or fatals. The trace shows separate TX and RX phases of the test.']
    ],
    evidence: [[1], [2], [], [0]],
    gallery: [
      media('uart-wave', 'UVM loopback signals', 'Settled serial and TX-complete IRQ values from QuestaSim. The raw VCD records a zero-duration TX transition at 469.81 μs.'),
      media('uart-architecture.webp', 'UART architecture', 'Draw.io schematic from the UART repository.'),
      media('uart-apb-wave', 'APB selection detail', 'Zoomed view of the 40 ns PSEL pulses recorded in the same run.'),
    ],
    links: [['Source on GitHub', projectLink('UART')], ['Register map', projectLink('UART', '/blob/main/docs/register_map.md')], ['Draw.io source', projectLink('UART', '/blob/main/docs/UART.drawio')], ['Simulation waveform', '/downloads/uart-loopback.vcd'], ['Questa wave layout', '/downloads/uart-wave.do']]
  },
  {
    id: 'fir-filter', title: 'Streaming FIR Filter IP', kind: 'DSP in hardware',
    domains: ['rtl', 'dv', 'dsp'],
    intro: 'Fixed-point DSP in SystemVerilog, from Python-designed coefficients to a pipelined AXI4-Stream datapath.',
    detail: 'I designed a parameterized fixed-point FIR core with runtime configuration and wrote a Python golden model to compare the RTL output sample by sample.',
    premise: 'Keep the samples correct under backpressure',
    challenge: 'A streaming filter must deliver the intended frequency response with finite precision and keep the sample sequence intact when the receiver stalls.',
    tags: ['SystemVerilog', 'Python', 'AXI4-Stream', 'AXI4-Lite'],
    facts: [['1 sample', 'Per cycle when unstalled'], ['7 / 7', 'RTL tests passed in QuestaSim'], ['39.22 dB', 'Reconstructed signal SNR in Python']],
    contributions: [
      ['Streaming datapath', 'Implemented the delay line, parallel multipliers, registered adder tree, rounding, signed saturation and a two-entry skid buffer to handle downstream backpressure.'],
      ['Runtime control', 'Exposed coefficients, active tap count, scaling, bypass, soft reset and sticky overflow via AXI4-Lite. The default build uses 16 taps and 16-bit samples and coefficients.'],
      ['Fresh RTL run', 'All seven QuestaSim tests passed, including 128 streamed samples with zero golden model mismatches, randomized backpressure, bypass, reset and saturation.'],
      ['Python signal chain', 'Modeled 16-bit ADC quantization, fixed-point filtering, DAC conversion and sinc reconstruction. The modeled example recovers a 5 kHz tone from a mixture containing 35 kHz interference.']
    ],
    evidence: [[1], [], [2], [0, 3]],
    gallery: [
      media('fir-response', 'Fixed-point FIR response', 'Frequency response of the default quantized coefficient set generated by the project’s Python model.'),
      media('fir-architecture', 'FIR filter architecture', 'Draw.io block diagram of the AXI4-Lite register file, pipelined FIR datapath, bypass and AXI4-Stream backpressure.'),
      media('fir-wave', 'AXI4-Stream handshakes', 'Sample data and valid/ready signals from the QuestaSim RTL run.'),
      media('fir-chain.webp', 'ADC → FIR → DAC reconstruction', 'Plot regenerated by the project’s Python DSP-chain script.')
    ],
    links: [['Source on GitHub', projectLink('FIR_Filter')], ['FIR Draw.io', '/downloads/fir-architecture.drawio'], ['Design guide', projectLink('FIR_Filter', '/blob/main/docs/FIR_Filter_Design_Guide.md')], ['Design guide in Arabic', projectLink('FIR_Filter', '/blob/main/docs/FIR_Filter_Design_Guide_ar.md')], ['Simulation waveform', '/downloads/fir-stream.vcd'], ['Questa wave layout', '/downloads/fir-wave.do']]
  },
  {
    id: 'avr-embedded', side: 'fw', title: 'ATmega32 Drivers & Applications', kind: 'Bare-metal firmware',
    domains: ['embedded'],
    intro: 'An AVR driver library and small applications in C, from timer and ADC experiments to a keypad/LCD calculator.',
    detail: 'Before moving into digital design, I built AVR firmware by working directly with peripheral registers and layering reusable drivers under applications.',
    premise: 'Build reusable firmware from the registers up',
    challenge: 'The same peripheral code should support multiple applications. I separated register-level drivers from external device interfaces and application logic.',
    tags: ['Embedded C', 'AVR', 'MCAL / HAL', 'Proteus'],
    facts: [['ATmega32', 'AVR development target'], ['MCAL + HAL', 'Layered driver structure']],
    contributions: [
      ['Microcontroller drivers', 'Organized DIO, ADC, timers, external interrupts, SPI, USART and TWI drivers in MCAL, with shared register, type and bit-manipulation helpers.'],
      ['Hardware abstraction', 'Built HAL components for a character LCD, keypad, seven-segment display, LEDs, switches and an LM35 temperature sensor.'],
      ['Applications', 'Built examples around keypad/LCD input, a calculator, ADC readings, interrupt-driven LEDs, timers and a traffic-light controller. Several local projects include Proteus designs.'],
      ['Arm experience', 'The UCIe project also gave me a concrete Arm target through the Zynq Cortex-A53 bare-metal application. My wider embedded studies included Cortex-M and STM32CubeIDE.']
    ],
    evidence: [[0], [], [], []],
    gallery: [media('avr-diagram', 'Firmware layering', 'Application examples and the MCAL/HAL organization of the ATmega32 drivers.')],
    links: [['Driver source on GitHub', projectLink('ATMega32-Drivers')], ['C projects', projectLink('C_Projects')]]
  },
  {
    id: 'ofdm-link', title: 'End-to-End OFDM Link', kind: 'Wireless systems modeling',
    domains: ['dsp'],
    intro: 'A Python study of OFDM from QAM and channel estimation through BER, RF propagation and link budget.',
    detail: 'This software simulation connects baseband processing and system-level wireless performance in one documented model.',
    premise: 'Follow the signal from baseband to the link budget',
    challenge: 'Modulation, channel conditions, receiver choices and distance all affect a wireless link. I built a common simulation chain to see how those choices change error rate and coverage.',
    tags: ['Python', 'NumPy', 'OFDM', 'RF link budget'],
    facts: [['BPSK → QAM', 'Modulation comparisons'], ['ZF / MMSE', 'Equalization methods']],
    contributions: [
      ['Baseband chain', 'Modeled subcarrier allocation, IFFT/FFT framing, cyclic prefix and BPSK, QPSK and QAM mappings.'],
      ['Channel and receiver', 'Compared AWGN with multipath Rayleigh fading, used pilot-based LS channel estimation and examined ZF and MMSE equalizers.'],
      ['Propagation and metrics', 'Compared FSPL and COST-231 Hata, modeled antenna and RF link budget effects, and plotted BER versus SNR and distance. The local Python suite passed all 38 tests on rerun.']
    ],
    evidence: [[0], [2], [1, 3]],
    gallery: [
      media('ofdm-constellations.webp', 'Modulation constellations', 'Constellation comparison generated by the OFDM simulation.'),
      media('ofdm-awgn_ber_comparison.webp', 'BER in AWGN', 'Simulated and theoretical curves across modulation orders.'),
      media('ofdm-multipath_estimation_comparison.webp', 'Multipath estimation and equalization', 'Comparison of receiver strategies in the multipath model.'),
      media('ofdm-link_budget_analysis.webp', 'RF link budget', 'Distance and received power in the software propagation study.')
    ],
    links: []
  },
  {
    id: 'spi-ram', title: 'SPI Slave + Single-Port RAM', kind: 'Hierarchical verification',
    domains: ['rtl', 'dv'],
    intro: 'A Verilog SPI slave and RAM verified with reusable block-level UVM environments.',
    detail: 'I built block-level SPI and RAM environments, then reused their passive monitors in a wrapper testbench to check complete host-to-memory transactions.',
    premise: 'Reuse the block monitors at system level',
    challenge: 'Once the SPI slave and memory are connected, a host transaction crosses both blocks. The integration testbench needs to observe that path without adding drivers that contend with the RTL.',
    tags: ['Verilog', 'SPI', 'UVM', 'SVA'],
    contributions: [
      ['RTL', 'Built an SPI slave with a single-port RAM and verified the blocks individually and together.'],
      ['Environment reuse', 'Moved both environments into the wrapper testbench in passive mode, preserving their monitors and checks without introducing competing drivers.'],
      ['Verification', 'Used constrained-random stimulus, concurrent assertions and functional coverage to exercise protocol and data-transfer behavior.']
    ],
    evidence: [[], [0], []],
    gallery: [media('spi-diagram', 'SPI integration testbench', 'Block environments reused as passive components in the top-level UVM wrapper.')],
    links: [['Source on GitHub', projectLink('SPI-slave-with-single-port-RAM')]]
  },
  {
    id: 'fifo-alsu', title: 'Synchronous FIFO & ALSU', kind: 'RTL verification exercises',
    domains: ['rtl', 'dv'],
    intro: 'Parameterized RTL blocks exercised with scoreboards, assertions and functional coverage.',
    detail: 'Design and verification exercises from my digital IC training, including a synchronous FIFO and an arithmetic, logic and shift unit.',
    premise: 'Make boundary cases part of the test plan',
    challenge: 'Full and empty transitions, concurrent requests and edge-case operands are easy to miss in nominal tests. These exercises put those conditions into the verification plan.',
    tags: ['SystemVerilog', 'UVM', 'Vivado', 'SVA'],
    contributions: [
      ['Synchronous FIFO', 'Checked full and empty behavior, reset, simultaneous reads and writes, and status flags with a scoreboard, assertions and functional coverage.'],
      ['ALSU', 'Exercised arithmetic, logic, shift and corner cases using SystemVerilog and UVM verification.'],
      ['Related practice', 'Explored an asynchronous FIFO with independent read and write pointer handling and synchronizers, along with additional aligner and CRC32 RTL exercises.']
    ],
    evidence: [[0], [], []],
    gallery: [media('fifo-diagram', 'FIFO verification flow', 'Stimulus, DUT monitoring, scoreboard and functional coverage.')],
    links: [['Synchronous FIFO on GitHub', projectLink('Sync-FIFO')], ['Training repository', projectLink('Verification-Diploma-En.Kareem-Waseem')]]
  }
];

export const profiles = [
  {
    id: 'rtl', side: 'rtl', name: 'Digital Design & DV', icon: 'chip',
    summary: 'Electronics and Communication Engineering graduate focused on RTL design and design verification. Designed a pipelined MIPS32 SoC and a configurable APB UART. Contributed Sideband RTL, dual-die UVM and FPGA bring-up to a team UCIe 3.0 digital PHY project.',
    skills: [
      ['SystemVerilog', 'flipflop', 'Implemented Sideband control and register-access logic for the digital PHY.', 'ucie-phy'],
      ['Verilog', 'gate', 'Built a five-stage processor with hazard handling, branch prediction and CP0.', 'mips32-soc'],
      ['UVM', 'tree', 'Built agents, virtual sequences and an end-to-end scoreboard for a dual-die testbench.', 'ucie-phy'],
      ['SVA', 'implies', 'Used assertions alongside UVM to check the APB UART.', 'apb-uart'],
      ['RAL', 'registers', 'Developed a UVM register model, adapter and predictor for the digital PHY.', 'ucie-phy'],
      ['Constrained random', 'random', 'Exercised SPI transactions and RAM transfers with constrained-random stimulus.', 'spi-ram'],
      ['Functional & code coverage', 'bins', 'Added functional coverage for link-training transitions. Studied code coverage in digital IC training.', 'ucie-phy'],
      ['AHB-Lite / APB', 'bus', 'Integrated an AHB-Lite interconnect with an APB bridge for timer and UART peripherals.', 'mips32-soc'],
      ['AXI4 / AXI4-Stream', 'handshake', 'Used AXI4-Stream for FIR samples and AXI4-Lite for runtime configuration.', 'fir-filter'],
      ['QuestaSim / Questa Lint', 'viewer', 'Ran UVM and RTL regressions in QuestaSim and covered linting in digital IC training.', 'apb-uart'],
      ['Vivado', 'fabric', 'Helped integrate the digital PHY into a Zynq FPGA block design.', 'ucie-phy'],
      ['Vitis', 'code', 'Contributed bare-metal C for link-state control and DMA transfers on Zynq.', 'ucie-phy'],
      ['CDC / RDC', 'crossing', 'Studied clock- and reset-domain crossings in digital IC training. Explored synchronizers in an asynchronous FIFO.', 'fifo-alsu'],
      ['STA & synthesis fundamentals', 'timer', 'Studied synthesis, netlists and static timing analysis in digital IC training.']
    ],
    bullets: ['Designed a five-stage MIPS32 SoC with forwarding, hazard control, branch prediction, CP0, AHB-Lite and an APB bridge.', 'Built a configurable APB UART and verified serial TX/RX, register behavior and interrupts using UVM and assertions.', 'Implemented UCIe Sideband logic and contributed to dual-die UVM verification and FPGA self-loopback.'],
    projects: ['ucie-phy', 'mips32-soc', 'apb-uart']
  },
  {
    id: 'embedded', side: 'fw', name: 'Embedded & Firmware', icon: 'terminal',
    summary: 'Embedded C background with register-level AVR development, Cortex-M study and Arm-based FPGA bring-up. Built layered ATmega32 drivers and applications and contributed bare-metal Cortex-A53 control software for a Zynq-based UCIe digital PHY prototype.',
    skills: [
      ['Embedded C', 'c', 'Wrote register-level drivers and layered MCAL and HAL modules in C.', 'avr-embedded'],
      ['C++', 'cplusplus', 'Part of my programming background alongside embedded C.'],
      ['AVR / ATmega32', 'dip', 'Built a reusable AVR driver library and applications for the ATmega32.', 'avr-embedded'],
      ['Arm Cortex-M / Cortex-A53', 'arm', 'Studied Cortex-M and worked on bare-metal Cortex-A53 software for Zynq.', 'ucie-phy'],
      ['GPIO / ADC / PWM', 'pwm', 'Worked with digital I/O, ADC measurements and timer-driven output in AVR firmware.', 'avr-embedded'],
      ['SPI / UART / I²C', 'serial', 'Implemented AVR drivers for SPI, USART and TWI, the AVR interface for I²C.', 'avr-embedded'],
      ['Interrupts & timers', 'timer', 'Built AVR timer applications and used external interrupts to drive LED behavior.', 'avr-embedded'],
      ['Memory-mapped I/O', 'memory', 'Exercised the custom SoC memory map with assembly programs that accessed GPIO, timer and UART.', 'mips32-soc'],
      ['DMA', 'dma', 'Used AXI DMA from bare-metal C to exercise flit transfers on the FPGA prototype.', 'ucie-phy'],
      ['Proteus', 'proteus', 'Used Proteus designs to exercise several ATmega32 applications.', 'avr-embedded'],
      ['Vitis', 'code', 'Worked on the Vitis application for Zynq-based PHY control and self-loopback.', 'ucie-phy'],
      ['STM32CubeIDE', 'st', 'Used STM32CubeIDE while studying STM32 and Cortex-M development.']
    ],
    bullets: ['Developed modular MCAL and HAL drivers for the ATmega32, then used them in keypad, display, ADC and timer applications.', 'Used bare-metal C and AXI DMA in a Zynq-based UCIe digital PHY prototype to control link state and exercise flit transfers.', 'Connected firmware concepts to a custom SoC through GPIO, timer, UART, memory maps and CPU interrupts.'],
    projects: ['avr-embedded', 'ucie-phy', 'mips32-soc']
  },
  {
    id: 'dsp', side: 'rtl', name: 'DSP & Telecom', icon: 'wave',
    summary: 'Signals, systems and wireless communications background with hands-on Python DSP modeling and SystemVerilog implementation. Built a configurable fixed-point FIR IP and an end-to-end OFDM simulation covering modulation, channels, equalization, BER and RF link budget.',
    skills: [
      ['Signals & systems', 'activity', 'Modeled sampling, quantization, filtering and reconstruction in an ADC–FIR–DAC chain.', 'fir-filter'],
      ['FIR design', 'taps', 'Built a configurable pipelined FIR with runtime coefficients and a Python golden model.', 'fir-filter'],
      ['Fixed-point arithmetic', 'binary', 'Implemented signed rounding and saturation and checked results sample by sample.', 'fir-filter'],
      ['FFT / IFFT', 'butterfly', 'Used IFFT and FFT framing with a cyclic prefix in an end-to-end OFDM link.', 'ofdm-link'],
      ['Python / NumPy', 'python', 'Modeled an OFDM link in Python and used NumPy for baseband processing.', 'ofdm-link'],
      ['OFDM / QAM', 'constellation', 'Modeled subcarrier allocation and compared BPSK, QPSK and QAM mappings.', 'ofdm-link'],
      ['AWGN & Rayleigh', 'noise', 'Compared additive noise with multipath Rayleigh fading in simulation.', 'ofdm-link'],
      ['ZF / MMSE', 'sliders', 'Compared zero-forcing and MMSE equalization in the OFDM receiver.', 'ofdm-link'],
      ['BER analysis', 'curve', 'Plotted bit error rates against SNR and distance and compared simulated and theoretical curves.', 'ofdm-link'],
      ['FSPL / COST-231 Hata', 'tower', 'Compared free-space and COST-231 Hata path loss in the RF link budget.', 'ofdm-link'],
      ['Antennas & propagation', 'antenna', 'Modeled how antenna and propagation effects change received power with distance.', 'ofdm-link']
    ],
    bullets: ['Designed a pipelined FIR with AXI4-Stream data, AXI4-Lite configuration and a Python golden model for RTL verification.', 'Modeled an ADC–FIR–DAC chain and demonstrated 5 kHz tone recovery with a reconstructed SNR of 39.22 dB in Python.', 'Built an OFDM simulation spanning QAM, pilot-based channel estimation, equalization, BER and RF link budget analysis.'],
    projects: ['fir-filter', 'ofdm-link']
  },
  {
    id: 'systems', side: 'fw', name: 'Linux & Networking', icon: 'network',
    summary: 'Linux and networking foundations that support my engineering workflow. Studied Red Hat System Administration I and CCNA 200-301 material, and use Linux, Git and shell tools to work with hardware simulations and development projects.',
    skills: [
      ['Linux CLI', 'linux', 'Used Linux command-line tools for simulation and development workflows.'],
      ['Files & permissions', 'lock', 'Studied file ownership, permissions and directory management in Red Hat System Administration I.'],
      ['Users & groups', 'users', 'Studied local user and group administration in Red Hat System Administration I.'],
      ['Packages & services', 'package', 'Covered package and service management in Linux administration training.'],
      ['Bash', 'bash', 'Used shell commands and scripts around hardware compilation and batch simulation.'],
      ['Git', 'git', 'Used Git to track changes across RTL, firmware and verification projects.'],
      ['Make', 'hammer', 'Used Make for compilation and simulation workflows.'],
      ['Tcl', 'feather', 'Used Tcl in hardware tool and batch simulation workflows.'],
      ['TCP/IP', 'stack', 'Studied network fundamentals and TCP/IP through CCNA 200-301 material.'],
      ['IPv4 subnetting', 'network', 'Studied IPv4 addressing and subnetting through CCNA 200-301 material.'],
      ['Routing & switching basics', 'router', 'Studied switching and routing concepts through CCNA 200-301 material.']
    ],
    bullets: ['Studied Linux administration fundamentals through Mahara-Tech’s Red Hat System Administration I course.', 'Studied networking fundamentals, addressing, and switching and routing concepts through CCNA 200-301 material.', 'Use Bash, Tcl, Make and Git in hardware verification workflows, including compilation and batch simulation.'],
    projects: []
  }
];

export const education = {
  school: 'Al-Azhar University', degree: 'B.Eng., Electronics & Electrical Communication',
  honors: '2nd in class · Excellent with Honors', year: '2026'
};

export const languages = [['Arabic', 'Native'], ['English', 'Professional working proficiency']];

export const learning = [
  { title: 'Digital IC Design & Verification', icon: 'chip', side: 'rtl', meta: 'Kareem Waseem · Jun–Sep 2025', body: 'RTL and FSM design, synthesis and netlists, CDC/RDC, STA and low-power fundamentals. UVM phasing, factory, TLM, virtual sequences, RAL, assertions and coverage. Questa and Vivado labs.', links: [['Training repository', projectLink('Verification-Diploma-En.Kareem-Waseem')]] },
  { title: 'Embedded Systems Diploma', icon: 'dip', side: 'fw', meta: 'Sep 2022–Mar 2023', body: 'Advanced C, data structures and algorithms, ATmega peripheral drivers and RTOS concepts. Additional background in AUTOSAR layers, CAN and LIN.', links: [['AVR driver library', projectLink('ATMega32-Drivers')]] },
  { title: 'DSP & Digital Filter Design', icon: 'taps', side: 'rtl', meta: 'Independent study', body: 'Sampling and reconstruction, discrete-time signals, frequency-domain analysis, filter design and fixed-point implementation.', links: [['Signals and Systems', 'https://www.youtube.com/playlist?list=PLMt2Dqy2-mSU'], ['Digital Signal Processing (Arabic)', 'https://www.youtube.com/playlist?list=PLslzsjQ_GZoBsrfdD91sflcmR-X60co3u'], ['DSP Engineering', 'https://www.youtube.com/playlist?list=PLslzsjQ_GZoBWnpY_YTvv2xu12bxeKplk']] },
  { title: 'Red Hat System Administration I', icon: 'linux', side: 'fw', meta: 'Mahara-Tech · Course study', body: 'Command-line workflows, filesystem permissions, users, packages, processes and service management.', links: [['Mahara-Tech course', 'https://maharatech.gov.eg/course/view.php?id=2115'], ['Linux dotfiles', projectLink('dotfiles-linux')]] },
  { title: 'CCNA 200-301', icon: 'network', side: 'fw', meta: 'Independent study', body: 'Networking models, IPv4 addressing and subnetting, Ethernet, switching and routing fundamentals.', links: [['CCNA playlist (Arabic)', 'https://www.youtube.com/playlist?list=PLLlr6jKKdyK2cNjQnBcSfGab2k9KNsUmg']] }
];

export const additional = [
  { title: 'C programming', icon: 'c', side: 'fw', body: 'A console clinic management system, plus linked lists, stack implementations and sorting exercises.', href: projectLink('C_Projects') },
  { title: 'Python & C++', icon: 'python', side: 'fw', body: 'A Python ALU reference model and test runner, and a C++ reduced row-echelon form exercise.' },
  { title: 'Additional RTL', icon: 'flipflop', side: 'rtl', body: 'Asynchronous FIFO, aligner and CRC32 exercises, plus RTL and simulation contributions to a team Micro-TPM project.', href: 'https://github.com/AbdallahMoSalah/Custom_TPM' },
  { title: 'Android & Kotlin', icon: 'code', side: 'fw', body: 'A floating accessibility overlay for volume and power controls, built for a phone with broken hardware buttons.' }
];
