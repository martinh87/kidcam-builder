# Torch: own task 7 (free number), the white light of the camera is switched with OK. Lives in unreachable game code.
# The light goes off when the task is left, whatever the reason, and by itself after five minutes.
# The display has its lowest brightness meanwhile.
# For the assembler of KidCam Pro (tools/asm.js), like shutter.s.
        .equ register, 0x4a200
        .equ ticks, 0x30158
        .equ uiclear, 0x44690
        .equ layer, 0x68048
        .equ winopen, 0x66b54
        .equ show, 0x39cd4              # (number of the picture, 0)
        .equ click, 0x4babc
        .equ keywait, 0x4bb08
        .equ pin, 0x6160                # (port, bit, level)
        .equ awake, 0x4ba1c             # (1) starts the automatic power-off again
        .equ taskstart, 0x4a3e0
        .equ setting, 0x66f58           # (key) -> value
        .equ bright, 0x4c90c            # (level 1..8, 8), does not change the setting
# replaces the call that registers the last task: (number, task)
first:  l.movhi r5,0x209
        l.ori   r5,r5,0x84a8
        l.movhi r6,hi(task)
        l.ori   r6,r6,lo(task)
        l.sw    28(r5),r6
        l.j     register

open:   l.addi  r1,r1,-4
        l.sw    0(r1),r9
        l.addi  r3,r0,1
        l.addi  r4,r0,8
        l.jal   bright
        l.jal   uiclear
        l.addi  r3,r0,0
        l.jal   layer
        l.movhi r3,hi(window)
        l.ori   r3,r3,lo(window)
        l.addi  r4,r0,0
        l.addi  r5,r0,0
        l.jal   winopen
        l.addi  r3,r0,0
        l.jal   set
        l.jal   keywait
        l.lwz   r9,0(r1)
        l.addi  r1,r1,4
        l.jr    r9

close:  l.addi  r1,r1,-4
        l.sw    0(r1),r9
        l.movhi r4,hi(on)
        l.ori   r4,r4,lo(on)
        l.sw    0(r4),r0
        l.addi  r3,r0,3
        l.addi  r4,r0,128
        l.addi  r5,r0,0
        l.jal   pin
        l.addi  r3,r0,25                # brightness of the settings
        l.jal   setting
        l.ori   r3,r11,0
        l.addi  r4,r0,8
        l.jal   bright
        l.lwz   r9,0(r1)
        l.addi  r1,r1,4
        l.jr    r9

# ---- set(1 light, 0 dark)
set:    l.addi  r1,r1,-8
        l.sw    0(r1),r9
        l.sw    4(r1),r3
        l.jal   ticks
        l.movhi r4,hi(on)
        l.ori   r4,r4,lo(on)
        l.lwz   r5,4(r1)
        l.sw    0(r4),r5
        l.sw    4(r4),r11
        l.addi  r3,r0,3
        l.addi  r4,r0,128
        l.jal   pin
        l.lwz   r5,4(r1)
        l.addi  r3,r5,54                # 54 dark, 55 light
        l.addi  r4,r0,0
        l.jal   show
        l.lwz   r9,0(r1)
        l.addi  r1,r1,8
        l.jr    r9

# ---- called all the time
idle:   l.addi  r1,r1,-4
        l.sw    0(r1),r9
        l.movhi r4,hi(on)
        l.ori   r4,r4,lo(on)
        l.lwz   r3,0(r4)
        l.sfeqi r3,0
        l.bf    done
        l.addi  r3,r0,1
        l.jal   awake
        l.jal   ticks
        l.movhi r4,hi(on)
        l.ori   r4,r4,lo(on)
        l.lwz   r5,4(r4)
        l.sub   r5,r11,r5
        l.movhi r6,4
        l.ori   r6,r6,0x93e0            # 300000 ms
        l.sfltu r5,r6
        l.bf    done
        l.addi  r3,r0,0
        l.jal   set
done:   l.lwz   r9,0(r1)
        l.addi  r1,r1,4
        l.addi  r11,r0,0
        l.jr    r9

# ---- buttons: (window, 1, &state)
ok:     l.addi  r6,r0,0
        l.j     key
back:   l.addi  r6,r0,2                 # main menu
        l.j     key
photo:  l.addi  r6,r0,4                 # shutter: photo mode, like in the main menu
key:    l.addi  r1,r1,-8
        l.sw    0(r1),r9
        l.sw    4(r1),r6
        l.sfnei r4,1
        l.bf    kdone
        l.lwz   r5,0(r5)
        l.sfnei r5,0                    # only when pressed
        l.bf    kdone
        l.jal   click
        l.lwz   r3,4(r1)
        l.sfeqi r3,0
        l.bf    toggle
        l.jal   keywait
        l.lwz   r3,4(r1)
        l.addi  r4,r0,0
        l.jal   taskstart
        l.j     kdone
toggle: l.movhi r4,hi(on)
        l.ori   r4,r4,lo(on)
        l.lwz   r3,0(r4)
        l.addi  r5,r0,1
        l.sub   r3,r5,r3
        l.jal   set
kdone:  l.lwz   r9,0(r1)
        l.addi  r1,r1,8
        l.addi  r11,r0,0
        l.jr    r9

task:   .long   flash(name), 0, run(open), run(close), run(idle)
window: .long   run(keys), 0x6118304, 0, 0      # empty layout of the USB screen
keys:   .long   0x9,0x2063a88, 0xa,0x2063a5c, 0x13,run(ok), 0x1a,run(back), 0x1c,run(photo), 0x23,0
name:   .ascii "Torch"
on:     .long   0,0                     # light, time of the last change
