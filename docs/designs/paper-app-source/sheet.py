import sys,json
from PIL import Image
# sheet.py srcdir out cols cellw names...
d,o,c,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);N=sys.argv[5:];O='/tmp/paper-app/out/'
I=[Image.open(f'{O}{d}/{n}.png').convert('RGB') for n in N];I=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in I]
R=[I[k:k+c] for k in range(0,len(I),c)];H=[max(i.height for i in r) for r in R]
S=Image.new('RGB',(c*w+(c+1)*8,sum(H)+8*(len(R)+1)),(150,60,60));y=8
for r,h in zip(R,H):
    for k,i in enumerate(r):S.paste(i,(8+k*(w+8),y))
    y+=h+8
S.save(f'{O}{o}.png')
