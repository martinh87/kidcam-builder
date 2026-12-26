# Settings list: left/right turn the page. Start in the photo mode. Lives in unreachable game code.
        .section .text
        .nodelay
        .equ D, 0x4002e00
        .equ element, 0x2037d2c         # (window, id): list of the settings
        .equ nextpage, 0x203a958        # part of the original firmware, the last page is followed by the first
        .equ select, 0x203a270          # (list, index)
left:   l.addi  r6,r0,0
        l.j     turn
right:  l.addi  r6,r0,1
turn:   l.addi  r1,r1,-8                # key handler: r3 window, r4 number of arguments, r5 arguments
        l.sw    0(r1),r9
        l.sw    4(r1),r6
        l.sfnei r4,1
        l.bf    out
        l.lwz   r4,0(r5)                # 0 pressed, 1 still held, 2 released: one page per press
        l.sfnei r4,0
        l.bf    out
        l.jal   element
        l.ori   r3,r11,0
        l.lwz   r6,4(r1)
        l.sfeqi r6,0
        l.bf    prev
        l.jal   nextpage
        l.j     out
prev:   l.lhz   r7,252(r3)              # entries per page. The original function for this fails with exactly 10 or 15 entries
        l.lwz   r8,348(r3)              # entries
        l.sfleu r8,r7
        l.bf    out
        l.lwz   r4,352(r3)              # selected entry
        l.sfltu r4,r7
        l.sub   r4,r4,r7
        l.bnf   first
        l.addi  r4,r8,-1                # first page: go to the last one
first:  l.divu  r4,r4,r7
        l.mul   r4,r4,r7
        l.jal   select
out:    l.lwz   r9,0(r1)
        l.addi  r1,r1,8
        l.addi  r11,r0,0
        l.jr    r9
# Called instead of "r3 = 2 (main menu)" after switching on; r14 = system data. Bit 4 only tells the main menu to fade
# from the start picture. Without clearing it, that picture would appear again when the photo mode is left.
start:  l.lbz   r3,9(r14)
        l.andi  r3,r3,0xef
        l.sb    9(r14),r3
        l.addi  r3,r0,4                 # task "photo"
        l.jr    r9
# table: the builder copies the 8 original rows and adds left (0x16), right (0x17) and the end (0x23)
