# Load work.Pipelined_MIPS_Microprocessor_tb with the Test11 memory image.
quietly WaveActivateNextPane {} 0
set top /Pipelined_MIPS_Microprocessor_tb
add wave -noupdate -divider {Core control}
add wave -noupdate ${top}/clock ${top}/reset ${top}/hardware_interrupt
add wave -noupdate -divider {GPIO and UART}
add wave -noupdate -radix hexadecimal ${top}/PAD
add wave -noupdate ${top}/uart_tx ${top}/uart_rx
configure wave -timelineunits ns
configure wave -namecolwidth 235
update
WaveRestoreZoom {0 ns} {7080 ns}
