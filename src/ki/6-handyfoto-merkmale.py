# Merkmale der FPB-Handyfotos: Ansicht 0 = ganzes Bild (gequetscht wie in der App), 1 = zufaelliger Ausschnitt
import sys,pathlib,numpy as np,onnxruntime as o
from PIL import Image
part,n=int(sys.argv[1]),int(sys.argv[2]); so=o.SessionOptions(); so.intra_op_num_threads=2; s=o.InferenceSession(open('modell.txt').read(),so)
F=sorted(pathlib.Path('fpb').glob('*.jpg'))[part::n]; I=[];A=[];B=[];V=[]
for f in F:
    try: im=Image.open(f); im.draft('RGB',(640,640)); im=im.convert('RGB')
    except Exception: print('kaputt',f.name); continue
    r=np.random.default_rng(len(f.name)*7919+f.stat().st_size%99991); w,h=im.size
    b=np.array([[float(x) for x in l.split()[1:5]] for l in f.with_suffix('.txt').read_text().split('\n') if len(l.split())>5]); x0,y0,x1,y1=(b[:,0]-b[:,2]/2).min(),(b[:,1]-b[:,3]/2).min(),(b[:,0]+b[:,2]/2).max(),(b[:,1]+b[:,3]/2).max()
    for v in range(2):
        c=im if v==0 else im.crop((int(w*max(0,x0)*r.uniform(0,1)),int(h*max(0,y0)*r.uniform(0,1)),int(w*(1-(1-min(1,x1))*r.uniform(0,1))),int(h*(1-(1-min(1,y1))*r.uniform(0,1)))))
        x=np.asarray(c.resize((224,224),Image.BILINEAR),'f')/127.5-1
        if v: x=np.clip(x*r.uniform(.8,1.2)+r.uniform(-.15,.15),-1,1)
        p,a=s.run(['pooler_output','last_hidden_state'],{'pixel_values':x.transpose(2,0,1)[None].astype('f')}); A.append(p[0]); B.append(a[0].mean(0)); I.append(f.stem); V.append(v)
np.savez(f'fpb_{part}.npz',i=np.array(I),a=np.array(A),b=np.array(B),v=np.array(V)); print(part,len(I))
