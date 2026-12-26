# Maze puzzles for the KidCam (SBY-H10-260626_B-V2): own task, generator, preview. Prints through the coloring window's own print handler.
# Lives in the old maze game's unreachable code. All addresses are run-time addresses (file offset - 0x2e00 + 0x2000000).
# Entered through task 8 ("C_Game", registered by the firmware, not offered by any menu): open, close, work.
        .equ memset, 0xf80
        .equ ticks, 0x202d358
        .equ malloc, 0x202b930
        .equ flush, 0x2004c24           # write back data cache (address, length)
        .equ uiclear, 0x2041890
        .equ layer, 0x2065248
        .equ keywait, 0x2048d08
        .equ click, 0x2048cbc
        .equ plyinit, 0x20300e4
        .equ plyvol, 0x2030b00
        .equ plystate, 0x2030ae0
        .equ plystop, 0x2030680
        .equ winopen, 0x2063d54
        .equ diyclose, 0x2056060
        .equ diypage, 0x2056104         # second instruction of the page viewer
        .equ ratio, 0x2025cb8
        .equ dim1, 0x2076d94
        .equ dim2, 0x2076cdc
        .equ dim3, 0x2076d38
        .equ getframe, 0x2076734
        .equ setframe, 0x20783bc
        .equ showframe, 0x2076a88
        .equ fade, 0x2040cec
        .equ frameaux, 0x20825c0
        .equ curwin, 0x203d168
        .equ sysmsg, 0x2047308
        .equ prnbusy, 0x20897b0
        .equ SYS, 0x2099604
        .equ BUF, 0x2098790             # pointer to the print image of the coloring mode, 672 x 384, 1 byte per dot
        .equ SHOWN, 0x2099afc
        .equ CROP, 0x2032cac            # one-shot width set by the JPEG path of this firmware
        .equ PAGES, 99

# ---- first instruction of the page viewer 0x2056100 jumps here
hook:   l.movhi r4,hi(flag)
        l.ori   r4,r4,lo(flag)
        l.lwz   r4,0(r4)
        l.sfnei r4,0
        l.bf    page
        l.sw    -16(r1),r18             # displaced instruction
        l.j     diypage

open:   l.addi  r1,r1,-12
        l.sw    0(r1),r9
        l.sw    4(r1),r2
        l.jal   ticks
        l.movhi r3,hi(flag)
        l.ori   r3,r3,lo(flag)
        l.sw    4(r3),r11               # new series of mazes every time
        l.addi  r4,r0,1
        l.sw    0(r3),r4
        l.movhi r2,hi(BUF)
        l.ori   r2,r2,lo(BUF)
        l.lwz   r3,0(r2)
        l.sfnei r3,0
        l.bf    have
        l.movhi r3,0x5
        l.ori   r3,r3,0xe800
        l.jal   malloc
        l.sw    0(r2),r11
have:   l.jal   uiclear
        l.addi  r3,r0,0
        l.jal   layer
        l.jal   keywait
        l.jal   plyinit
        l.addi  r3,r0,100
        l.jal   plyvol
        l.movhi r3,hi(SYS)
        l.ori   r3,r3,lo(SYS)
        l.addi  r4,r0,PAGES
        l.sw    68(r3),r4
        l.addi  r3,r0,0
        l.jal   page
        l.movhi r3,hi(window)
        l.ori   r3,r3,lo(window)
        l.addi  r4,r0,0
        l.addi  r5,r0,0
        l.jal   winopen
        l.lwz   r9,0(r1)
        l.lwz   r2,4(r1)
        l.addi  r1,r1,12
        l.jr    r9

close:  l.movhi r3,hi(flag)
        l.ori   r3,r3,lo(flag)
        l.sw    0(r3),r0
        l.addi  r1,r1,-4
        l.sw    0(r1),r9
        l.ori   r3,r0,0x1150            # back to the format of the setting
        l.lhz   r3,48(r3)
        l.jal   ratio
        l.lwz   r9,0(r1)
        l.addi  r1,r1,4
        l.j     diyclose

# ---- keys: up = harder, down = easier, round and round. (window, 1, &state)
harder: l.addi  r6,r0,1
        l.j     level
