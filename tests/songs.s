# List of songs: number or bars for the current song, title without ".mp3", own colour for the selected line.
# 0x2052010 (old game code): pointer to the list, then 44 bytes for each of the 5 lines
rows:   l.addi  r1,r1,-52            # replaces the text colour of the original; r3 = list, r2 = window
        l.sw    0(r1),r9
        l.sw    4(r1),r14
        l.sw    8(r1),r18
        l.movhi r4,0x205
        l.ori   r4,r4,0x2010
        l.sw    0(r4),r3
        l.lhz   r18,252(r3)          # number of lines
        l.addi  r14,r3,52
        l.movhi r4,0x7fff
        l.ori   r4,r4,0xffff
        l.sw    36(r1),r4            # no image
        l.addi  r4,r0,0xff
        l.sb    40(r1),r4            # background
        l.sb    44(r1),r4
        l.sb    45(r1),r4
        l.addi  r4,r0,1
        l.sb    41(r1),r4            # font
        l.sb    42(r1),r4            # left
        l.addi  r4,r1,36
        l.sw    24(r1),r4
line:   l.sfeqi r18,0
        l.bf    bat
        l.lwz   r3,0(r14)
        l.addi  r4,r0,1
        l.sb    56(r3),r4            # image on the left
        l.sb    64(r3),r4
        l.addi  r4,r0,20             # selected
        l.sw    12(r1),r4
        l.addi  r4,r0,252
        l.sb    43(r1),r4
        l.addi  r4,r1,12
        l.jal   msg
        l.addi  r4,r0,21             # not selected
        l.sw    12(r1),r4
        l.addi  r4,r0,205
        l.sb    43(r1),r4
        l.lwz   r3,0(r14)
        l.addi  r4,r1,12
        l.jal   msg
        l.addi  r14,r14,4
        l.addi  r18,r18,-1
        l.j     line
bat:    l.ori   r3,r2,0
        l.addi  r4,r0,6
        l.jal   find
        l.ori   r14,r11,0
        l.jal   battery
        l.ori   r4,r11,0
        l.ori   r3,r14,0
        l.jal   set
        l.lwz   r9,0(r1)
        l.lwz   r14,4(r1)
        l.lwz   r18,8(r1)
        l.addi  r1,r1,52
        l.jr    r9
text:   l.addi  r1,r1,-12            # r3 = song, r4 = pointer for an image, r5 = pointer for the text
        l.sw    0(r1),r9
        l.sw    4(r1),r3
        l.sw    8(r1),r5
        l.jal   names
        l.lwz   r5,8(r1)
        l.lwz   r3,0(r5)             # file name
        l.lwz   r4,4(r1)
        l.sfeqi r3,0
        l.bf    out
        l.movhi r7,0x205
        l.ori   r7,r7,0x2010
        l.lwz   r6,0(r7)             # list
        l.lhz   r8,252(r6)
        l.addi  r7,r7,4
        l.addi  r6,r6,52
        l.ori   r11,r4,0
mod:    l.sfltu r11,r8
        l.bf    found
        l.sub   r11,r11,r8
        l.j     mod
found:  l.slli  r11,r11,2
        l.add   r6,r6,r11
        l.lwz   r6,0(r6)             # line
        l.add   r7,r7,r11
        l.slli  r11,r11,1
        l.add   r7,r7,r11
        l.slli  r11,r11,2
        l.add   r7,r7,r11            # + line * 44
        l.sw    0(r5),r7
        l.addi  r5,r0,32
        l.movhi r8,0x209
        l.ori   r8,r8,0x9604
        l.lwz   r8,72(r8)            # current song
        l.sfeq  r8,r4
        l.bf    now
        l.movhi r8,0x7fff
        l.ori   r8,r8,0xffff
        l.sw    52(r6),r8
        l.sw    60(r6),r8
        l.sb    0(r7),r5             # digits are twice as wide as spaces
        l.sb    1(r7),r5
        l.sb    2(r7),r5
        l.addi  r4,r4,1
        l.addi  r8,r0,2              # spaces behind the number
        l.addi  r11,r0,48
hund:   l.sfltui r4,100
        l.bf    hdone
        l.addi  r4,r4,-100
        l.addi  r11,r11,1
        l.j     hund
hdone:  l.sfeqi r11,48
        l.bf    hnone
        l.sb    1(r7),r11
        l.addi  r11,r0,0             # a zero is shown behind hundreds
        l.j     ten
hnone:  l.addi  r8,r8,1
        l.addi  r11,r0,1
ten:    l.addi  r6,r0,48
tens:   l.sfltui r4,10
        l.bf    tdone
        l.addi  r4,r4,-10
        l.addi  r6,r6,1
        l.j     tens
tdone:  l.sfeqi r11,0
        l.bf    tput
        l.sfeqi r6,48
        l.bf    tnone
tput:   l.sb    2(r7),r6
        l.j     one
tnone:  l.addi  r8,r8,1
one:    l.addi  r4,r4,48
        l.sb    3(r7),r4
        l.addi  r7,r7,4
        l.j     pad
now:    l.movhi r8,0x8000
        l.ori   r8,r8,0x4e
        l.sw    52(r6),r8
        l.addi  r8,r8,2
        l.sw    60(r6),r8
        l.addi  r8,r0,9
pad:    l.sb    0(r7),r5
        l.addi  r7,r7,1
        l.addi  r8,r8,-1
        l.sfeqi r8,0
        l.bnf   pad
        l.addi  r5,r0,30             # longest title
        l.ori   r6,r3,0
copy:   l.lbz   r4,0(r6)
        l.sb    0(r7),r4
        l.sfeqi r4,0
        l.bf    ext
        l.addi  r6,r6,1
        l.addi  r7,r7,1
        l.addi  r5,r5,-1
        l.sfeqi r5,0
        l.bnf   copy
        l.sb    0(r7),r0
        l.j     out
ext:    l.sub   r5,r6,r3
        l.sfltui r5,5
        l.bf    out
        l.lbz   r5,-4(r7)
        l.sfnei r5,46
        l.bf    out
        l.lbz   r5,-3(r7)
        l.ori   r5,r5,32
        l.sfnei r5,109
        l.bf    out
        l.sb    -4(r7),r0
out:    l.lwz   r9,0(r1)
        l.addi  r1,r1,12
        l.addi  r11,r0,0
        l.jr    r9
