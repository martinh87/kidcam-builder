# Back button in the photo mode and in "My pictures": short press = main menu as before, held (about 0.6 s) = switch
# between the two. Lives in unreachable game code. The short press acts on release.
# "armed" is only set by a press inside the same window, so a button that is still held after the switch does nothing.
        .section .text
        .nodelay
        .equ D, 0x4002e00
photo:  l.addi  r6,r0,5              # task "my pictures"
        l.j     common
view:   l.addi  r6,r0,4              # task "photo"
common: l.addi  r1,r1,-20
        l.sw    0(r1),r9
        l.sw    4(r1),r14
        l.sw    8(r1),r3
        l.sw    12(r1),r6
        l.movhi r14,hi(armed-D)
        l.ori   r14,r14,lo(armed-D)
        l.sfnei r4,1
        l.bf    out
        l.lwz   r5,0(r5)
        l.sw    16(r1),r5
        l.jal   ticks
        l.lwz   r5,16(r1)            # 0 pressed, 1 still held, 2 released
        l.sfeqi r5,0
        l.bf    press
        l.lwz   r6,0(r14)
        l.sfeqi r6,0
        l.bf    out
        l.sub   r6,r11,r6
        l.sfltui r6,600
        l.bf    early
        l.sfgtui r6,1500             # missed the release
        l.bf    clear
        l.jal   leave
        l.movhi r14,0x209
        l.ori   r14,r14,0x84a8
        l.lwz   r3,72(r14)           # next task; only the target is changed, and only if the mode is really left
        l.sfnei r3,2
        l.bf    out
        l.lwz   r3,12(r1)
        l.addi  r4,r0,0
        l.jal   taskstart
        l.j     out
early:  l.sfeqi r5,1
        l.bf    out
        l.jal   leave                # released early: main menu
        l.j     out
press:  l.ori   r6,r11,1             # time of the press, never 0
        l.sw    0(r14),r6
        l.j     out
clear:  l.sw    0(r14),r0
out:    l.lwz   r9,0(r1)
        l.lwz   r14,4(r1)
        l.addi  r1,r1,20
        l.addi  r11,r0,0
        l.jr    r9
leave:  l.sw    0(r14),r0            # original handlers of the back button: stop everything, then main menu
        l.lwz   r3,8(r1)
        l.lwz   r6,12(r1)
        l.sw    16(r1),r0            # state "pressed"
        l.addi  r5,r1,16
        l.addi  r4,r0,1
        l.sfeqi r6,5
        l.bf    fromph
        l.j     viewexit
fromph: l.j     photoexit
armed:  .long   0
