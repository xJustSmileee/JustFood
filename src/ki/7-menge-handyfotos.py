import re,json,base64,sys,pathlib,numpy as np
exec(open('menge.py').read().split("c0,c1=")[0].replace("print(","(lambda *a:None)("))
# --- kcal je 100 g der FPB-Klassen (eigene Richtwerte)
NM="achichuk almond apple_juice apple_strudel balqaymaq bauyrsak beef beef_cutlet beefstroganov beet_salad belise_tea beshbarmak black_tea bliny borek borsh bread broccoli buckwheat bukteme bun burger butter caesar_salad capuccino cereal chak_chak cheburek cheese_sticks cheesecake chelpek chicken chicken_in_plum chocolate ciabatta coke compote cottage_cheese croissant cupcake dapanji doner dried_apricot dumpling_with_soup egg fanta fettucini fish_soup french_fries fresh_salad fried_aubergine fried_dumplings fried_lagman funchosa golubcy greek_salad green_tea grilled_vegetables honey hvorost icecream irimshik kazy kefir kespe ketchup khachapuri kirieshki_cheese kirieshki_shashlyk koktal korean_carrot kurt kuyrdak kymyz lemonade lentiil_soup lime lulya_kebab malibu_salad manpar mashed_potato mayonnaise meat_assorty meatball multifruit napoleon naryn nauryz_koje nuggets okroshka olivie_salad onion orama_nan pahlava pie pirojki pistachio pizza plov pod_shuboi pomergranate_juice pop_corn potato quesadilla raisins ramen raspberry_jam rice rice_porridge rollton salad_mushrooms salmon samsa sandwich sausage sausage_in_dough shashlyk_beef shashlyk_chicken shorpa shubat sirne sorpa spinach sprite syrniki taba_nan tea_with_milk tiramisu toast tom_yam tongue_salad tuc udon vinegret walnut water zhal_zhaya zhent".split()
KC=[45,600,46,240,350,330,230,230,160,90,30,180,1,210,280,50,250,35,110,120,290,250,740,170,45,380,420,270,320,320,320,190,170,540,265,42,50,140,400,380,130,210,240,90,145,42,170,50,300,45,120,220,150,110,110,110,1,70,310,450,205,320,350,55,60,110,270,400,400,150,110,280,190,45,40,70,30,230,180,80,105,680,250,200,46,400,170,60,280,50,190,40,280,430,250,270,570,260,190,190,55,450,90,250,300,70,260,130,100,440,150,200,290,240,280,300,220,170,50,60,400,20,25,42,220,260,25,280,280,45,180,480,140,120,650,0,280,450]
assert len(NM)==len(KC)==138; DR={'apple_juice','belise_tea','black_tea','capuccino','coke','compote','fanta','green_tea','kefir','kymyz','lemonade','multifruit','pomergranate_juice','shubat','sprite','tea_with_milk','water','sorpa'}
D2=[np.load(f'fpb_{i}.npz') for i in range(4)]; h=lambda k:np.concatenate([d[k] for d in D2]); fi,fa,fb,fv=map(h,'iabv')
fy=[];fg=[];fd=[]
for i in fi:
    r=[l.split() for l in pathlib.Path(f'fpb/{i}.txt').read_text().split('\n') if len(l.split())>5]; w=np.array([float(x[5]) for x in r]); c=[int(x[0]) for x in r]; k=(w*np.array([KC[j] for j in c])/100).sum(); fy.append([max(k,.01),w.sum()]); fg.append('|'.join(sorted({NM[j] for j in c}))); fd.append(all(NM[j] in DR for j in c))
fy=np.array(fy); fg=np.array(fg); fd=np.array(fd); g0=(~fd)&(fy[:,1]>=15)&(fy[:,1]<=1500)&(fy[:,0]>=10); fi,fa,fb,fv,fy,fg=[x[g0] for x in(fi,fa,fb,fv,fy,fg)]
# Gruppen: Gerichte mit gemeinsamer Zutat bleiben zusammen in einer Falte
par={}
def fnd(x):
    while par.setdefault(x,x)!=x: x=par[x]
    return x
for s in set(fg):
    p=s.split('|')
    if len(p)<=2:
        for x in p: par[fnd(x)]=fnd(p[0])
root=np.array([fnd(s.split('|')[0]) if s.count('|')<2 else 'menue'+s for s in fg]); U=np.unique(root); fold=dict(zip(np.random.default_rng(4).permutation(U),np.arange(len(U))%5)); ff=np.array([fold[r] for r in root])
FX=np.hstack([n(fa),n(fb)]); FY=np.log(fy); NX=np.hstack([n(a),n(b)])
print('Handyfotos',(fv==0).sum(),'Gerichte',len(set(fg)),'Gruppen',len(U),'Median g',np.median(fy[:,1]))
def fit(X,y,w,l):
    w=w/w.mean(); m=(X*w[:,None]).sum(0)/w.sum(); s=np.sqrt((((X-m)**2)*w[:,None]).sum(0)/w.sum())+1e-6; Q=(X-m)/s; ym=(y*w[:,None]).sum(0)/w.sum(); W=np.linalg.solve(Q.T@(Q*w[:,None])+l*np.eye(X.shape[1]),Q.T@((y-ym)*w[:,None])); W=W/s[:,None]; return W,ym-m@W
