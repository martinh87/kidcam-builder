"""Generates src/maze.js: assembles tests/maze.s and draws the start and goal pictures (needs Pillow). Run: python3 tools/make-maze.py"""
import re,os
from PIL import Image,ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
FILE=0x511e8;BASE=FILE-0x2e00+0x2000000

# --- pictures, 24 x 24 dots, one bit per dot, the lowest bit is on the left
Z=16;N=24
class C:
    def __init__(s):s.i=Image.new('L',(N*Z,N*Z),255);s.d=ImageDraw.Draw(s.i)
    def e(s,x,y,rx,ry,f=0):s.d.ellipse([(x-rx)*Z,(y-ry)*Z,(x+rx)*Z,(y+ry)*Z],fill=0 if f==0 else 255)
    def o(s,x,y,rx,ry,w=1.2):s.e(x,y,rx,ry);s.e(x,y,rx-w,ry-w,1)      # outline
    def p(s,*q,f=0):s.d.polygon([(a*Z,b*Z) for a,b in q],fill=0 if f==0 else 255)
    def l(s,*q,w=1.2,f=0):
        s.d.line([(a*Z,b*Z) for a,b in q],fill=0 if f==0 else 255,width=int(w*Z),joint='curve')
        for a,b in q:s.e(a,b,w/2,w/2,f)
    def r(s,x0,y0,x1,y1,f=0):s.d.rectangle([x0*Z,y0*Z,x1*Z-1,y1*Z-1],fill=0 if f==0 else 255)
    def out(s):
        t=s.i.resize((N,N),Image.BOX).load();return [''.join('#' if t[x,y]<128 else '.' for x in range(N)) for y in range(N)]
def penguin(c):
    c.e(12,12,7.5,11);c.e(12,14.5,5,7.5,1);c.e(9.6,8,2.6,3,1);c.e(14.4,8,2.6,3,1)
    c.r(9,7,11,9);c.r(13,7,15,9);c.p((10,10),(14,10),(12,13));c.p((5,11),(1.5,17),(5.5,16));c.p((19,11),(22.5,17),(18.5,16));c.e(8.5,22.3,3,1.3);c.e(15.5,22.3,3,1.3)
def fish(c):
    c.e(10,12,9,6.5);c.p((17,12),(23,6),(23,18));c.p((8,7),(13,3),(14,8));c.e(5.5,10.5,1.7,1.7,1);c.r(5,10,6,11);c.l((9.5,7.5),(11,12),(9.5,16.5),w=1,f=1);c.l((13,9),(14,12),(13,15),w=1,f=1)
def dog(c):
    c.o(12,12,8,9.5);c.e(4.3,11,3,7);c.e(19.7,11,3,7);c.r(8,9,10,12);c.r(14,9,16,12);c.e(12,14.5,2.6,1.8);c.l((12,16),(12,18),w=1);c.l((8.5,17),(10,18.5),(12,18),(14,18.5),(15.5,17),w=1);c.e(12,20,1.4,1.6)
def bone(c):
    for x,y in((4.5,15.5),(8.5,19.5),(15.5,4.5),(19.5,8.5)):c.e(x,y,3.6,3.6)
    c.l((7,17),(17,7),w=5.6)
    for x,y in((4.5,15.5),(8.5,19.5),(15.5,4.5),(19.5,8.5)):c.e(x,y,2.4,2.4,1)
    c.l((7,17),(17,7),w=3.2,f=1)
def cat(c):
    c.p((3,1),(3,12),(11,5));c.p((21,1),(21,12),(13,5));c.e(12,13.5,9.5,8.5);c.e(12,13.5,8.3,7.3,1);c.p((4.6,4),(4.6,8),(7.6,6),f=1);c.p((19.4,4),(19.4,8),(16.4,6),f=1)
    c.e(8,12,1.4,1.9);c.e(16,12,1.4,1.9);c.p((10.5,14.5),(13.5,14.5),(12,16.3));c.l((9,17.5),(10.5,18.5),(12,17),(13.5,18.5),(15,17.5),w=1)
    c.l((0.5,14.5),(5.5,15.5),w=1);c.l((0.5,18.5),(5.5,17.5),w=1);c.l((23.5,14.5),(18.5,15.5),w=1);c.l((23.5,18.5),(18.5,17.5),w=1)