easier: l.addi  r6,r0,-1
level:  l.addi  r1,r1,-12
        l.sw    0(r1),r9
        l.sw    4(r1),r14
        l.ori   r14,r6,0
        l.sfnei r4,1
        l.bf    ldone
        l.lwz   r5,0(r5)
        l.sfnei r5,0                    # only when pressed
        l.bf    ldone
        l.jal   prnbusy
        l.sfnei r11,0
        l.bf    ldone
        l.movhi r3,hi(SYS)
        l.ori   r3,r3,lo(SYS)
        l.lbz   r4,468(r3)
        l.sfnei r4,0
        l.bf    ldone
        l.movhi r3,hi(flag)
        l.ori   r3,r3,lo(flag)
        l.lwz   r4,8(r3)
        l.add   r4,r4,r14
        l.sfgesi r4,0
        l.bf    notlow
        l.addi  r4,r0,2                 # below the easiest: the hardest
notlow: l.sfnei r4,3
        l.bf    lset
        l.addi  r4,r0,0                 # above the hardest: the easiest
lset:   l.sw    8(r3),r4
        l.jal   click
        l.jal   keywait
        l.movhi r3,hi(SYS)
        l.ori   r3,r3,lo(SYS)
        l.lwz   r3,72(r3)
        l.jal   page
ldone:  l.addi  r11,r0,0
        l.lwz   r9,0(r1)
        l.lwz   r14,4(r1)
        l.addi  r1,r1,12
        l.jr    r9

# ---- same sequence as the page viewer of the coloring mode, but the picture is generated
page:   l.addi  r1,r1,-36               # 0 argument, 4 r9, 8 r2, 12 r14, 16..27 sizes, 28 message
        l.sw    4(r1),r9
        l.sw    8(r1),r2
        l.sw    12(r1),r14
        l.movhi r2,hi(SYS)
        l.ori   r2,r2,lo(SYS)
        l.sw    72(r2),r3
        l.movhi r4,hi(SHOWN)
        l.ori   r4,r4,lo(SHOWN)
        l.addi  r5,r0,-1
        l.sw    4(r4),r5
        l.sw    48(r2),r0
        l.sw    52(r2),r0
        l.sw    56(r2),r0
        l.movhi r4,0x80
        l.sw    76(r2),r4
        l.jal   plystate
        l.sfeqi r11,0
        l.bf    stopped
        l.jal   plystop
stopped: l.movhi r3,hi(BUF)
        l.ori   r3,r3,lo(BUF)
        l.lwz   r3,0(r3)
        l.sfeqi r3,0
        l.bf    pdone                   # no memory: show nothing
        l.lwz   r4,72(r2)
        l.jal   generate
        l.addi  r3,r0,0x403             # 4:3, the whole display: the setting is 16:9 and leaves no room for the stars
        l.jal   ratio
        l.addi  r3,r1,16
        l.addi  r4,r1,18
        l.jal   dim1
        l.addi  r3,r1,20
        l.addi  r4,r1,22
        l.jal   dim2
        l.addi  r3,r1,24
        l.addi  r4,r1,26
        l.jal   dim3
frame:  l.jal   getframe
        l.sfeqi r11,0
        l.bf    frame
        l.ori   r14,r11,0
        l.lhz   r3,26(r1)
        l.sw    0(r1),r3
        l.ori   r3,r14,0
        l.lhz   r4,16(r1)
        l.lhz   r5,18(r1)
        l.lhz   r6,20(r1)
        l.lhz   r7,22(r1)
        l.lhz   r8,24(r1)
        l.jal   setframe
        l.ori   r3,r14,0
        l.jal   preview
        l.addi  r3,r0,0
        l.addi  r4,r0,2
        l.addi  r5,r0,1
        l.jal   fade
        l.lwz   r3,4(r14)
        l.jal   frameaux
        l.ori   r3,r14,0
        l.jal   showframe
        l.sw    28(r1),r0
        l.jal   curwin
        l.addi  r3,r0,16
        l.ori   r4,r11,0
        l.addi  r5,r0,1
        l.addi  r6,r1,28
        l.jal   sysmsg
pdone:  l.movhi r11,0x80
        l.lwz   r9,4(r1)
        l.lwz   r2,8(r1)
        l.lwz   r14,12(r1)
        l.addi  r1,r1,36
        l.jr    r9

