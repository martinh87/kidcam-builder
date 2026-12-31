# Shutter button in "My pictures": to the photo mode, like in the main menu. The original ignores the button there.
# Lives in unreachable game code. (window, 1, &state)
        .equ viewexit, 0x5eb28          # original handler of the back button: stops a video, then main menu; refuses while printing
        .equ taskstart, 0x4a3e0
shutter: l.addi r1,r1,-8
        l.sw    0(r1),r9
        l.sfnei r4,1
        l.bf    out
        l.lwz   r5,0(r5)
        l.sfnei r5,0                    # only when pressed, not when held or released
        l.bf    out
        l.sw    4(r1),r0
        l.addi  r5,r1,4
        l.jal   viewexit
        l.movhi r3,0x209
        l.ori   r3,r3,0x84a8
        l.lwz   r3,72(r3)               # next task: only change the target, and only if the mode is really left
        l.sfnei r3,2
        l.bf    out
        l.addi  r3,r0,4
        l.addi  r4,r0,0
        l.jal   taskstart
out:    l.lwz   r9,0(r1)
        l.addi  r1,r1,8
        l.addi  r11,r0,0
        l.jr    r9
