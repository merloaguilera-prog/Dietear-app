"""Original silent educational illustrations for DIETEAR, not a paced routine.
Run in the target output folder. Requires Pillow and FFmpeg.
"""
import math, pathlib, subprocess
from PIL import Image, ImageDraw, ImageFont
W,H=640,360
FPS,N=15,120
BG,DARK,GREEN,TEAL,SKIN,HAIR,PANTS,SHOES,LINE='#f5fbf4','#224536','#317d58','#629d80','#d8a580','#46342f','#24495c','#29473e','#c4dfc8'
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(n,b=False): return ImageFont.truetype(BOLD if b else FONT,n)
def line(d,pts,fill,width):
 d.line(pts,fill=fill,width=width,joint='curve'); r=width/2
 for x,y in pts:d.ellipse((x-r,y-r,x+r,y+r),fill=fill)
def base(title,sub,notes):
 im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im)
 d.rectangle((0,0,W,8),fill=GREEN);d.text((24,23),'DIETEAR  /  MOVIMIENTO',font=font(13,True),fill=GREEN)
 d.text((24,45),title,font=font(25,True),fill=DARK);d.text((24,79),sub,font=font(13),fill=DARK)
 d.rounded_rectangle((20,105,620,333),18,fill='white',outline=LINE,width=2);d.line((42,305,598,305),fill=LINE,width=2)
 d.rounded_rectangle((347,143,598,255),14,fill='#ecf7ef');d.text((365,157),'OBSERVA EL MOVIMIENTO',font=font(12,True),fill=GREEN)
 for i,t in enumerate(notes):d.text((365,183+i*20),t,font=font(14),fill=DARK)
 d.text((25,341),'Ilustración propia · sin sonido · no marca ritmo ni repeticiones',font=font(11),fill=DARK)
 return im,d
def person(d,mode,t):
 # A firm chair, stable trunk and one planted foot throughout the illustration.
 d.rounded_rectangle((117,160,130,243),5,fill='#718479');d.rounded_rectangle((119,238,205,250),4,fill='#718479')
 for x in (125,199):d.rounded_rectangle((x,248,x+8,305),3,fill='#718479')
 hip=(151,234); pulse=(1-math.cos(2*math.pi*t/8))/2
 def leg(knee,ankle,color):
  line(d,[hip,knee,ankle],color,15);x,y=ankle;d.rounded_rectangle((x-9,y-5,x+20,y+6),5,fill=SHOES)
 leg((187,242),(188,299),'#47697a')
 if mode=='knee':
  theta=0.90*pulse; knee=(204,239); ankle=(knee[0]+60*math.sin(theta),knee[1]+60*math.cos(theta))
 else:
  theta=0.34*pulse;knee=(hip[0]+53*math.cos(theta),hip[1]+5-53*math.sin(theta));ankle=(knee[0],knee[1]+60)
 leg(knee,ankle,PANTS)
 line(d,[(148,161),(148,175)],SKIN,11);d.rounded_rectangle((130,169,166,235),15,fill=GREEN);d.rounded_rectangle((134,225,171,242),7,fill=PANTS)
 d.ellipse((130,121,166,165),fill=SKIN);d.pieslice((129,120,168,155),180,360,fill=HAIR);d.polygon([(163,141),(171,146),(163,151)],fill=SKIN);d.ellipse((157,140,160,143),fill=DARK)
 line(d,[(151,180),(157,215)],GREEN,14);line(d,[(157,215),(174,233)],SKIN,10)
def frame(mode,t):
 if mode=='knee': im,d=base('Extensión suave de rodilla sentada','Vista lateral · silla estable sin ruedas',['Estira sin bloquear la rodilla.','Recorrido cómodo.','Vuelve a apoyar con control.'])
 else: im,d=base('Marcha suave en silla','Vista lateral · movimiento de cadera con apoyo',['Eleva un poco una rodilla.','Mantén el tronco estable.','Vuelve a apoyar con control.'])
 person(d,mode,t);return im
for filename,mode in [('rodillas-sentada','knee'),('cadera-sentada','march')]:
 cmd=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','medium','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart',filename+'.mp4']
 p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
 for i in range(N):
  im=frame(mode,i/FPS)
  if i in (0,60):im.save(f'{filename}-{i}.png')
  p.stdin.write(im.tobytes())
 p.stdin.close();assert p.wait()==0
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i',filename+'.mp4','-an','-c:v','libvpx-vp9','-pix_fmt','yuv420p','-crf','35','-b:v','0',filename+'.webm'],check=True)
 print(filename, pathlib.Path(filename+'.mp4').stat().st_size,pathlib.Path(filename+'.webm').stat().st_size)
