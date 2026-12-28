# Load work.uart_tb_uvm_top with +UVM_TESTNAME=uart_loopback_test.
quietly WaveActivateNextPane {} 0
set top /uart_tb_uvm_top
add wave -noupdate -divider {Serial transfers}
add wave -noupdate ${top}/serial_vif/tx_serial ${top}/serial_vif/rx_serial
add wave -noupdate -divider {APB registers}
foreach signal {PSEL PENABLE PWRITE PADDR PWDATA PRDATA PREADY PSLVERR} {
    add wave -noupdate -radix hexadecimal ${top}/apb_vif/$signal
}
add wave -noupdate -divider {Interrupts}
foreach signal {irq_tx_ready irq_tx_done irq_rx_done irq_rx_parity irq_rx_framing irq_rx_overrun irq} {
    add wave -noupdate ${top}/intr_vif/$signal
}
configure wave -timelineunits us
configure wave -namecolwidth 240
update
WaveRestoreZoom {0 us} {1210 us}