def mouse(c):
    c.e(10.5,15,8.5,6);c.e(10.5,15,7.2,4.7,1);c.p((15,10),(23.5,17.5),(14,20.8));c.p((14.6,12),(20.8,17.2),(13.5,19.4),f=1);c.r(10,12,15,19,1);c.o(12,8.5,4,4);c.r(17,14,19,16);c.e(22.3,17.3,1.4,1.4);c.l((3,17),(1,15),(1,11),(3.5,8.5),(2,5),w=1.2);c.r(6,20,10,22);c.r(14,20,18,22)
def rabbit(c):
    c.o(8,6,2.8,6);c.o(16,6,2.8,6);c.e(12,15.5,8,7.5);c.e(12,15.5,6.8,6.3,1);c.r(8,13,10,16);c.r(14,13,16,16);c.p((10.8,16.5),(13.2,16.5),(12,18));c.l((12,18),(12,19.5),w=1);c.r(11,19,13,21)
def carrot(c):
    c.p((8,8),(16,16),(1,23));c.e(12,12,5.4,5.4);c.l((14,10),(17,2),w=2);c.l((14,10),(20,5),w=2);c.l((14,10),(22,9),w=2);c.l((7.5,11.5),(10.5,13.5),w=1,f=1);c.l((9,17.5),(11.5,16.5),w=1,f=1);c.l((5.5,16),(7.5,17.5),w=1,f=1)
def monkey(c):
    c.o(3.8,11,3.3,3.8);c.o(20.2,11,3.3,3.8);c.e(12,12,8.5,10);c.e(8.9,10,3.4,3.6,1);c.e(15.1,10,3.4,3.6,1);c.e(12,16.5,6.2,4.2,1);c.r(8,9,10,12);c.r(14,9,16,12);c.r(10,14,11,15);c.r(13,14,14,15);c.l((8.5,17),(10.5,18.5),(13.5,18.5),(15.5,17),w=1)
def banana(c):
    q=[(16.5,2),(20,1.5),(20.5,5),(22,9),(21,15),(16.5,20),(10,22.3),(4,21.5),(1.5,18.5),(3,17),(9,16.5),(13.5,13.5),(16,9.5),(16.8,5.5)]
    c.p(*q);c.p((18,6),(19.2,6),(20.4,9.5),(19.4,14.3),(15.6,18.5),(9.8,20.8),(4.8,20.2),(3.6,18.8),(9.5,18),(14.6,14.8),(17.4,10));c.p((18,6),(19.2,6),(20.4,9.5),(19.4,14.3),(15.6,18.5),(9.8,20.8),(4.8,20.2),(3.6,18.6),(9.5,18),(14.6,14.8),(17.4,10),f=1);c.l((18.8,9),(17.5,13.5),(13.5,17.3),(9,19.2),w=1)
def bee(c):
    c.o(9,6,3.8,5);c.o(16,6,3.8,5);c.e(12.5,15,9,6.5);c.e(12.5,15,7.8,5.3,1);c.p((3.5,13),(0.5,15),(3.5,17))
    c.r(7,10,9.4,20);c.r(12,9,14.4,21);c.e(18.3,13.5,1.1,1.3);c.l((19,9.5),(21.5,6),w=1);c.l((17.8,17),(19.5,16.5),w=1)
def flower(c):
    import math
    for k in range(6):
        a=math.pi/3*k+.52;c.o(12+4.9*math.cos(a),8.2+4.9*math.sin(a),3.4,3.4)
    c.e(12,8.2,3.2,3.2);c.l((12,15),(12,23),w=1.6);c.e(8,20,3.6,1.8);c.e(16,18.5,3.6,1.8)
