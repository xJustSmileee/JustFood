# Deutsche Gerichte: Namensvektor + Anteil aus Bildern. Pruefung mit Fotos anderer Urheber; Gegenprobe mit FPB-Handyfotos
import json,base64,re,sys,numpy as np
K=json.load(open('kin.json')); d=K['d']; q=np.frombuffer(base64.b64decode(K['q']),'int8').reshape(-1,d).astype('f'); n=lambda x:x/np.linalg.norm(x,axis=-1,keepdims=True); q=n(q); ids=[i for i in dict.fromkeys(K['id']) if i]; own=np.array([ids.index(i) if i else -1 for i in K['id']]+[-1]*(len(q)-len(K['id'])))
AUS={int(x) for x in '307 310 147 150 37 38 39 40 42 43 46 318 319 322 323 324 327 328 396 28 29 35 248 249 250 251 252 257 258 366 367 368 369 373 374 270 271 272 279 280 237 203 204 207 208 210 211 212 213 215 217 218 222 224 411 412 414 416 417 419 421 286 155 157 158 159 161 164 167 168 169 170 173 174 175 112 113 114 116 117 118 119 192 193 194 195 177 263 266 48 50 51 52 56 57 58 342 343 344 345 346 347 348 349 350 352 354 362 365 65 66 69 379 380 384 385 399 400 401 402 403 404 405 406 407 408 409 410 84 85 132 133 134 136 137 138 139 141 142 143 96 98 101 103 106 107 126 128 131 330 331 332 333 335 336 337 338 298 423 294'.split()}
z=dict(np.load('wm.npz')); kp=np.array([int(x) not in AUS for x in z['k']]); z={a:b[kp] for a,b in z.items()}; e=n(z['e']); y=np.array([ids.index(i) for i in z['l']]); A=z['a']
D=[np.load(f'fpb_{i}.npz') for i in range(4)]; fi=np.concatenate([x['i'] for x in D]); fe=n(np.concatenate([x['a'] for x in D])); fv=np.concatenate([x['v'] for x in D])
MAP={'pizza':'pizza salamipizza gemuesepizza','burger':'burger chickenburger burgerpommes pulledpork','doner':'doener','cheesecake':'kaesekuchen','tiramisu':'tiramisu','broccoli':'brokkoli','rice':'reis','frenchfries':'pommes','french_fries':'pommes','mashed_potato':'kartoffelpueree','mashedpotato':'kartoffelpueree','croissant':'croissant','cupcake':'cupcake muffin','nuggets':'nuggets','salmon':'lachs','greek_salad':'griechsalat','greeksalad':'griechsalat','caesar_salad':'caesarsalat haehnchensalat','ramen':'ramen','quesadilla':'quesadilla','apple_strudel':'apfelstrudel','applestrudel':'apfelstrudel','pancake':'pfannkuchen pancakes','bliny':'pfannkuchen pancakes','golubcy':'kohlroulade','lentil_soup':'linsensuppe','lentilsoup':'linsensuppe','sandwich':'sandwich clubsandwich','pop_corn':'popcorn','popcorn':'popcorn','walnut':'walnuss','almond':'mandeln','toast':'toast','egg':'ei'}
hs=[];hy=[]
for i,x,v in zip(fi,fe,fv):
    m=re.match(r'(.+?)_(small|average|big)_',i)
    if v==0 and m and m[1] in MAP: hs.append(x); hy.append([ids.index(k) for k in MAP[m[1]].split()])
hs=np.array(hs)
def score(V,X):
    s=X@V.T; T=np.full((len(X),len(ids)),-9.,'f')
    for j,o in enumerate(own):
        if o>=0: T[:,o]=np.maximum(T[:,o],s[:,j])
    return T
def acc(T,Y): r=(-T).argsort(1); return np.mean([r[i,0] in np.atleast_1d(Y[i]) for i in range(len(r))]),np.mean([bool(set(r[i,:3])&set(np.atleast_1d(Y[i]).tolist())) for i in range(len(r))])
def add(V,X,Y,b,sh=2):
    V=V.copy(); mu=np.mean([X[Y==c].mean(0) for c in np.unique(Y)],0)
    for c in np.unique(Y): k=(Y==c).sum(); V[own==c]+=b*(X[Y==c].mean(0)-mu)*k/(k+sh)
    return V
T0=score(q,e); print('Fotos',len(y),'Gerichte',len(set(y)),'Start Top1 %.1f%% Top3 %.1f%%'%tuple(100*v for v in acc(T0,y)),'| Gegenprobe',len(hs),'%.1f%% %.1f%%'%tuple(100*v for v in acc(score(q,hs),hy)))
r=(-T0).argsort(1); print('je Gericht (Top1/Top3 von n):',' '.join(f"{ids[c]}:{int((r[y==c,0]==c).sum())}/{int((r[y==c,:3]==c).any(1).sum())}/{(y==c).sum()}" for c in np.unique(y)))
u,ai=np.unique(A,return_inverse=True)
for b in(0,.1,.2,.25,.3,.4):
    R=[];G=[]
    for s in range(4):
        f=np.random.default_rng(s).integers(0,5,len(u))[ai]; T=np.zeros_like(T0)
        for k in range(5): T[f==k]=score(add(q,e[f!=k],y[f!=k],b),e[f==k])
        R.append(acc(T,y))
    print('Anteil',b,'ungesehene Urheber Top1 %.1f%% Top3 %.1f%%'%tuple(100*np.mean(R,0)),'| Gegenprobe %.1f%% %.1f%%'%tuple(100*v for v in acc(score(add(q,e,y,b),hs),hy)))

if len(sys.argv)>1:
    V=add(q,e,y,float(sys.argv[2])); V=V.astype('f'); V/=np.linalg.norm(V,axis=1,keepdims=True); s=e@q.T; print('Nicht-Essen-Schwelle: abgelehnt alt/neu',np.mean(s[:,own<0].max(1)>s[:,own>=0].max(1)).round(3),end=' '); s=e@V.T; print(np.mean(s[:,own<0].max(1)>s[:,own>=0].max(1)).round(3))
    Q=np.round(V/np.abs(V).max(1,keepdims=True)*127).astype('int8'); o=dict(K); o['q']=base64.b64encode(Q.tobytes()).decode(); json.dump(o,open(sys.argv[1],'w'),separators=(',',':')); Vq=n(Q.astype('f')); print('gespeichert: Gegenprobe %.1f%% %.1f%%'%tuple(100*v for v in acc(score(Vq,hs),hy)))
    W=json.load(open('wm.json',encoding='utf-8')); g=set(z['k'].tolist()); open('bildnachweis.txt','w',encoding='utf-8').write('Fotos deutscher Gerichte von Wikimedia Commons, nur zum Anpassen der Erkennung benutzt (nicht enthalten):\n'+'\n'.join(f'{x[2][5:]} | {" ".join(x[4].split())} | {x[5]}' for x in W if x[0] in g)+'\n')
