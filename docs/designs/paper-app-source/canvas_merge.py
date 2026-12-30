"""merge the built canvas.json into the live one, so boards SP moved keep their place: canvas_merge.py live.json"""
import json,sys
P='/tmp/paper-app/out/project/canvas.json';L=json.load(open(sys.argv[1]));M=json.load(open(P));lb,mb=L['boards'],M['boards']
KEEP={'NewCanvas.dc.html'}
for k,b in mb.items():
    if k in KEEP and k in lb:continue
    lb[k]={**lb.get(k,{}),**b}
L['order']=M['order']+[k for k in L['order'] if k not in M['order']]
json.dump(L,open(P,'w'),ensure_ascii=False,indent=1);print(len(lb),len(L['order']))
