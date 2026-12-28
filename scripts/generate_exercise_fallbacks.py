"""Eight original, silent DIETEAR visual aids; no third-party footage.
Python/Pillow and ffmpeg. Generates an independent MP4 and WebM for each guide.
The drawings are simplified and do not prescribe pace, load, or range.
"""
import math
import pathlib
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFont

W,H=640,360
FPS,N=15,120
BG,DARK,GREEN,TEAL,SKIN,HAIR,PANTS,SHOES,LINE='#f5fbf4','#224536','#317d58','#629d80','#d8a580','#46342f','#24495c','#29473e','#c4dfc8'
FAR='#55798a'
FONTS='/usr/share/fonts/truetype/dejavu/'
def font(n,b=False): return ImageFont.truetype(FONTS+('DejaVuSans-Bold.ttf' if b else 'DejaVuSans.ttf'),n)
def line(d,pts,fill,width):
    d.line(pts,fill=fill,width=width,joint='curve');r=width/2
    for x,y in pts:d.ellipse((x-r,y-r,x+r,y+r),fill=fill)
def oval(d,x,y,rx,ry,c):d.ellipse((x-rx,y-ry,x+rx,y+ry),fill=c)
def shoe(d,x,y,side=1):d.rounded_rectangle((x-8 if side==1 else x-18,y-5,x+18 if side==1 else x+8,y+6),5,fill=SHOES)
def head(d,x,y,side=True):
    oval(d,x,y,16,19,SKIN); d.pieslice((x-17,y-20,x+17,y+14),180,360,fill=HAIR)
    if side:
        d.polygon([(x+14,y-4),(x+21,y+1),(x+14,y+4)],fill=SKIN);oval(d,x+10,y-2,1.7,1.7,DARK)
    else:
        oval(d,x-5,y-2,1.5,1.5,DARK);oval(d,x+5,y-2,1.5,1.5,DARK)
    d.arc((x-4,y+3,x+4,y+11),0,180,fill='#975d50',width=1)
def side_torso(d,shoulder,hip):
    line(d,[shoulder,hip],GREEN,30);line(d,[hip,(hip[0]+3,hip[1]+4)],PANTS,25)
    dx,dy=shoulder[0]-hip[0],shoulder[1]-hip[1];m=math.hypot(dx,dy);ux,uy=dx/m,dy/m
    neck=(shoulder[0]+ux*11,shoulder[1]+uy*11);line(d,[shoulder,neck],SKIN,10)
    head(d,shoulder[0]+ux*25,shoulder[1]+uy*25)
def front_torso(d,x,y):
    d.rounded_rectangle((x-23,y,x+23,y+55),13,fill=GREEN);d.rounded_rectangle((x-17,y+49,x+17,y+67),6,fill=PANTS)
    line(d,[(x,y-11),(x,y+1)],SKIN,10);head(d,x,y-24,False)
def arm(d,s,e,h,far=False):
    line(d,[s,e],TEAL if far else GREEN,13);line(d,[e,h],'#b78366' if far else SKIN,10)
def leg(d,h,k,a,far=False):
    line(d,[h,k,a],FAR if far else PANTS,15);shoe(d,*a)
def chair(d,seat=244,back=172,left=107,right=198):
    d.rounded_rectangle((left,back,left+13,seat+5),5,fill='#718479')
    d.rounded_rectangle((left,seat,right,seat+9),4,fill='#718479')
    for x in (left+6,right-12):d.rounded_rectangle((x,seat+8,x+8,305),3,fill='#718479')
def front_chair(d,x=182):
    d.rounded_rectangle((x-38,165,x+38,239),8,fill='#b5c5b7')
    d.rounded_rectangle((x-39,237,x+39,249),5,fill='#718479')
    for xx in (x-34,x+25):d.rounded_rectangle((xx,248,xx+9,305),3,fill='#718479')
def base(title,sub,notes):
    im=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(im)
    d.rectangle((0,0,W,8),fill=GREEN);d.text((24,23),'DIETEAR  /  MOVIMIENTO',font=font(13,True),fill=GREEN)
    d.text((24,45),title,font=font(25,True),fill=DARK);d.text((24,79),sub,font=font(13),fill=DARK)
    d.rounded_rectangle((20,105,620,333),18,fill='white',outline=LINE,width=2)
    d.line((42,305,598,305),fill=LINE,width=2)
    d.rounded_rectangle((347,143,598,255),14,fill='#ecf7ef');d.text((365,157),'OBSERVA EL MOVIMIENTO',font=font(12,True),fill=GREEN)
    for i,t in enumerate(notes):
        assert d.textlength(t,font=font(13))<=220,t
        d.text((365,183+i*20),t,font=font(13),fill=DARK)
    d.text((25,341),'Ilustración propia · sin sonido · no marca ritmo ni repeticiones',font=font(11),fill=DARK)
    return im,d
