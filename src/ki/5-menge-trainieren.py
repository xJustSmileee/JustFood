import re,json,base64,sys,numpy as np
exec(open('menge.py').read().split("c0,c1=")[0].replace("print(","(lambda *a:None)("))
X=np.hstack([n(a),n(b)]); m,s=X[tr].mean(0),X[tr].std(0)+1e-6; Q=(X[tr]-m)/s; W=np.linalg.solve(Q.T@Q+1000*np.eye(X.shape[1]),Q.T@(Y[tr]-Y[tr].mean(0))); w=W/s[:,None]; c=Y[tr].mean(0)-m@w; P=X@w+c
F={}
for l in re.search(r'const RAW = `\n(.*?)\n`',open('data.js',encoding='utf-8').read(),re.S)[1].split('\n')+open('gerichte.txt',encoding='utf-8').read().split('\n'):
    if l: q=l.split('|'); F[q[0]]=(float(q[3].split(',')[0]),float(q[4].split(';')[0].rsplit(':',1)[1]),q[2])
K=json.load(open('kin.json')); q=np.frombuffer(base64.b64decode(K['q']),'int8').reshape(-1,768).astype('f'); q/=np.linalg.norm(q,axis=1,keepdims=True); k=[i for i,x in enumerate(K['id']) if x]; S=n(a)@q[k].T; top=[K['id'][k[j]] for j in S.argmax(1)]
D=np.array([F[t][0] for t in top])/100; T=np.array([F[t][1] for t in top]); liq=np.array([F[t][2]=='getraenk' for t in top]); D=np.maximum(D,.1)
t=np.exp(Y[:,0]); 
def app(mix,al,lo,hi): # al: Anteil der direkten Kalorienschaetzung
    g=np.exp((1-al)*P[:,1]+al*(P[:,0]-np.log(D))); return np.where(liq,T,np.exp(mix*np.log(np.clip(g,T*lo,T*hi))+(1-mix)*np.log(T)))
err=lambda g,w:abs(g*D-t)[w].sum()/t[w].sum()
V=tr&(v>0); print('nur uebliche Portion (wie 1.4.0): %.0f%%'%(100*err(T,te)))
R=[(err(app(mi,al,lo,hi),V),mi,al,lo,hi) for mi in(.5,.7,.85,1) for al in(0,.3,.5,.7,.85) for lo,hi in((.4,2.5),(.2,4),(.1,8))]
for r in sorted(R)[:4]: print('Abstimmung',np.round(r,3))
for p in((.8,.7,.2,4),(.7,.5,.2,4),(.85,.7,.2,4),(1,.7,.1,8),(1,.85,.1,8)): g=app(*p); e=np.maximum(g*D/t,t/(g*D))[te]; print(p,'Test kcal %.0f%%, Median %.0f%%, Spanne 68%%: x%.2f'%(100*err(g,te),100*np.median(abs(g*D/t-1)[te]),np.quantile(e,.68)))
# Lernen: Handy zeigt alles groesser/kleiner (Faktor), Nutzer korrigiert N Teller
A=np.where(te&(v==0))[0]
for f in(1,1.4,.7):
    o=[]
    for N in(0,3,10,30):
        z=[]
        for sd in range(20):
            r=np.random.default_rng(sd).permutation(A); L,U=r[:N],r[60:]; g=np.exp(P[:,1])*f; y=np.exp(Y[:,1]); al=np.clip(np.log(y[L]/g[L]),-1.2,1.2).sum()/(N+5); z.append(abs(g[U]*np.exp(al)-y[U]).sum()/y[U].sum())
        o.append('%d Teller: %.0f%%'%(N,100*np.mean(z)))
    print('Abstand-Faktor',f,'Mengenfehler nach',o)
from collections import Counter; print(Counter(np.array(top)[te&(v==0)]).most_common(12))
if len(sys.argv)>1:
    json.dump({'w':base64.b64encode(np.concatenate([np.append(w[:,j],c[j]) for j in range(2)]).astype('<f4').tobytes()).decode(),'n':len(set(I[tr])),'mid':.75,'wid':.04,'h':.02,**json.loads(sys.argv[2])},open(sys.argv[1],'w'),separators=(',',':')); np.savez('w.npz',P=P,I=I,v=v); print('geschrieben')
