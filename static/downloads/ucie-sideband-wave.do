# Load work.Link_Controller_tb, then run this file before simulation.
quietly WaveActivateNextPane {} 0
set vif /Link_Controller_tb/vif
add wave -noupdate -divider {Sideband message sources}
add wave -noupdate ${vif}/trn_vld_send ${vif}/trn_rdy
add wave -noupdate ${vif}/adapter_vld_send ${vif}/adapter_rdy
add wave -noupdate -divider {Mapper and serializer}
add wave -noupdate ${vif}/mapper_rdy ${vif}/ser_vld_send ${vif}/ser_rdy
configure wave -timelineunits ps
configure wave -namecolwidth 235
update
WaveRestoreZoom {530 ps} {760 ps}