# ---- preview(frame): whole picture, same proportions as on paper, white bars above and below
preview: l.addi r1,r1,-24
        l.sw    0(r1),r9
        l.sw    4(r1),r2
        l.sw    8(r1),r14
        l.sw    12(r1),r18
        l.sw    16(r1),r20
        l.ori   r2,r3,0
        l.lhz   r3,38(r2)
        l.lhz   r14,48(r2)
        l.mul   r14,r14,r3              # luma size
        l.lwz   r3,4(r2)
        l.addi  r4,r0,255
        l.ori   r5,r14,0
        l.jal   memset
        l.lwz   r3,8(r2)
        l.addi  r4,r0,128
        l.srli  r5,r14,1
        l.jal   memset
        l.movhi r18,hi(BUF)
        l.ori   r18,r18,lo(BUF)
        l.lwz   r18,0(r18)
        l.lhz   r6,36(r2)               # width
        l.sfeqi r6,0
        l.bf    pvflush
        l.movhi r20,0x2a0               # 672 << 16
        l.divu  r20,r20,r6              # step
        l.movhi r7,0x180                # 384 << 16
        l.divu  r7,r7,r20               # height of the picture
        l.lhz   r5,38(r2)
        l.sfleu r7,r5
        l.bf    fits
        l.ori   r7,r5,0
fits:   l.sub   r5,r5,r7
        l.srli  r5,r5,1
        l.lhz   r3,48(r2)
        l.mul   r5,r5,r3
        l.lwz   r4,4(r2)
        l.add   r5,r5,r4                # destination
        l.addi  r8,r0,0                 # y, 16.16
pvrow:  l.sfeqi r7,0
        l.bf    pvend
        l.srli  r11,r8,16
        l.addi  r12,r0,672
        l.mul   r11,r11,r12
        l.add   r11,r11,r18             # source row
        l.addi  r12,r0,0                # x, 16.16
        l.addi  r13,r0,0
pvdot:  l.srli  r15,r12,16
        l.add   r15,r15,r11
        l.lbz   r15,0(r15)
        l.add   r17,r5,r13
        l.sb    0(r17),r15
        l.add   r12,r12,r20
        l.addi  r13,r13,1
        l.sfltu r13,r6
        l.bf    pvdot
        l.add   r5,r5,r3
        l.add   r8,r8,r20
        l.addi  r7,r7,-1
        l.j     pvrow
# three stars in the lower bar show the level, only on the display. r3 bytes per line, r5 start of the bar, r6 width
pvend:  l.sfltui r6,96
        l.bf    pvflush
        l.lwz   r7,4(r2)
        l.add   r7,r7,r14               # end of the picture
        l.addi  r8,r0,27
        l.mul   r8,r8,r3
        l.add   r8,r8,r5
        l.sfgtu r8,r7                   # no room
        l.bf    pvflush
        l.addi  r6,r6,-80
        l.srli  r6,r6,1
        l.add   r5,r5,r6
        l.slli  r7,r3,1
        l.add   r7,r7,r3
        l.add   r5,r5,r7                # three lines below the maze
        l.movhi r7,hi(flag)
        l.ori   r7,r7,lo(flag)
        l.lwz   r7,8(r7)
        l.addi  r8,r0,0
star:   l.movhi r11,hi(stars)
        l.ori   r11,r11,lo(stars)
        l.sfleu r8,r7
        l.bf    filled
        l.addi  r11,r11,72              # only the outline
filled: l.ori   r12,r5,0
        l.addi  r13,r0,24
strow:  l.lbz   r15,0(r11)
        l.lbz   r17,1(r11)
        l.slli  r17,r17,8
        l.or    r15,r15,r17
        l.lbz   r17,2(r11)
        l.slli  r17,r17,16
        l.or    r15,r15,r17
        l.addi  r11,r11,3
        l.ori   r17,r12,0
stbit:  l.sfeqi r15,0
        l.bf    stnext
        l.andi  r18,r15,1
        l.sfeqi r18,0
        l.bf    stskip
        l.sb    0(r17),r0
stskip: l.srli  r15,r15,1
        l.addi  r17,r17,1
        l.j     stbit
stnext: l.add   r12,r12,r3
        l.addi  r13,r13,-1
        l.sfnei r13,0
        l.bf    strow
        l.addi  r5,r5,28
        l.addi  r8,r8,1
        l.sfnei r8,3
        l.bf    star
pvflush: l.lwz  r3,4(r2)
        l.ori   r4,r14,0
        l.jal   flush
        l.lwz   r3,8(r2)
        l.srli  r4,r14,1
        l.jal   flush
        l.lwz   r9,0(r1)
        l.lwz   r2,4(r1)
        l.lwz   r14,8(r1)
        l.lwz   r18,12(r1)
        l.lwz   r20,16(r1)
        l.addi  r1,r1,24
        l.jr    r9

