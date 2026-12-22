import json,subprocess,sys,os
from concurrent.futures import ThreadPoolExecutor
O='/tmp/paper-app/out';C=json.load(open(O+'/project/canvas.json'))['boards'];dst=sys.argv[1];names=sys.argv[2:] or [k[:-8] for k in C]
os.makedirs(f'{O}/{dst}',exist_ok=True)
CH='chrome-headless-shell'
def f(n):
    b=C[n+'.dc.html'];subprocess.run([CH,'--no-sandbox','--headless','--allow-file-access-from-files','--hide-scrollbars',f'--user-data-dir=/tmp/ch-{n}',f'--screenshot={O}/{dst}/{n}.png',f'--window-size={b["w"]},{b["h"]}',f'file://{O}/local/{n}.html'],capture_output=True)
with ThreadPoolExecutor(4) as e:list(e.map(f,names))
print(len([n for n in names if os.path.exists(f'{O}/{dst}/{n}.png')]))
