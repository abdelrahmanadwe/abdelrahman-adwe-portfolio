# Load work.fir_filter_top_tb, then run this file before simulation.
quietly WaveActivateNextPane {} 0
set top /fir_filter_top_tb
add wave -noupdate -divider {Clock and reset}
add wave -noupdate ${top}/clk ${top}/rst_n
add wave -noupdate -divider {AXI4-Stream input}
add wave -noupdate ${top}/s_axis_tvalid ${top}/s_axis_tready ${top}/s_axis_tlast
add wave -noupdate -radix decimal ${top}/s_axis_tdata
add wave -noupdate -divider {AXI4-Stream output}
add wave -noupdate ${top}/m_axis_tvalid ${top}/m_axis_tready ${top}/m_axis_tlast
add wave -noupdate -radix decimal ${top}/m_axis_tdata
add wave -noupdate -divider {AXI4-Lite configuration}
foreach signal {s_axi_awaddr s_axi_awvalid s_axi_awready s_axi_wdata s_axi_wvalid s_axi_wready s_axi_rdata s_axi_rvalid status_active_o status_overflow_o} {
    add wave -noupdate -radix hexadecimal ${top}/$signal
}
configure wave -timelineunits ns
configure wave -namecolwidth 235
update
WaveRestoreZoom {3450 ns} {3910 ns}