# ---- generate(buffer, number): draws the maze into the print image
# r2 buffer, r14 level data, r18 cells, r20 stack, r22 random state, r24 cell, r26 stack height, r28 columns, r30 rows
# cells: 1 open to the right, 2 open downwards, 4 visited. Cells and stack use the colour part of the buffer, which is never printed.
generate: l.addi r1,r1,-64              # 40..55 candidates
        l.sw    0(r1),r9
        l.sw    4(r1),r2
        l.sw    8(r1),r14
        l.sw    12(r1),r18
        l.sw    16(r1),r20
        l.sw    20(r1),r22
        l.sw    24(r1),r24
        l.sw    28(r1),r26
        l.sw    32(r1),r28
        l.sw    36(r1),r30
        l.ori   r2,r3,0
        l.movhi r5,hi(CROP)
        l.ori   r5,r5,lo(CROP)
        l.sw    0(r5),r0                # print the full width
        l.movhi r5,hi(flag)
        l.ori   r5,r5,lo(flag)
        l.lwz   r22,4(r5)
        l.srli  r6,r22,4
        l.add   r6,r6,r4
        l.andi  r6,r6,7                 # pair of pictures: changes with every number
        l.sw    56(r1),r6
        l.movhi r6,0x9e37
        l.ori   r6,r6,0x79b1
        l.mul   r4,r4,r6
        l.add   r22,r22,r4              # series + number: the same number gives the same maze again
        l.lwz   r6,8(r5)
        l.addi  r7,r0,36
        l.mul   r6,r6,r7
        l.movhi r14,hi(levels)
        l.ori   r14,r14,lo(levels)
        l.add   r14,r14,r6
        l.lwz   r28,0(r14)
        l.lwz   r30,4(r14)
        l.addi  r4,r0,255
        l.movhi r5,0x3
        l.ori   r5,r5,0xf000
        l.add   r18,r2,r5
        l.jal   memset
        l.ori   r3,r18,0
        l.addi  r4,r0,0
        l.addi  r5,r0,512
        l.addi  r20,r18,512
        l.jal   memset
        l.addi  r24,r0,0
        l.addi  r26,r0,0
        l.lwz   r7,32(r14)
        l.sfeqi r7,1
        l.bf    visit
        l.addi  r4,r0,7                 # the outer three cells of a room are finished before the search starts
        l.sb    0(r18),r4
        l.addi  r4,r0,6
        l.sb    1(r18),r4
        l.addi  r24,r28,1               # start: inner corner of the first room
        l.add   r3,r18,r28
        l.addi  r4,r0,5
        l.sb    0(r3),r4
        l.mul   r3,r28,r30
        l.add   r3,r3,r18
        l.addi  r4,r0,4
        l.sb    -1(r3),r4               # last cell
        l.addi  r4,r0,5
        l.sb    -2(r3),r4
        l.sub   r3,r3,r28
        l.addi  r4,r0,6
        l.sb    -1(r3),r4
visit:  l.add   r3,r18,r24
        l.lbz   r4,0(r3)
        l.ori   r4,r4,4
        l.sb    0(r3),r4
look:   l.add   r3,r18,r24              # r3 cell, r5 row, r4 column, r6 number of candidates
        l.divu  r5,r24,r28
        l.mul   r4,r5,r28
        l.sub   r4,r24,r4
        l.addi  r6,r0,0
        l.addi  r8,r1,40
        l.sfeqi r4,0
        l.bf    noleft
        l.lbz   r7,-1(r3)
        l.sfnei r7,0
        l.bf    noleft
        l.addi  r7,r0,-1
        l.sw    0(r8),r7
        l.addi  r8,r8,4
        l.addi  r6,r6,1
noleft: l.addi  r7,r4,1
        l.sfeq  r7,r28
        l.bf    noright
        l.lbz   r7,1(r3)
        l.sfnei r7,0
        l.bf    noright
        l.addi  r7,r0,1
        l.sw    0(r8),r7
        l.addi  r8,r8,4
        l.addi  r6,r6,1
noright: l.sfeqi r5,0
        l.bf    noup
        l.sub   r7,r3,r28
        l.lbz   r7,0(r7)
        l.sfnei r7,0
        l.bf    noup
        l.sub   r7,r0,r28
        l.sw    0(r8),r7
        l.addi  r8,r8,4
        l.addi  r6,r6,1
