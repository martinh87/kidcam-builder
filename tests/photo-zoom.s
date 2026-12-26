 .section .text
 .nodelay
down:  l.addi r11,r0,0
       l.jr r9
 .org 0x44
left:  l.addi r12,r0,-1
       l.j common
right: l.addi r12,r0,1
common:
       l.sfnei r4,1
       l.bf down
       l.lwz r6,0(r5)
       l.sfgtui r6,1
       l.bf down
       l.movhi r6,0x209
       l.ori r6,r6,0x9c60
       l.lbz r6,28(r6)
       l.sfnei r6,0
       l.bf down
       l.addi r1,r1,-16
       l.sw 0(r1),r9
       l.sw 4(r1),r14
       l.sw 8(r1),r12
       l.ori r14,r3,0
       l.jal printerBusy
       l.sfnei r11,0
       l.bf done
wait:  l.jal readyScaler
       l.sfnei r11,0
       l.bf wait
       l.lwz r3,8(r1)
       l.jal zoomStep
       l.ori r3,r14,0
       l.jal zoomLabel
done:  l.lwz r9,0(r1)
       l.lwz r14,4(r1)
       l.addi r1,r1,16
       l.addi r11,r0,0
       l.jr r9
