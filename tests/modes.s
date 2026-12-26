# Video expert mode, next picture frame, title of the song. Lives in unreachable game code at 0x55000.
        .section .text
        .nodelay
        .equ D, 0x4002e00            # flash address of a file offset = offset + 0x6000000
vopen:  l.addi  r1,r1,-16            # video window opens: original handler, then the bar
        l.sw    0(r1),r9
        l.sw    4(r1),r3
        l.jal   origopen
        l.lwz   r3,4(r1)
        l.addi  r4,r0,23             # an icon with its own background is never hidden completely, so the element has none
        l.jal   find
        l.ori   r3,r11,0
        l.addi  r4,r0,255
        l.jal   back
        l.j     bar
vdown:  l.addi  r1,r1,-16            # slow motion, time lapse
        l.sw    0(r1),r9
        l.sw    4(r1),r3
        l.jal   origdown
        l.j     bar
vleft:  l.addi  r1,r1,-16            # previous effect
        l.sw    0(r1),r9
        l.sw    4(r1),r3
        l.jal   origleft
        l.j     bar
vright: l.addi  r1,r1,-16            # next effect
        l.sw    0(r1),r9
        l.sw    4(r1),r3
        l.jal   origright
bar:    l.sw    8(r1),r14
        l.sw    12(r1),r18
        l.lwz   r14,4(r1)            # window
        l.movhi r3,0x209
        l.ori   r3,r3,0x9c90
        l.lwz   r5,0(r3)             # 0 normal, 1 slow motion, 2 time lapse
        l.movhi r3,0x209
        l.ori   r3,r3,0x9604
        l.lwz   r6,396(r3)           # effect, -1 = none
        l.addi  r6,r6,1
        l.or    r18,r5,r6            # nothing is active: the bar is hidden
        l.slli  r5,r5,2
        l.slli  r6,r6,2
        l.movhi r3,hi(names-D)
        l.ori   r3,r3,lo(names-D)
        l.add   r6,r6,r3
        l.lwz   r5,0(r6)
        l.addi  r4,r0,22
        l.jal   put
        l.movhi r3,0x209
        l.ori   r3,r3,0x9c90
        l.lwz   r5,0(r3)
        l.slli  r5,r5,2
        l.movhi r3,hi(icons-D)
        l.ori   r3,r3,lo(icons-D)
        l.add   r5,r5,r3
        l.lwz   r5,0(r5)
        l.addi  r4,r0,23
        l.jal   put
        l.movhi r3,0x209
        l.ori   r3,r3,0x9c90
        l.lwz   r5,0(r3)
        l.slli  r5,r5,2
        l.movhi r3,hi(speeds-D)
        l.ori   r3,r3,lo(speeds-D)
        l.add   r5,r5,r3
        l.lwz   r5,0(r5)
        l.addi  r4,r0,24
        l.jal   put
        l.lwz   r9,0(r1)
        l.lwz   r14,8(r1)
        l.lwz   r18,12(r1)
        l.addi  r1,r1,16
        l.addi  r11,r0,0
        l.jr    r9
put:    l.addi  r1,r1,-12            # element r4 of window r14 shows r5, visible if r18 is not 0
        l.sw    0(r1),r9
        l.sw    4(r1),r5
        l.ori   r3,r14,0
        l.jal   find
        l.sw    8(r1),r11
        l.ori   r3,r11,0
        l.addi  r4,r0,0
        l.sfeqi r18,0
        l.bf    hide
        l.addi  r4,r0,1
hide:   l.jal   show
        l.lwz   r3,8(r1)
        l.lwz   r4,4(r1)
        l.jal   set
        l.lwz   r9,0(r1)
        l.addi  r1,r1,12
        l.jr    r9
frame:  l.addi  r11,r0,0             # photo mode, button down: next frame, after the last one none
        l.sfnei r4,1
        l.bf    ret
        l.lwz   r6,0(r5)
        l.sfnei r6,0
        l.bf    ret
        l.movhi r6,0x209
        l.ori   r6,r6,0x9c60
        l.lbz   r6,28(r6)            # self-timer or picture in progress
        l.sfnei r6,0
        l.bf    ret
        l.addi  r1,r1,-4
        l.sw    0(r1),r9
        l.jal   busy
        l.sfnei r11,0
        l.bf    leave
        l.jal   waita
        l.jal   waitb
        l.addi  r3,r0,4
        l.jal   step
        l.movhi r3,0x209
        l.ori   r3,r3,0x9604
        l.lwz   r3,384(r3)           # number of the frame, -1 = none
        l.sfeqi r3,-1
        l.bnf   leave
        l.addi  r3,r0,0
        l.addi  r4,r0,0
        l.jal   step                 # switches the overlay off
leave:  l.lwz   r9,0(r1)
        l.addi  r1,r1,4
        l.addi  r11,r0,0
ret:    l.jr    r9
title:  l.addi  r1,r1,-4             # music: replaces "set" of the counter; r14 = window
        l.sw    0(r1),r9
        l.jal   set
        l.movhi r4,0x209
        l.ori   r4,r4,0x9b68         # file name of the current song
        l.addi  r5,r0,0
next:   l.lbz   r6,0(r4)
        l.sfeqi r6,0
        l.bf    end
        l.sfnei r6,46
        l.bf    skip
        l.ori   r5,r4,0              # last dot
skip:   l.addi  r4,r4,1
        l.j     next
end:    l.sfeqi r5,0
        l.bf    name
        l.sub   r6,r4,r5
        l.sfnei r6,4
        l.bf    name
        l.lbz   r6,1(r5)
        l.ori   r6,r6,32
        l.sfnei r6,109               # ".mp3" is not shown
        l.bf    name
        l.sb    0(r5),r0
name:   l.ori   r3,r14,0
        l.addi  r4,r0,7
        l.jal   find
        l.ori   r3,r11,0
        l.movhi r4,0x209
        l.ori   r4,r4,0x9b68
        l.jal   set
        l.lwz   r9,0(r1)
        l.addi  r1,r1,4
        l.jr    r9
icons:  .long 0x8000004d, 0x8000004b, 0x8000004c
speeds: .long 0x06115c8d, 0x81000095, 0x81000096
names:  .long 0x06115c8d, 0x81000043, 0x810000bf, 0x810000c2, 0x8100004f, 0x81000047, 0x81000081, 0x81000039, 0x8100002c
