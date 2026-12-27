# Prueft die Mengenschaetzung mit und ohne Teller. Merkmale vorher wie in Skript 6 berechnen
import json,re,base64,csv,glob,numpy as np
n=lambda x:x/np.linalg.norm(x,axis=-1,keepdims=True)
F={}
for L in re.search(r'const RAW = `\n(.*?)\n`',open('data.js',encoding='utf-8').read(),re.S)[1].split('\n')+open('gerichte.txt',encoding='utf-8').read().split('\n'):
    if L: q=L.split('|'); F[q[0]]=(float(q[3].split(',')[0]),float(q[4].split(';')[0].rsplit(':',1)[1]),q[2])
K=json.load(open('kin.json')); Q=n(np.frombuffer(base64.b64decode(K['q']),'int8').reshape(-1,768).astype('f')); k=[i for i,x in enumerate(K['id']) if x]
M=json.load(open('menge.json')); w=np.frombuffer(base64.b64decode(M['w']),'<f4').reshape(2,-1)
def load(p): D=[np.load(f) for f in sorted(glob.glob(p+'_?.npz'))]; return np.concatenate([d['i'] for d in D]),np.concatenate([d['a'] for d in D]),np.concatenate([d['b'] for d in D])
def pred(a,b): return np.hstack([n(a),n(b)])@w[:,:-1].T+w[:,-1]
def top(a): return [K['id'][k[j]] for j in (n(a)@Q[k].T).argmax(1)]
def app(P,t,mix,al=.7,typ=None):
    D=np.array([max(.1,F[x][0]/100) for x in t]); T=np.array([F[x][1] for x in t]) if typ is None else typ; g=np.exp((1-al)*P[:,1]+al*(P[:,0]-np.log(D))); b=T>=200; g=np.clip(g,T*np.where(b,.3,.2),T*np.where(b,2,4)); g=np.exp(mix*np.log(g)+(1-mix)*np.log(T)); return np.where([F[x][2]=='getraenk' for x in t],T,g),D
def ev(g,D,y): kc=g*D; e=abs(kc-y[:,0]); r=np.exp(abs(np.log(kc/y[:,0]))); return 'kcal %3.0f%% Median %3.0f%% x%.2f bis30%% %3.0f%% | g %3.0f%% Median %3.0f%% Verh. %.2f'%(100*e.sum()/y[:,0].sum(),100*np.median(e/y[:,0]),np.quantile(r,.68),100*np.mean(e/y[:,0]<.3),100*abs(g-y[:,1]).sum()/y[:,1].sum(),100*np.median(abs(g/y[:,1]-1)),np.median(g/y[:,1]))
G={}
i,a,b=load('sn'); ix={f:j for j,f in enumerate(i)}; A=json.load(open('sna.json')); R=json.load(open('art.json')); lab={j:x for x,l in R.items() for j in l}
for x in 'tsov': 
    l=[j for j in range(len(A)) if lab.get(j,'t')==x and A[j]['f'] in ix]; h=[ix[A[j]['f']] for j in l]; G['Alltag '+x]=(a[h],b[h],np.array([[A[j]['k'],A[j]['g']] for j in l]),[A[j]['d'] for j in l])
O=[o for o in json.load(open('sn.json')) if o['pk']=='1' and not o['drink'] and o['f'] in ix and o['g']>=10 and o['k']>=10]; h=[ix[o['f']] for o in O]; G['Verpackung vorn']=(a[h],b[h],np.array([[o['k'],o['g']] for o in O]),[o['d'] for o in O])
i,a,b=load('sf'); S={r['file_name']:r for r in csv.DictReader(open('sf/metadata.csv'))}; rs=[S[re.split(r'[\\/]',f)[-1]] for f in i]; kp=np.array([bool(r['weight_g']) for r in rs]); a,b=a[kp],b[kp]; rs=[r for r in rs if r['weight_g']]; G['SimpleFood lose']=(a,b,np.array([[float(r['energy_kcal']),float(r['weight_g'])] for r in rs]),[[r['label']] for r in rs])

