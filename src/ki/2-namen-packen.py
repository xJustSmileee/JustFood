import json,base64,sys,numpy as np
z=np.load('txt.npz'); J=json.load(open('lab.json')); n=lambda x:x/np.linalg.norm(x,axis=-1,keepdims=True)
E=np.concatenate([n(z['E'].mean(0)),z['N'][0]]); q=np.round(E/np.abs(E).max(1,keepdims=True)*127).astype('int8')
print('Genauigkeit min cos',(n(q.astype('f'))*E).sum(1).min()); json.dump({'d':768,'id':[J['F'][o][0] for o in z['own']],'q':base64.b64encode(q.tobytes()).decode()},open(sys.argv[1],'w'),separators=(',',':'))
