import json,numpy as np,onnxruntime as o
from tokenizers import Tokenizer
t=Tokenizer.from_file('modell/tokenizer.json').compile(); print(t.encode('this is a photo of apple pie.').ids)
F=[(l.split('|')[0],l.split('|')[1],l.split('|')[5].split(';')) for l in open('gerichte.txt',encoding='utf-8').read().split('\n') if l]+[(l.split('|')[0],l.split('|')[0],l.split('|')[1].split(';')) for l in open('foto-namen.txt',encoding='utf-8').read().split('\n') if l]
NO=['a person','a cat','a dog','a living room','a car','a street','a document with text','a computer screen','a keyboard','an empty plate','a landscape','a plant','furniture','a phone','clothes','a black image','a blurry image','a table']
T=['this is a photo of {}.','a photo of {}, a type of food.','a close-up photo of {} on a plate.']
s=o.InferenceSession('modell/text_int8.onnx'); 
def enc(L):
    out=[]
    for i in range(0,len(L),32):
        ids=[]
        for x in L[i:i+32]:
            q=t.encode(x.lower()).ids[:64]; q=[a for a in q if a!=2]; q=q if q[-1]==1 else q+[1]; ids.append(q[:64]+[0]*(64-len(q[:64])))
        out.append(s.run(['pooler_output'],{'input_ids':np.array(ids,'int64')})[0])
    e=np.concatenate(out); return e/np.linalg.norm(e,axis=1,keepdims=True)
P=[(i,p) for i,(a,b,ps) in enumerate(F) for p in ps]
E=np.stack([enc([k.format(p) for _,p in P]) for k in T]); N=np.stack([enc([k.format(p) for p in NO]) for k in T[:1]])
np.savez('txt.npz',E=E,own=np.array([i for i,_ in P]),N=N); json.dump({'F':F,'NO':NO},open('lab.json','w')); print(E.shape,N.shape)
