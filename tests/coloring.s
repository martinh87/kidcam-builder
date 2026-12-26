# Coloring pages: any number of built-in pages, plus all JPG files of the folder AUSMAL on the SD card, optional shuffle.
# Replaces the code of an unreachable game window. Data addresses are run-time addresses (link address - 0x4002e00).
        .section .text
        .nodelay
        .equ D, 0x4002e00
init:   l.addi  r1,r1,-20
        l.sw    0(r1),r9
        l.sw    4(r1),r14
        l.sw    8(r1),r18
        l.movhi r3,hi(cfg-D)
        l.ori   r3,r3,lo(cfg-D)
        l.lwz   r14,0(r3)            # built-in pages
        l.movhi r3,0x209
        l.ori   r3,r3,0x9604
        l.lbz   r4,17(r3)            # card state, > 1: mounted
        l.addi  r18,r0,0
        l.sfgtui r4,1
        l.bnf   counted
        l.addi  r3,r0,0
        l.jal   scan                 # number of files
        l.ori   r18,r11,0
counted: l.movhi r3,hi(cfg-D)
        l.ori   r3,r3,lo(cfg-D)
        l.lwz   r4,28(r3)            # the only built-in page is a hint: use it only if there are no files
        l.sfeqi r4,0
        l.bf    sum
        l.addi  r14,r0,0
        l.sfnei r18,0
        l.bf    set
        l.addi  r14,r0,1
set:    l.sw    0(r3),r14
sum:    l.add   r14,r14,r18
        l.movhi r3,0x209
        l.ori   r3,r3,0x9604
        l.sw    68(r3),r14           # number of pages
        l.jal   ticks
        l.movhi r3,hi(cfg-D)
        l.ori   r3,r3,lo(cfg-D)
        l.addi  r5,r0,1
        l.addi  r6,r0,0
        l.lwz   r4,4(r3)
        l.sfeqi r4,0
        l.bf    store
        l.divu  r7,r11,r14
        l.mul   r7,r7,r14
        l.sub   r6,r11,r7            # random start
        l.srli  r8,r11,3
pick1:  l.andi  r7,r8,7
        l.addi  r8,r8,1
        l.add   r7,r7,r3
        l.lbz   r5,32(r7)            # random step, no divisor of the number of pages
        l.divu  r7,r14,r5
        l.mul   r7,r7,r5
        l.sfeq  r7,r14
        l.bf    pick1
store:  l.sw    8(r3),r5
        l.sw    12(r3),r6
        l.lwz   r9,0(r1)
        l.lwz   r14,4(r1)
        l.lwz   r18,8(r1)
        l.addi  r1,r1,20
        l.jr    r9

# Called from the page viewer: writes source and source type into the caller's decoder arguments
page:   l.addi  r1,r1,-12
        l.sw    0(r1),r9
        l.movhi r3,0x209
        l.ori   r3,r3,0x9604
        l.lwz   r5,72(r3)            # position
        l.lwz   r6,68(r3)
        l.movhi r4,hi(cfg-D)
        l.ori   r4,r4,lo(cfg-D)
        l.lwz   r7,8(r4)
        l.mul   r5,r5,r7
        l.lwz   r7,12(r4)
        l.add   r5,r5,r7
        l.divu  r7,r5,r6
        l.mul   r7,r7,r6
        l.sub   r5,r5,r7             # page = (position * step + start) % count
        l.lwz   r7,0(r4)
        l.sfltu r5,r7
        l.bf    builtin
        l.sub   r3,r5,r7
        l.addi  r3,r3,1
        l.jal   scan
        l.addi  r6,r0,0              # source: file
        l.sfgesi r11,0
        l.bf    found
        l.addi  r5,r0,0
builtin: l.movhi r4,hi(cfg-D)
        l.ori   r4,r4,lo(cfg-D)
        l.slli  r5,r5,2
        l.add   r4,r4,r5
        l.lwz   r11,40(r4)
        l.addi  r6,r0,1              # source: resource
found:  l.lwz   r9,0(r1)
        l.addi  r1,r1,12
        l.sw    24(r1),r11
        l.sw    28(r1),r6
        l.jr    r9

