"""Original DIETEAR visual aids; run in a scratch directory with Pillow and FFmpeg.
Generate the alternate WebM with ffmpeg -i <file>.mp4 -an -c:v libvpx-vp9 -crf 35 -b:v 0 <file>.webm.
No external images, sound or video are used.
"""
import math, pathlib, subprocess
from PIL import Image,ImageDraw,ImageFont
W,H=640,360
FPS=15; N=120
BG='#f5fbf4'; DARK='#224536'; GREEN='#317d58'; TEAL='#629d80'; SKIN='#d8a580'; HAIR='#46342f'; PANTS='#24495c'; SHOES='#29473e'; GOLD='#b47b28'; LINE='#c4dfc8'
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(n,b=False):return ImageFont.truetype(BOLD if b else FONT,n)
def line(d,pts,fill,width):
 d.line(pts,fill=fill,width=width,joint='curve');r=width/2
 for x,y in pts:d.ellipse((x-r,y-r,x+r,y+r),fill=fill)
def ellipse(d,x,y,rx,ry,c):d.ellipse((x-rx,y-ry,x+rx,y+ry),fill=c)
def shoe(d,x,y,side=1):d.rounded_rectangle((x-9 if side==1 else x-19,y-5,x+19 if side==1 else x+9,y+6),6,fill=SHOES)
def head(d,x,y,side=False):
 ellipse(d,x,y,18,22,SKIN); d.pieslice((x-19,y-23,x+19,y+13),180,360,fill=HAIR)
 if side:
  d.polygon([(x+15,y-4),(x+24,y+1),(x+15,y+5)],fill=SKIN);ellipse(d,x+11,y-3,1.8,1.8,DARK)
 else:
  ellipse(d,x-6,y-2,1.5,1.5,DARK);ellipse(d,x+6,y-2,1.5,1.5,DARK)
 d.arc((x-5,y+4,x+5,y+13),10,170,fill='#975d50',width=1)
def torso(d,x,y,side=False):
 line(d,[(x,y-15),(x,y+3)],SKIN,11)
 if side:d.rounded_rectangle((x-18,y,x+18,y+66),15,fill=GREEN)
 else:d.polygon([(x-26,y+4),(x+26,y+4),(x+18,y+65),(x-18,y+65)],fill=GREEN);d.rounded_rectangle((x-25,y,x+25,y+21),10,fill=GREEN)
 d.rounded_rectangle((x-17,y+57,x+17,y+75),7,fill=PANTS)
def leg(d,hip,knee,ankle,far=False,side=1):
 line(d,[hip,knee,ankle], '#47697a' if far else PANTS,15);shoe(d,*ankle,side)
def arm(d,shoulder,elbow,hand,far=False):
 line(d,[shoulder,elbow],TEAL if far else GREEN,14);line(d,[elbow,hand], '#b78366' if far else SKIN,10)
def base(title,sub):
 im=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(im)
 d.rectangle((0,0,W,8),fill=GREEN); d.text((24,23),'DIETEAR  /  MOVIMIENTO',font=font(13,True),fill=GREEN)
 d.text((24,45),title,font=font(25,True),fill=DARK)
 d.text((24,79),sub,font=font(13),fill=DARK)
 d.rounded_rectangle((20,105,620,333),radius=18,fill='#ffffff',outline=LINE,width=2)
 d.line((42,305,598,305),fill=LINE,width=2)
 return im,d
def note(d,s):
 d.rounded_rectangle((347,143,598,255),14,fill='#ecf7ef')
 d.text((365,157),'OBSERVA EL MOVIMIENTO',font=font(12,True),fill=GREEN)
 for i,t in enumerate(s):d.text((365,183+i*20),t,font=font(14),fill=DARK)
 d.text((25,341),'Ilustración propia · sin sonido · no marca ritmo ni repeticiones',font=font(11),fill=DARK)