def pulse(t):return (1-math.cos(2*math.pi*t/8))/2
def lerp(a,b,p):return (a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p)
def knee_for(h,a,l1=50,l2=51,forward=True):
    # Position knee at intersection of two approximate limb lengths.
    dx,dy=a[0]-h[0],a[1]-h[1];dist=max(1e-4,min(math.hypot(dx,dy),l1+l2-.001));ux,uy=dx/math.hypot(dx,dy),dy/math.hypot(dx,dy)
    along=(l1*l1-l2*l2+dist*dist)/(2*dist);off=math.sqrt(max(0,l1*l1-along*along))*(1 if forward else -1)
    return(h[0]+ux*along+uy*off,h[1]+uy*along-ux*off)
def seated_legs(d):
    leg(d,(155,235),(196,240),(195,299),True);leg(d,(160,237),(207,241),(209,299))
def shoulder_roll(t):
    im,d=base('Movilidad suave sentada','Vista lateral · mueve los hombros sin forzar',['Apoya ambos pies.','Lleva los hombros atrás.','Vuelve a relajarlos.'])
    chair(d);seated_legs(d)
    p=pulse(t); h=(157,235);s=(159-7*p,180-3*p)
    side_torso(d,(159,180),h);arm(d,s,(165-9*p,209),(183-8*p,233))
    d.line((224,181,194,181),fill=GREEN,width=3);d.polygon([(194,181),(202,175),(202,187)],fill=GREEN);d.text((199,163),'Atrás',font=font(11,True),fill=GREEN)
    return im
def sit_stand(t):
    im,d=base('Sentarse y levantarse','Vista lateral · silla firme que no resbale',['Apoya ambos pies.','Inclínate y sube con control.','Siéntate despacio.'])
    chair(d,left=105,right=190,back=174)
    p=pulse(t);h=lerp((156,235),(205,198.5),p);a=(205,299)
    k=knee_for(h,a)
    leg(d,(h[0]-3,h[1]),(k[0]-5,k[1]+1),(a[0]-8,a[1]),True)
    leg(d,h,k,a);lean=math.sin(math.pi*p)*24
    s=(h[0]+lean,h[1]-48);side_torso(d,s,h)
    arm(d,(s[0]+3,s[1]+10),(s[0]+17,s[1]+33),(s[0]+28+7*p,s[1]+43-12*p))
    return im
def squat(t):
    im,d=base('Sentadilla con peso corporal','Vista lateral · flexión parcial de caderas y rodillas',['Pies firmes en el suelo.','Flexiona hasta donde controles.','Sube despacio, sin rebotes.'])
    p=pulse(t);a=(198,299);h=lerp((198,198.5),(172,223),p);k=knee_for(h,a)
    leg(d,(h[0]-4,h[1]),(k[0]-8,k[1]+1),(a[0]-9,a[1]),True);leg(d,h,k,a)
    s=(h[0]+24*p,h[1]-48);side_torso(d,s,h)
    arm(d,(s[0]+2,s[1]+9),(s[0]+20,s[1]+28),(s[0]+37,s[1]+34-10*p))
    return im
def wall_push(t):
    im,d=base('Flexiones en la pared','Vista lateral · manos en pared firme, cuerpo alineado',['Manos a la altura del pecho.','Dobla los codos con control.','Empuja para volver.'])
    d.rounded_rectangle((278,119,294,305),3,fill='#859c8e');d.line((294,120,294,305),fill='#c4dfc8',width=2)
    a=(153,299);p=pulse(t);s=lerp((199,156),(229,163),p)
    h=lerp(a,s,.48);k=lerp(a,h,.48)
    leg(d,(h[0]-5,h[1]),(k[0]-4,k[1]),(a[0]-8,a[1]),True)
    leg(d,h,k,a);side_torso(d,s,h)
    # The hands stay at the wall; only elbow flexion and body inclination change.
    hand=(273,170);el=(s[0]+(hand[0]-s[0])*.48-3*p,s[1]+12+27*p)
    arm(d,(s[0]+3,s[1]+6),el,hand)
    return im