def rocket(c):
    c.p((12,0),(17,7),(17,18),(7,18),(7,7));c.p((12,2.4),(15.6,7.6),(15.6,16.6),(8.4,16.6),(8.4,7.6),f=1);c.e(12,9.5,2.6,2.6);c.e(12,9.5,1.3,1.3,1);c.p((7,12),(2.5,20),(7,18));c.p((17,12),(21.5,20),(17,18));c.p((9,19),(15,19),(12,24));c.r(8,14,16,15)
def moon(c):
    c.e(10.5,13,9.5,10);c.e(15,10.5,8.5,9,1)
    import math
    q=[]
    for k in range(10):
        a=-math.pi/2+k*math.pi/5;r=5.4 if k%2==0 else 2.3;q.append((17.5+r*math.cos(a),8.5+r*math.sin(a)))
    c.p(*q);c.r(19,18,21,20)
def car(c):
    c.p((5,11),(8,5),(16,5),(19.5,11));c.p((7,11),(9,6.6),(11.3,6.6),(11.3,11),f=1);c.p((12.8,11),(12.8,6.6),(15.2,6.6),(17.4,11),f=1);c.r(1,11,23,17);c.e(6.5,17.5,3.8,3.8,1);c.e(17.5,17.5,3.8,3.8,1);c.e(6.5,17.5,3,3);c.e(17.5,17.5,3,3);c.e(6.5,17.5,1,1,1);c.e(17.5,17.5,1,1,1);c.r(20,12,22,14,1)
def house(c):
    c.p((12,1),(23.5,12),(0.5,12));c.p((12,3.6),(19.6,10.8),(4.4,10.8),f=1);c.r(3,11,21,23);c.r(4.3,12.2,19.7,21.8,1);c.r(13,14,18,23);c.r(16,18,17,19,1);c.r(6,14,11,19);c.r(7,15,8,16,1);c.r(9,15,10,16,1);c.r(7,17,8,18,1);c.r(9,17,10,18,1);c.r(17,2,19.3,8);c.e(12,8,1.6,1.6)
pairs=[(penguin,fish),(dog,bone),(cat,mouse),(rabbit,carrot),(monkey,banana),(bee,flower),(rocket,moon),(car,house)]
bits=b''
for f in [f for p in pairs for f in p]:
    c=C();f(c);bits+=b''.join(sum(1<<i for i,x in enumerate(row) if x=='#').to_bytes(3,'little') for row in c.out())
pictures=bits;assert len(pictures)==len(pairs)*2*72 and len(pairs)==8

# a filled star and its outline, for the level
from math import sin,cos,pi
def star(k):return[(12*8+k*8*(1 if i%2==0 else .45)*sin(i*pi/5),12.6*8-k*8*(1 if i%2==0 else .45)*cos(i*pi/5)) for i in range(10)]
def starbits(outline):
    im=Image.new('L',(192,192));d=ImageDraw.Draw(im);d.polygon(star(11.5),fill=255)
    if outline:d.polygon(star(7.6),fill=0)
    im=im.resize((24,24),Image.BOX)
    return b''.join(sum(1<<x for x in range(24) if im.getpixel((x,y))>127).to_bytes(3,'little') for y in range(24))
stars=starbits(0)+starbits(1)

