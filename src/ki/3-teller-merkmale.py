# Merkmale der Teller: 0 = ganzer Teller, 1-2 = zufaellig naeher/verschoben/gedreht (wie wechselnder Handyabstand)
import sys,pathlib,numpy as np,onnxruntime as o
from PIL import Image
part,n=int(sys.argv[1]),int(sys.argv[2]); so=o.SessionOptions(); so.intra_op_num_threads=2; s=o.InferenceSession(open('modell.txt').read(),so)
F=sorted(pathlib.Path('n5').glob('*.png'))[part::n]; I=[];A=[];B=[];V=[];Z=[]
for f in F:
    try: im=Image.open(f).convert('RGB')
    except Exception as e: print('kaputt',f.name); continue
    r=np.random.default_rng(int(f.stem.split('_')[1])%2**32); w,h=im.size
    for v in range(3):
        if v==0: c=im.crop(((w-h)//2,0,(w+h)//2,h)); z=1.
        else:
            z=r.uniform(.68,1); d=int(h*z); cx=w/2+r.uniform(-1,1)*(h-d)/2; cy=h/2+r.uniform(-1,1)*(h-d)/2; c=im.crop((int(cx-d/2),int(cy-d/2),int(cx+d/2),int(cy+d/2))).rotate(90*int(r.integers(4)))
        x=(np.asarray(c.resize((224,224),Image.BILINEAR),'f')/127.5-1)
        if v: x=np.clip(x*r.uniform(.8,1.2)+r.uniform(-.15,.15),-1,1)
        p,a=s.run(['pooler_output','last_hidden_state'],{'pixel_values':x.transpose(2,0,1)[None].astype('f')}); A.append(p[0]); B.append(a[0].mean(0)); I.append(f.stem); V.append(v); Z.append(z)
np.savez(f'n5_{part}.npz',i=np.array(I),a=np.array(A),b=np.array(B),v=np.array(V),z=np.array(Z)); print(part,len(I))