def draw_walk(t):
 im,d=base('Paseo a tu ritmo','Vista lateral · ejemplo ilustrado de una marcha cómoda')
 # Two alternating kinematic legs, one planted at a time; floor line at 305.
 x=174+28*math.sin(2*math.pi*t/8); phase=2*math.pi*t/2.5; y=173+2*(1-math.cos(2*phase)); hip=(x,y+70)
 def motion(p):
  a=math.sin(p); ankle=(x+33*a,298-14*max(0,math.cos(p))); knee=((x+ankle[0])/2+7*max(0,math.cos(p)),(hip[1]+ankle[1])/2);return knee,ankle
 for off,far in [(math.pi,True),(0,False)]:
  a=math.sin(phase+off);sh=(x,y+12);el=(x-17*a,y+42);hand=(x-25*a,y+66);arm(d,sh,el,hand,far)
  k,ank=motion(phase+off);leg(d,hip,k,ank,far,1)
 torso(d,x,y,True);head(d,x,y-24,True)
 # Near arm stays visible on top of torso.
 a=math.sin(phase);arm(d,(x,y+12),(x-17*a,y+42),(x-25*a,y+66))
 note(d,['Recorrido llano y libre.','Avanza con comodidad.','Haz pausas cuando quieras.']);return im
def draw_lateral(t):
 im,d=base('Paso lateral con apoyo','Vista frontal · desplazamiento corto junto a un apoyo firme')
 # A continuous rail, and one hand remains visibly at support level.
 d.rounded_rectangle((59,193,319,204),5,fill='#8b9b8c');d.rectangle((69,204,77,305),fill='#b0beb0');d.rectangle((301,204,309,305),fill='#b0beb0')
 phase=t/2; seq=[(0,0),(0,36),(36,36),(0,36),(0,0)]; u=(t/2)%4; i=int(u); v=u-i; v=v*v*(3-2*v)
 l=seq[i][0]+(seq[i+1][0]-seq[i][0])*v;r=seq[i][1]+(seq[i+1][1]-seq[i][1])*v
 lf=142+l;rf=178+r;x=(lf+rf)/2; y=164; hipy=235
 lift=10*math.sin(math.pi*v)
 ll=lift if seq[i][0]!=seq[i+1][0] else 0;rl=lift if seq[i][1]!=seq[i+1][1] else 0
 leg(d,(x-12,hipy),((x-12+lf)/2,266-ll/2),(lf,299-ll),False,-1);leg(d,(x+12,hipy),((x+12+rf)/2,266-rl/2),(rf,299-rl))
 torso(d,x,y);head(d,x,y-25)
 arm(d,(x-23,y+11),(x-39,y+30),(x-58,195));arm(d,(x+23,y+11),(x+39,y+30),(x+57,195))
 note(d,['Conserva el apoyo.','Da un paso corto al lado.','Acerca el otro pie sin cruzar.']);return im
def draw_mountain(t):
 im,d=base('Postura de la montaña','Vista frontal · postura de yoga, sin forzar')
 x=185;y=165;hipy=236
 for h,a,side in [(x-12,x-23,-1),(x+12,x+23,1)]:leg(d,(h,hipy),((h+a)/2,267),(a,299),False,side)
 torso(d,x,y);head(d,x,y-25)
 arm(d,(x-23,y+11),(x-31,y+48),(x-31,y+77));arm(d,(x+23,y+11),(x+31,y+48),(x+31,y+77))
 # Soft pulse graphic around chest, not moving the body or indicating a breathing cadence.
 ellipse(d,x,y+34,3,3,'#d7e9bc')
 note(d,['Peso repartido en los pies.','Brazos sueltos a los lados.','Respira con normalidad.']);return im
def draw_band(t):
 im,d=base('Flexión de codos con banda','Vista lateral · banda bajo los pies, codo cerca del cuerpo')
 x=180; y=165; hip=(x,y+70); ankle=(x+4,299); knee=(x+2,267)
 # View from side: forearm moves forward and upward in the elbow's natural plane.
 p=(1-math.cos(2*math.pi*t/4))/2; angle=p*2.15
 el=(x+1,y+46); hand=(el[0]+37*math.sin(angle),el[1]+37*math.cos(angle))
 d.line([hand,(ankle[0]+6,299)],fill=GOLD,width=4)
 leg(d,hip,knee,ankle,False,1);torso(d,x,y,True);head(d,x,y-25,True)
 arm(d,(x,y+10),el,hand)
 note(d,['Comprueba que no resbale.','Codo cerca del cuerpo.','Baja la mano con control.']);return im
for filename,fn in [('paseo-comodo',draw_walk),('paso-lateral',draw_lateral),('montana',draw_mountain),('flexion-codos-banda',draw_band)]:
 cmd=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','medium','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart',filename+'.mp4']
 p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
 for i in range(N):
  im=fn(i/FPS)
  if i in (0,30,45): im.save(f'{filename}-{i}.png')
  p.stdin.write(im.tobytes())
 p.stdin.close();assert p.wait()==0
 print(filename,pathlib.Path(filename+'.mp4').stat().st_size)