# --- assembler for the few instructions that are used
sym={};L=[];pc=BASE
for l in open('tests/maze.s'):
    l=l.split('#')[0].strip()
    m=re.match(r'\.equ (\w+),\s*(\S+)',l)
    if m:sym[m[1]]=int(m[2],0);continue
    m=re.match(r'(\w+):\s*(.*)',l)
    if m:assert m[1] not in sym,m[1];sym[m[1]]=pc;l=m[2];lab=m[1]
    if not l:continue
    if l in('.bits','.stars'):
        by=pictures if l=='.bits' else stars
        for i in range(0,len(by),4):L.append((pc,'.long',[str(int.from_bytes(by[i:i+4],'little'))]));pc+=4
    elif l.startswith('.long'):
        for x in l[5:].split(','):L.append((pc,'.long',[x.strip()]));pc+=4
    else:
        op,*a=l.split(None,1);L.append((pc,op[2:],[x.strip() for x in a[0].split(',')]));pc+=4
R=lambda x:int(re.fullmatch(r'r(\d+)',x)[1])
def val(x):
    m=re.match(r'(hi|lo)\((\w+)\)',x)
    if m:v=sym[m[2]];return v>>16 if m[1]=='hi' else v&0xffff
    return sym[x] if x in sym else int(x,0)
def s16(x):
    v=val(x);assert -32768<=v<=32767,x;return v&0xffff
def u16(x):
    v=val(x);assert 0<=v<=65535,x;return v
def mem(x):
    m=re.fullmatch(r'(-?\d+)\((r\d+)\)',x);return int(m[1])&0xffff,R(m[2])
SF=dict(eq=0,ne=1,gtu=2,geu=3,ltu=4,leu=5,gts=10,ges=11,lts=12,les=13)
ALU={'add':0,'sub':2,'and':3,'or':4,'mul':0x306,'divu':0x30a}
out=[]
for pc,op,a in L:
    if op=='.long':w=val(a[0])&0xffffffff
    elif op in('j','jal','bnf','bf'):w={'j':0,'jal':1,'bnf':3,'bf':4}[op]<<26|((val(a[0])-pc)//4&0x3ffffff)
    elif op=='jr':w=0x11<<26|R(a[0])<<11
    elif op=='movhi':w=6<<26|R(a[0])<<21|u16(a[1])
    elif op in('lwz','lbz','lhz'):i,r=mem(a[1]);w={'lwz':0x21,'lbz':0x23,'lhz':0x25}[op]<<26|R(a[0])<<21|r<<16|i
    elif op in('sw','sb','sh'):i,r=mem(a[0]);w={'sw':0x35,'sb':0x36,'sh':0x37}[op]<<26|(i>>11)<<21|r<<16|R(a[1])<<11|i&0x7ff
    elif op=='addi':w=0x27<<26|R(a[0])<<21|R(a[1])<<16|s16(a[2])
    elif op in('andi','ori'):w={'andi':0x29,'ori':0x2a}[op]<<26|R(a[0])<<21|R(a[1])<<16|u16(a[2])
    elif op in('slli','srli'):w=0x2e<<26|R(a[0])<<21|R(a[1])<<16|{'slli':0,'srli':0x40}[op]|int(a[2])
    elif op in ALU:w=0x38<<26|R(a[0])<<21|R(a[1])<<16|R(a[2])<<11|ALU[op]
    elif op.startswith('sf') and op.endswith('i'):w=0x2f<<26|SF[op[2:-1]]<<21|R(a[0])<<16|s16(a[1])
    elif op.startswith('sf'):w=0x39<<26|SF[op[2:]]<<21|R(a[0])<<16|R(a[1])<<11
    else:raise SystemExit(op)
    out.append(w)
assert FILE+4*len(out)<=0x522e0
at=lambda n:hex(sym[n]-BASE+FILE)
rows='\n'.join('      '+' '.join(f'0x{w:08x},' for w in out[i:i+8]) for i in range(0,len(out),8))
js=open('tools/maze-template.js',encoding='utf8').read()
js=js.replace('/*PATCH*/',rows)
for n in('hook','open','close','levels','pics','stars'):js=js.replace(f'/*{n}*/',str(at(n)))
open('src/maze.js','w',encoding='utf8',newline='\n').write(js)
print(len(out),'words, up to',hex(FILE+4*len(out)))
