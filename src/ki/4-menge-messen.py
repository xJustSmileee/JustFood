import numpy as np,csv,json
D=[np.load(f'n5_{i}.npz') for i in range(5)]; g=lambda k:np.concatenate([d[k] for d in D]); I,a,b,v,z=map(g,'iabvz')
M={}
for f in('dish_metadata_cafe1.csv','dish_metadata_cafe2.csv'):
    for r in csv.reader(open(f)):
        try: M[r[0]]=[float(x) for x in r[1:6]]
        except ValueError: pass
rd=lambda f:set(open(f).read().split()); TR=rd('depth_train_ids.txt')|rd('rgb_train_ids.txt'); TE=rd('depth_test_ids.txt')|rd('rgb_test_ids.txt'); TR-=TE
ok=np.array([i in M and 15<=M[i][1]<=1500 and 10<=M[i][0]<=2000 for i in I]); print('Teller',len(set(I)),'nutzbar',len(set(I[ok]))); I,a,b,v,z=[x[ok] for x in(I,a,b,v,z)]
Y=np.log(np.array([[M[i][0],M[i][1]] for i in I])); n=lambda x:x/np.linalg.norm(x,axis=1,keepdims=True)
tr=np.array([i in TR for i in I]); te=np.array([i in TE for i in I]); print('Training',len(set(I[tr])),'Test',len(set(I[te])),'Mittel kcal,g Test',np.exp(Y[te&(v==0)]).mean(0).round())
def rep(nm,P,w):
    t,p=np.exp(Y[w]),np.exp(P); e=abs(p-t); r=np.maximum(p/t,t/p); print(f'{nm}: kcal MAE {e[:,0].mean():.0f} ({e[:,0].sum()/t[:,0].sum():.0%}), Median-Fehler {np.median(e[:,0]/t[:,0]):.0%} | Gramm MAE {e[:,1].mean():.0f} ({e[:,1].sum()/t[:,1].sum():.0%}), Median {np.median(e[:,1]/t[:,1]):.0%}, bis 30% daneben {np.mean(e[:,1]/t[:,1]<.3):.0%}')
def ridge(X,y,l): m,s=X.mean(0),X.std(0)+1e-6; X=(X-m)/s; W=np.linalg.solve(X.T@X+l*np.eye(X.shape[1]),X.T@(y-y.mean(0))); return lambda Q:((Q-m)/s)@W+y.mean(0)
c0,c1=te&(v==0),te&(v>0); med=np.median(Y[tr],0); rep('Immer Mittelwert      ',np.tile(med,(c0.sum(),1)),c0)
gr=np.array([hash(i)%5 for i in map(lambda s:int(s.split('_')[1])//600,I)]) # Gruppen nach Zeit: gleiche Teller bleiben zusammen
for nm,X in(('pool',n(a)),('patch',n(b)),('beide',np.hstack([n(a),n(b)]))):
    L=[]
    for l in(30,100,300,1000,3000,10000): L.append((np.mean([abs(ridge(X[tr&(gr!=k)],Y[tr&(gr!=k)],l)(X[tr&(gr==k)])-Y[tr&(gr==k)]).mean() for k in range(3)]),l))
    l=min(L)[1]; f=ridge(X[tr],Y[tr],l); print(nm,'lambda',l); rep('  fester Abstand      ',f(X[c0]),c0); rep('  wechselnder Abstand ',f(X[c1]),c1)
