"""Invented sample picture in the style of a silver-stained slide. Not real data."""
import numpy as np
from PIL import Image,ImageFilter
R=np.random.default_rng(7);W,H=1560,1050
ink=Image.open('/tmp/paper-app/tmp/ink.png').convert('L');m=Image.eval(ink,lambda v:255-v)
B=lambda im,r:im.filter(ImageFilter.GaussianBlur(r))
A=lambda im:np.asarray(im,dtype=np.float32)/255
def low(cell,seed):
    r=np.random.default_rng(seed);s=(r.random((H//cell+2,W//cell+2))*255).astype('uint8')
    return A(Image.fromarray(s).resize((W,H),Image.BICUBIC))
def grain(r,seed):
    s=(np.random.default_rng(seed).random((H,W))*255).astype('uint8');g=A(B(Image.fromarray(s),r));return (g-g.mean())/g.std()
# spines: specks hugging the edge of thin branches
halo=A(B(m,3.2));sp=((halo>.07)&(halo<.30)&(grain(1.6,3)>1.75)).astype('uint8')*255
core=np.maximum(A(B(m,1.3)),A(B(Image.fromarray(sp),1.1))*1.1)
d=np.clip(core*1.15,0,1)*(.74+.26*low(60,4))+.22*A(B(m,9))
# other cells, out of focus
def ghost(sc,rot,dx,dy,blur,k,flip=False):
    g=m.transpose(Image.FLIP_LEFT_RIGHT) if flip else m
    g=g.resize((int(W*sc),int(H*sc))).rotate(rot,expand=False);c=Image.new('L',(W,H));c.paste(g,(dx,dy));return A(B(c,blur))*k
d+=ghost(.62,8,-330,250,7,.75)+ghost(.7,-6,980,-60,9,.8,True)+ghost(.5,14,900,640,5,.6)+ghost(.45,-10,-120,-170,11,.8,True)
d+=np.clip(grain(1.3,9)-2.9,0,1)*.5
d=np.clip(d,0,1)[...,None]
bg=np.stack([232+0*halo,205+0*halo,152+0*halo],-1)
bg+=((low(190,1)-.5)*26+(low(60,2)-.5)*12+grain(.7,5)*3.2+grain(2.5,6)*2.4)[...,None]
yy,xx=np.mgrid[0:H,0:W];v=((xx/W-.5)**2+(yy/H-.5)**2)[...,None];bg*=1-.42*v
dark=np.array([40,22,14],dtype=np.float32);mid=np.array([150,92,44],dtype=np.float32)
c=bg*(1-d)**1.5+mid*(1.6*d*(1-d))*.9+dark*d**1.1
Image.fromarray(np.clip(c,0,255).astype('uint8')).save('/tmp/paper-app/art/micro.jpg',quality=86)