# r3 = 0: returns the number of JPG files, r3 = n: opens the n-th JPG file, returns the handle or -1
# frame: 0 r9, 4 r2, 8 r14, 12 r18, 16 DIR (84), 104 FILINFO (size 8, date 2, time 2, attributes 1, short name 13, name 256)
scan:   l.addi  r1,r1,-392
        l.sw    0(r1),r9
        l.sw    4(r1),r2
        l.sw    8(r1),r14
        l.sw    12(r1),r18
        l.ori   r14,r3,0
        l.addi  r18,r0,0
        l.movhi r5,hi(cfg-D)
        l.ori   r5,r5,lo(cfg-D)
        l.addi  r6,r5,24             # pattern
        l.addi  r5,r5,16             # folder
        l.addi  r3,r1,16
        l.addi  r4,r1,104
        l.jal   findfirst
entry:  l.sfnei r11,0
        l.bf    last
        l.lbz   r3,130(r1)
        l.sfeqi r3,0
        l.bf    last
        l.sfeqi r3,46                # hidden files of other systems
        l.bf    skip
        l.lbz   r3,116(r1)
        l.andi  r3,r3,0x16           # hidden, system, folder
        l.sfnei r3,0
        l.bf    skip
        l.addi  r4,r1,130
        l.addi  r5,r0,0
dot:    l.lbz   r3,0(r4)
        l.sfeqi r3,0
        l.bf    ext
        l.sfnei r3,46
        l.bf    nodot
        l.ori   r5,r4,0
nodot:  l.addi  r4,r4,1
        l.j     dot
ext:    l.sfeqi r5,0
        l.bf    skip
        l.lbz   r3,1(r5)
        l.ori   r3,r3,32
        l.sfnei r3,106               # j
        l.bf    skip
        l.lbz   r3,2(r5)
        l.ori   r3,r3,32
        l.sfnei r3,112               # p
        l.bf    skip
        l.lbz   r3,3(r5)
        l.ori   r3,r3,32
        l.sfeqi r3,103               # g
        l.bf    match
        l.sfnei r3,101               # e
        l.bf    skip
match:  l.addi  r18,r18,1
        l.sfeq  r18,r14
        l.bf    hit
skip:   l.addi  r3,r1,16
        l.addi  r4,r1,104
        l.jal   findnext
        l.j     entry
last:   l.addi  r3,r1,16
        l.jal   closedir
        l.sfeqi r14,0
        l.addi  r11,r0,-1
        l.bnf   leave
        l.ori   r11,r18,0
        l.j     leave
hit:    l.addi  r3,r1,16
        l.jal   closedir
        l.addi  r2,r1,117            # short name, if there is one
        l.lbz   r3,0(r2)
        l.sfnei r3,0
        l.bf    path
        l.addi  r2,r1,130
path:   l.addi  r2,r2,-7             # write "AUSMAL/" in front of it
        l.movhi r5,hi(cfg-D)
        l.ori   r5,r5,lo(cfg-D)
        l.addi  r5,r5,16
        l.addi  r6,r0,0
copy:   l.add   r7,r5,r6
        l.lbz   r8,0(r7)
        l.add   r7,r2,r6
        l.sb    0(r7),r8
        l.addi  r6,r6,1
        l.sfnei r6,6
        l.bf    copy
        l.addi  r8,r0,47
        l.sb    6(r2),r8
        l.ori   r3,r2,0
        l.addi  r4,r0,1
        l.jal   fopen
leave:  l.lwz   r9,0(r1)
        l.lwz   r2,4(r1)
        l.lwz   r14,8(r1)
        l.lwz   r18,12(r1)
        l.addi  r1,r1,392
        l.jr    r9
        .balign 4
cfg:    .long   0                    # +0 built-in pages
        .long   0                    # +4 shuffle
        .long   1                    # +8 step
        .long   0                    # +12 start
        .long   0,0,0,0              # +16 folder, +24 pattern, +28 hint page
        .long   0,0                  # +32 primes
                                     # +40 resource numbers