def heel_raise(t):
    im,d=base('Elevación de talones con apoyo','Vista lateral · apoyo firme y pies estables',['Sujétate a un apoyo firme.','Eleva los talones con calma.','Baja despacio.'])
    d.rounded_rectangle((250,177,291,186),4,fill='#718479');d.rounded_rectangle((270,183,280,305),4,fill='#a0b4a3')
    p=pulse(t);h=(181+2*p,218-12*p);s=(180+2*p,h[1]-53);a=(183,299-12*p);k=lerp(h,a,.52)
    line(d,[(h[0]-4,h[1]),(k[0]-4,k[1]),(a[0]-4,a[1])],FAR,15)
    line(d,[h,k,a],PANTS,15)
    # Forefoot stays on the floor; heel and ankle rise.
    d.polygon([(a[0]-8,a[1]-4),(a[0]+4,a[1]-3),(202,299),(202,305),(178,305-12*p),(a[0]-8,a[1]+5)],fill=SHOES)
    side_torso(d,s,h);arm(d,(s[0]+4,s[1]+9),(217,171-4*p),(254,181))
    return im
def bridge(t):
    im,d=base('Puente de glúteos','Vista lateral · esterilla, rodillas dobladas y pies apoyados',['Apoya hombros y pies.','Eleva la pelvis sin arquear.','Vuelve despacio a la esterilla.'])
    d.rounded_rectangle((59,302,320,311),4,fill='#9dbda9')
    p=pulse(t);s=(126,285);h=lerp((185,287),(183,253),p);a=(270,299);k=lerp((226,250),(229,235),p)
    leg(d,(h[0]-3,h[1]+2),(k[0]-5,k[1]+3),(a[0]-6,a[1]),True);leg(d,h,k,a)
    line(d,[s,h],GREEN,28);line(d,[h,(h[0]+5,h[1])],PANTS,25)
    line(d,[(105,285),s],SKIN,11);oval(d,94,283,20,16,SKIN)
    d.pieslice((74,266,114,299),100,280,fill=HAIR);d.polygon([(96,268),(101,261),(105,269)],fill=SKIN);oval(d,100,272,1.6,1.6,DARK)
    arm(d,(130,287),(157,296),(184,297))
    return im
def ankle(t):
    im,d=base('Movilidad de tobillos sentada','Vista lateral · una pierna sin bloquear la rodilla',['Siéntate con apoyo estable.','Acerca y aleja la punta.','Apoya el pie y cambia de lado.'])
    chair(d);leg(d,(152,235),(192,241),(192,299),True)
    h=(158,235);k=(205,240);a=(239,286);line(d,[h,k,a],PANTS,15)
    # Foot pivots about the ankle; the knee and thigh remain still.
    theta=-.20+0.65*math.cos(2*math.pi*t/8);ux,uy=math.cos(theta),math.sin(theta)
    toe=(a[0]+22*ux,a[1]+22*uy);line(d,[(a[0]-4,a[1]),a,toe],SHOES,11)
    side_torso(d,(156,180),h);arm(d,(157,190),(165,218),(185,233))
    return im
def chest(t):
    im,d=base('Apertura suave del pecho','Vista frontal · sentado, con brazos a altura cómoda',['Pies apoyados, hombros sueltos.','Abre los brazos con suavidad.','Relaja y descansa.'])
    x=182;y=174;p=pulse(t);front_chair(d,x)
    for sign in (-1,1):
        hip=(x+sign*13,236);k=(x+sign*32,248);a=(x+sign*32,299)
        line(d,[hip,k,a],PANTS,15);shoe(d,*a,sign)
    front_torso(d,x,y)
    for sign in (-1,1):
        sh=(x+23*sign,y+10);e=(x+sign*(31+21*p),y+33-9*p);hand=(x+sign*(18+54*p),y+22-11*p)
        arm(d,sh,e,hand)
    return im

DEMOS={'movilidad-sentada':shoulder_roll,'sentarse-levantarse':sit_stand,'sentadilla':squat,'flexion-pared':wall_push,'elevacion-talones':heel_raise,'puente-gluteos':bridge,'tobillos-sentada':ankle,'apertura-pecho':chest}
def main():
    out=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else 'public/exercise-videos');out.mkdir(parents=True,exist_ok=True)
    review=pathlib.Path(sys.argv[2] if len(sys.argv)>2 else 'review');review.mkdir(parents=True,exist_ok=True)
    selection=set(sys.argv[3:]) or set(DEMOS)
    if not selection<=set(DEMOS):raise ValueError('Unknown demonstration')
    for name,draw in DEMOS.items():
        if name not in selection:continue
        mp4=out/(name+'.mp4');webm=out/(name+'.webm')
        cmd=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','medium','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart',str(mp4)]
        proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
        for i in range(N):
            im=draw(i/FPS)
            if i in (0,30,60):im.save(review/(name+'-'+str(i)+'.png'))
            proc.stdin.write(im.tobytes())
        proc.stdin.close();assert proc.wait()==0
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(mp4),'-an','-c:v','libvpx-vp9','-pix_fmt','yuv420p','-crf','35','-b:v','0',str(webm)],check=True)
        print(name,mp4.stat().st_size,webm.stat().st_size,flush=True)
if __name__=='__main__':main()