noup:   l.addi  r7,r5,1
        l.sfeq  r7,r30
        l.bf    nodown
        l.add   r7,r3,r28
        l.lbz   r7,0(r7)
        l.sfnei r7,0
        l.bf    nodown
        l.sw    0(r8),r28
        l.addi  r6,r6,1
nodown: l.sfnei r6,0
        l.bf    choose
        l.sfeqi r26,0                   # dead end: go back
        l.bf    carved
        l.addi  r26,r26,-1
        l.add   r7,r26,r26
        l.add   r7,r7,r20
        l.lhz   r24,0(r7)
        l.j     look
choose: l.movhi r7,0x41c6
        l.ori   r7,r7,0x4e6d
        l.mul   r22,r22,r7
        l.addi  r22,r22,12345
        l.srli  r7,r22,16
        l.mul   r7,r7,r6
        l.srli  r7,r7,16
        l.slli  r7,r7,2
        l.add   r7,r7,r1
        l.lwz   r7,40(r7)               # step
        l.add   r8,r26,r26
        l.add   r8,r8,r20
        l.sh    0(r8),r24
        l.addi  r26,r26,1
        l.add   r24,r24,r7
        l.add   r8,r18,r24              # new cell
        l.sfgesi r7,0
        l.bf    fwd
        l.sub   r7,r0,r7                # left or up: the opening belongs to the new cell
        l.ori   r3,r8,0
fwd:    l.addi  r4,r0,1
        l.sfeqi r7,1
        l.bf    mark
        l.addi  r4,r0,2
mark:   l.lbz   r5,0(r3)
        l.or    r5,r5,r4
        l.sb    0(r3),r5
        l.j     visit

carved: l.lwz   r7,32(r14)
        l.sfeqi r7,1
        l.bf    walls
        l.mul   r3,r28,r30              # inner corner of the last room: open to the right and downwards
        l.add   r3,r3,r18
        l.sub   r3,r3,r28
        l.lbz   r4,-2(r3)
        l.ori   r4,r4,3
        l.sb    -2(r3),r4
walls:  l.lwz   r3,16(r14)              # top wall
        l.lwz   r4,20(r14)
        l.lwz   r8,8(r14)
        l.lwz   r6,12(r14)
        l.mul   r5,r28,r8
        l.add   r5,r5,r6
        l.jal   rect
        l.lwz   r3,16(r14)              # left wall
        l.lwz   r4,20(r14)
        l.lwz   r8,8(r14)
        l.lwz   r5,12(r14)
        l.mul   r6,r30,r8
        l.add   r6,r6,r5
        l.jal   rect
        l.addi  r24,r0,0                # row
        l.lwz   r22,20(r14)             # y
wrow:   l.addi  r26,r0,0                # column
        l.lwz   r20,16(r14)             # x
wcell:  l.lbz   r7,0(r18)
        l.andi  r7,r7,1
        l.sfnei r7,0
        l.bf    wdown
        l.lwz   r8,8(r14)
        l.add   r3,r20,r8
        l.ori   r4,r22,0
        l.lwz   r5,12(r14)
        l.add   r6,r8,r5
        l.jal   rect
wdown:  l.lbz   r7,0(r18)
        l.andi  r7,r7,2
        l.sfnei r7,0
        l.bf    wnext
        l.lwz   r8,8(r14)
        l.ori   r3,r20,0
        l.add   r4,r22,r8
        l.lwz   r6,12(r14)
        l.add   r5,r8,r6
        l.jal   rect
wnext:  l.addi  r18,r18,1
        l.lwz   r8,8(r14)
        l.add   r20,r20,r8
        l.addi  r26,r26,1
        l.sfne  r26,r28
        l.bf    wcell
        l.add   r22,r22,r8
        l.addi  r24,r24,1
        l.sfne  r24,r30
        l.bf    wrow

        l.lwz   r3,16(r14)              # start picture in the first cell, goal picture in the last one
        l.lwz   r5,28(r14)
        l.add   r3,r3,r5
        l.lwz   r4,20(r14)
        l.add   r4,r4,r5
        l.lwz   r7,56(r1)
        l.addi  r8,r0,144               # two pictures of 72 bytes
        l.mul   r7,r7,r8
        l.movhi r5,hi(pics)
        l.ori   r5,r5,lo(pics)
        l.add   r5,r5,r7
        l.sw    56(r1),r5
        l.jal   sprite
        l.lwz   r8,8(r14)
        l.lwz   r7,32(r14)
        l.mul   r8,r8,r7                # size of the room
        l.lwz   r5,28(r14)
        l.sub   r3,r20,r8
        l.add   r3,r3,r5
        l.sub   r4,r22,r8
        l.add   r4,r4,r5
        l.lwz   r5,56(r1)
        l.addi  r5,r5,72
        l.jal   sprite
        l.ori   r3,r2,0
        l.movhi r4,0x5
        l.ori   r4,r4,0xe800
        l.jal   flush                   # the print handler drops the cache of this buffer before it reads it
        l.lwz   r9,0(r1)
        l.lwz   r2,4(r1)
        l.lwz   r14,8(r1)
        l.lwz   r18,12(r1)
        l.lwz   r20,16(r1)
        l.lwz   r22,20(r1)
        l.lwz   r24,24(r1)
        l.lwz   r26,28(r1)
        l.lwz   r28,32(r1)
        l.lwz   r30,36(r1)
        l.addi  r1,r1,64
        l.jr    r9