M0=json.load(open('alt.json')); w0=np.frombuffer(base64.b64decode(M0['w']),'<f4').reshape(2,-1); W0=(w0[:,:-1].T,w0[:,-1])
def sc(P,y,t): 
    p,q=np.exp(P),np.exp(y); e=abs(p-q); return f'{t}: g {e[:,1].sum()/q[:,1].sum():.0%} (Median {np.median(e[:,1]/q[:,1]):.0%}), kcal {e[:,0].sum()/q[:,0].sum():.0%} (Median {np.median(e[:,0]/q[:,0]):.0%})'
nt=te&(v==0); f0=fv==0

r,l=1.,1000
F={}
for L in re.search(r'const RAW = `\n(.*?)\n`',open('data.js',encoding='utf-8').read(),re.S)[1].split('\n')+open('gerichte.txt',encoding='utf-8').read().split('\n'):
    if L: q=L.split('|'); F[q[0]]=(float(q[3].split(',')[0]),float(q[4].split(';')[0].rsplit(':',1)[1]),q[2])
K=json.load(open(sys.argv[2] if len(sys.argv)>2 else 'kin.json')); q=np.frombuffer(base64.b64decode(K['q']),'int8').reshape(-1,768).astype('f'); q=n(q); k=[i for i,x in enumerate(K['id']) if x]
def meta(E): t=[K['id'][k[j]] for j in (n(E)@q[k].T).argmax(1)]; return np.maximum([F[x][0]/100 for x in t],.1),np.array([F[x][1] for x in t]),np.array([F[x][2]=='getraenk' for x in t])
FM,NM_=meta(fa),meta(a)
P=np.zeros_like(FY); PN=np.zeros_like(Y)
for j in range(5):
    t=ff!=j; W,c=fit(np.vstack([NX[tr],FX[t]]),np.vstack([Y[tr],FY[t]]),np.r_[np.full(tr.sum(),1/tr.sum()),np.full(t.sum(),r/t.sum())],l); P[ff==j]=FX[ff==j]@W+c
W,c=fit(np.vstack([NX[tr],FX]),np.vstack([Y[tr],FY]),np.r_[np.full(tr.sum(),1/tr.sum()),np.full(len(FX),r/len(FX))],l); PN=NX@W+c
def app(P,M,mix,al):
    D,T,q_=M; g=np.exp((1-al)*P[:,1]+al*(P[:,0]-np.log(D))); b=T>=200; g=np.exp(mix*np.log(np.clip(g,T*np.where(b,.3,.2),T*np.where(b,2,4)))+(1-mix)*np.log(T)); return np.where(q_,T,g)
def ev(g,M,y,w): k=g*M[0]; e=abs(k-np.exp(y[:,0]))[w].sum()/np.exp(y[:,0])[w].sum(); rr=np.exp(abs(np.log(k)-y[:,0]))[w]; return e,abs(g-np.exp(y[:,1]))[w].sum()/np.exp(y[:,1])[w].sum(),np.median(abs(k/np.exp(y[:,0])-1)[w]),np.quantile(rr,.68),np.mean(abs(k/np.exp(y[:,0])-1)[w]<.3)
s=lambda v:'kcal %.1f%% g %.1f%% Median %.0f%% Spanne68 x%.2f bis30%% %.0f%%'%(100*v[0],100*v[1],100*v[2],v[3],100*v[4])
print('ALT Handy',s(ev(app(FX@W0[0]+W0[1],FM,.8,.7),FM,FY,f0)),'| Kantine',s(ev(app(NX@W0[0]+W0[1],NM_,.8,.7),NM_,Y,nt)))
print('nur uebliche Portion Handy',s(ev(FM[1],FM,FY,f0)))
R=[]
for mix in(.4,.5,.6,.7,.8,.9,1):
    for al in(0,.3,.5,.7,.85): h,k2=ev(app(P,FM,mix,al),FM,FY,f0),ev(app(PN,NM_,mix,al),NM_,Y,nt); R.append((h[0]+h[1]*.5+k2[0]+k2[1]*.5,mix,al,h,k2))
for x in sorted(R,key=lambda x:x[0])[:5]: print(x[1:3],'NEU Handy',s(x[3]),'| Kantine',s(x[4]))
if len(sys.argv)>1:
    mix,al=map(float,sys.argv[3].split(',')); o=dict(M0); o.update(w=base64.b64encode(np.concatenate([np.append(W[:,j],c[j]) for j in range(2)]).astype('<f4').tobytes()).decode(),mix=mix,al=al,r=float(sys.argv[4]),n=int(len(set(I[tr]))+f0.sum())); json.dump(o,open(sys.argv[1],'w'),separators=(',',':')); np.savez('w.npz',P=PN,I=I,v=v,FP=FX@W+c,fi=fi,fv=fv); print('geschrieben',o['n'])