P_={}
for L in re.search(r'const RAW = `\n(.*?)\n`',open('data.js',encoding='utf-8').read(),re.S)[1].split('\n')+open('gerichte.txt',encoding='utf-8').read().split('\n'):
    if L: q=L.split('|'); P_[q[0]]=q[4].split(';')[0].split(':')[0]
print(collections.Counter(P_.values()).most_common(25)) if 0 else None
import collections; print(collections.Counter(P_.values()).most_common(30))
st=lambda t:np.array([bool(re.match(r'(Stück|Scheibe|Hälfte|Kugel|Filet|Riegel)',P_[x])) or x in('apfel','banane') for x in t])
i,a,b=load('ec'); W={}
for r in csv.DictReader(open('ec/portions.csv')): W[r['id']]=(float(r['calories'] or 0),float(r['weight_g'] or 0))
an=collections.defaultdict(set)
for r in csv.DictReader(open('ec/annotations.csv')): 
    if r['name']!='coin': an[r['file']].add(r['name'])
ids=[re.match(r'([a-z_]+\d+)',re.split(r'[\\/]',f)[-1])[1] for f in i]; kp=np.array([x in W and W[x][1]>0 and W[x][0]>0 and len(an[re.split(r'[\\/]',f)[-1]])==1 for x,f in zip(ids,i)]); G={'ECUST Teller':(a[kp],b[kp],np.array([W[x] for x,q in zip(ids,kp) if q]),[[x] for x,q in zip(ids,kp) if q]),**G}

LO={'apfel','banane','orange','mandarine','birne','pfirsich','pflaume','kiwi','avocado','mango','croissant','brezel'}
su=lambda t:np.array([x.endswith('suppe') or x in('porridge','cornflakes','milchreis','griessbrei','smoothiebowl','pokebowl') for x in t])
wahl={'ECUST Teller':'t','Alltag t':'t','Alltag s':'s','Alltag o':'h','Alltag v':'v','Verpackung vorn':'v','SimpleFood lose':'h'}
def mixneu(t,o): s=st(t); lo=np.array([x in LO for x in t]); return np.where(lo,.3,np.where(s,.5,1.)) if o in('auto','t') else np.full(len(t),1. if o=='s' else .3)
rng=np.random.default_rng(0); alt=[];neu=[];yy=[]
for nm,(a,b,y,d) in G.items():
    t=top(a);P=pred(a,b); g0,D=app(P,t,1.); g1,_=app(P,t,mixneu(t,'auto')); g2,_=app(P,t,mixneu(t,wahl[nm])); ga,_=app(P,t,1. if wahl[nm] in 'ts' else .3)
    print('\n##',nm,len(y)); print('  alt, nichts gewaehlt ',ev(g0,D,y)); print('  NEU, nichts gewaehlt ',ev(g1,D,y)); print('  alt, richtig gewaehlt',ev(ga,D,y)); print('  NEU, richtig gewaehlt',ev(g2,D,y))
    e0,e1=abs(g0*D-y[:,0]),abs(g1*D-y[:,0]); B=[(lambda q:(e1[q].sum()-e0[q].sum())/y[q,0].sum())(rng.integers(0,len(y),len(y))) for _ in range(1000)]; print('  Unterschied kcal-Fehler (90%-Bereich)',np.quantile(B,[.05,.95]).round(3))
    if nm.startswith('Alltag'): alt.append(np.c_[g0*D,g1*D,g2*D,y[:,0]])
X=np.concatenate(alt); print('\nALLTAG gesamt',len(X)); 
for j,l in enumerate(('alt','neu ohne Wahl','neu mit Wahl')): e=abs(X[:,j]-X[:,3]); r=np.exp(abs(np.log(X[:,j]/X[:,3]))); print(l,'%.0f%% Median %.0f%% bis30 %.0f%% x%.2f'%(100*e.sum()/X[:,3].sum(),100*np.median(e/X[:,3]),100*np.mean(e/X[:,3]<.3),np.quantile(r,.68)))