# rect(x, y, width, height): black, buffer in r2; changes r3-r8, r11
rect:   l.addi  r7,r0,672
        l.mul   r4,r4,r7
        l.add   r3,r3,r4
        l.add   r3,r3,r2
rrow:   l.addi  r8,r0,0
rdot:   l.add   r11,r3,r8
        l.sb    0(r11),r0
        l.addi  r8,r8,1
        l.sfltu r8,r5
        l.bf    rdot
        l.add   r3,r3,r7
        l.addi  r6,r6,-1
        l.sfnei r6,0
        l.bf    rrow
        l.jr    r9

# sprite(x, y, bitmap 24 x 24, 3 bytes per row), scale in the level data
sprite: l.addi  r1,r1,-32
        l.sw    0(r1),r9
        l.sw    4(r1),r18
        l.sw    8(r1),r20
        l.sw    12(r1),r22
        l.sw    16(r1),r24
        l.sw    20(r1),r26
        l.sw    24(r1),r28
        l.ori   r18,r3,0
        l.ori   r20,r4,0
        l.ori   r22,r5,0
        l.addi  r24,r0,24               # rows left
srow:   l.lbz   r26,0(r22)
        l.lbz   r7,1(r22)
        l.slli  r7,r7,8
        l.or    r26,r26,r7
        l.lbz   r7,2(r22)
        l.slli  r7,r7,16
        l.or    r26,r26,r7
        l.addi  r22,r22,3
        l.ori   r28,r18,0
sbit:   l.sfeqi r26,0
        l.bf    snext
        l.andi  r7,r26,1                # bit 0 is the left dot
        l.srli  r26,r26,1
        l.sfeqi r7,0
        l.bf    sskip
        l.ori   r3,r28,0
        l.ori   r4,r20,0
        l.lwz   r5,24(r14)
        l.ori   r6,r5,0
        l.jal   rect
sskip:  l.lwz   r7,24(r14)
        l.add   r28,r28,r7
        l.j     sbit
snext:  l.lwz   r7,24(r14)
        l.add   r20,r20,r7
        l.addi  r24,r24,-1
        l.sfnei r24,0
        l.bf    srow
        l.lwz   r9,0(r1)
        l.lwz   r18,4(r1)
        l.lwz   r20,8(r1)
        l.lwz   r22,12(r1)
        l.lwz   r24,16(r1)
        l.lwz   r26,20(r1)
        l.lwz   r28,24(r1)
        l.addi  r1,r1,32
        l.jr    r9

flag:   .long   0                       # +0 maze mode on
        .long   0                       # +4 series
        .long   0                       # +8 level 0..2
# columns, rows, cell, wall, x, y, picture scale, picture offset, room size in cells
levels: .long   11,6,56,6,25,21,2,7,1
        .long   15,8,42,5,18,21,3,8,2
        .long   22,12,28,4,26,22,2,6,2
window: .long   keys,0x6115af4,0,0      # layout of the coloring window
keys:   .long   0x9,0x2056890, 0xa,0x20564e4, 0xb,0x2056890
        .long   0x13,0x2056998, 0x1b,0x2056998          # OK and printer button: print
        .long   0x16,0x2056748, 0x17,0x205667c          # left/right: previous/next maze
        .long   0x14,harder, 0x15,easier
        .long   0x1a,0x20565d0          # back to the main menu. No 0x1e (settings): it would return to the coloring mode
        .long   0x10,0x20568fc, 0x2,0x20564c0, 0x3,0x2056488, 0x7,0x20563f4, 0x11,0x2056b7c, 0x23,0
pics:   .bits
stars:  .stars
