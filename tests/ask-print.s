# "Print?" question after taking a photo with automatic printing, plus room for one more settings entry.
# Lives in unreachable game code, uses the unreachable "lock file" window. Data addresses are run-time addresses (link - 0x4002e00).
        .section .text
        .nodelay
        .equ D, 0x4002e00
# called instead of the print function
ask:    l.addi  r1,r1,-8
        l.sw    0(r1),r9
        l.movhi r3,0x209
        l.ori   r3,r3,0x9604
        l.lwz   r3,488(r3)           # picture waiting for the printer
        l.sfeqi r3,0
        l.bf    now
        l.addi  r3,r0,0x16           # setting "ask before printing"
        l.jal   config
        l.movhi r3,0x8100
        l.ori   r3,r3,9              # On
        l.sfne  r11,r3
        l.bf    now
        l.movhi r3,0x209
        l.ori   r3,r3,0x9c60
        l.lbz   r4,31(r3)            # series of prints or burst: do not ask
        l.lbz   r5,35(r3)
        l.or    r4,r4,r5
        l.sfnei r4,0
        l.bf    now
        l.movhi r3,hi(win-D)
        l.ori   r3,r3,lo(win-D)
        l.addi  r4,r0,0
        l.addi  r5,r0,0
        l.jal   openwin
        l.sfnei r11,0
        l.bf    done
now:    l.jal   print
done:   l.lwz   r9,0(r1)
        l.addi  r1,r1,8
        l.jr    r9

# window opened: original function, then select "Yes"
open:   l.addi  r1,r1,-8
        l.sw    0(r1),r9
        l.sw    4(r1),r14
        l.ori   r14,r3,0
        l.jal   lockopen
        l.ori   r3,r14,0
        l.addi  r4,r0,2
        l.jal   widget
        l.ori   r3,r11,0
        l.addi  r4,r0,0
        l.jal   select
        l.lwz   r9,0(r1)
        l.lwz   r14,4(r1)
        l.addi  r1,r1,8
ignore: l.addi  r11,r0,0
        l.jr    r9

# OK or shutter button
ok:     l.addi  r1,r1,-12
        l.sw    0(r1),r9
        l.sw    4(r1),r14
        l.sw    8(r1),r3
        l.sfnei r4,1
        l.bf    out
        l.lwz   r5,0(r5)
        l.sfnei r5,0                 # only when pressed
        l.bf    out
        l.addi  r4,r0,2
        l.jal   widget
        l.ori   r3,r11,0
        l.jal   current
        l.ori   r14,r11,0
        l.j     close
# left or menu button
no:     l.addi  r1,r1,-12
        l.sw    0(r1),r9
        l.sw    4(r1),r14
        l.sw    8(r1),r3
        l.sfnei r4,1
        l.bf    out
        l.lwz   r5,0(r5)
        l.sfnei r5,0
        l.bf    out
        l.addi  r14,r0,1
close:  l.addi  r3,r1,8
        l.jal   destroy
        l.sfnei r14,0
        l.bf    drop
        l.jal   print
        l.j     out
drop:   l.movhi r14,0x209
        l.ori   r14,r14,0x9604
        l.lwz   r3,488(r14)
        l.sfeqi r3,0
        l.bf    live
        l.jal   free
        l.addi  r3,r0,0
        l.sw    488(r14),r3
live:   l.addi  r3,r0,255            # the live view was stopped for the photo; normally printing restarts it
        l.jal   preview
out:    l.lwz   r9,0(r1)
        l.lwz   r14,4(r1)
        l.addi  r1,r1,12
        l.addi  r11,r0,0
        l.jr    r9

        .balign 4
win:    .long   msgs-D, 0x6112350, 0, 0
msgs:   .long   0x09, open-D
        .long   0x0a, 0x60470cc-D
        .long   0x0b, 0x6047094-D
        .long   0x13, ok-D
        .long   0x1c, ok-D
        .long   0x14, 0x604728c-D
        .long   0x15, 0x6047248-D
        .long   0x16, no-D
        .long   0x1a, no-D
        .long   0x17, ignore-D
        .long   0x1b, ignore-D
        .long   0x1e, ignore-D
        .long   0x21, ignore-D
        .long   0x22, ignore-D
        .long   0x23, 0
items:                               # 18 settings entries, copied by the builder
