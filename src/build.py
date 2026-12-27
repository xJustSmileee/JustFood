import base64,io,json,pathlib
from PIL import Image
R=pathlib.Path(__file__).parent; rd=lambda n:(R/n).read_text(encoding='utf-8')
img={}; g=R/'img'
def enc(im,s,q=80):
    b=io.BytesIO(); im.convert('RGB').resize(s,Image.LANCZOS).save(b,'WEBP',quality=q); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
if (g/'logo.png').exists(): LG=Image.open(g/'logo.png').convert('RGB'); LG=LG.crop((97,80,1157,1140)); img['logo']=enc(LG,(256,256),88)
def clean(c):
    # Reste von Nachbarsymbolen am Rand entfernen, dann eng zuschneiden
    for ax in (1,0):
        m=c.split()[3].point(lambda a:255 if a>40 else 0); L=m.size[ax]
        p=[sum(m.crop((0,i,m.width,i+1) if ax else (i,0,i+1,m.height)).histogram()[255:]) for i in range(L)]
        runs=[]; s=None
        for i,v in enumerate(p+[0]):
            if v and s is None: s=i
            if not v and s is not None: runs.append((s,i,sum(p[s:i]))); s=None
        big=max(r[2] for r in runs); k=[r for r in runs if r[2]>big*.06 or (r[0]>L*.08 and r[1]<L*.92)]
        x,y=k[0][0],k[-1][1]; c=c.crop((0,x,c.width,y) if ax else (x,0,y,c.height))
    return c
n=1
for f in ('rezepte1.png','rezepte2.png','rezepte3.png'):
    if (g/f).exists():
        im=Image.open(g/f); w,h=im.size
        for y in range(3):
            for x in range(3):
                if n<=21:
                    m=w*.006; img[f'r{n}']=enc(im.crop((int(x*w/3+m),int(y*h/3+m),int((x+1)*w/3-m),int((y+1)*h/3-m))),(360,360))
                n+=1
    else: n+=9
# Blatt 4 bis 10: je neun Bilder (r22 bis r84), Feldgrenzen am Farbwechsel des Hintergrunds suchen. Blatt 11: ein Bild (r85)
def cut(im,ax):
    m=im.convert('RGB') if ax else im.convert('RGB').transpose(Image.TRANSPOSE); L=m.height; px=m.resize((180,L)).load(); r=[0]
    cs=[x for x in range(180) if min(abs(x-c) for c in (3,60,120,176))<7]
    for t in (L/3,2*L/3): r.append(max(range(int(t-L*.03),int(t+L*.03)),key=lambda y:sum(abs(px[x,y+3][c]-px[x,y-3][c]) for x in cs for c in range(3))))
    return r+[L]
n=22
for k in range(4,11):
    im=Image.open(g/f'rezepte{k}.webp').convert('RGB'); X,Y=cut(im,0),cut(im,1)
    for y in range(3):
        for x in range(3):
            s=min(X[x+1]-X[x],Y[y+1]-Y[y])-10; cx,cy=(X[x]+X[x+1])//2,(Y[y]+Y[y+1])//2; img[f'r{n}']=enc(im.crop((cx-s//2,cy-s//2,cx+s//2,cy+s//2)),(360,360),72); n+=1
img['r85']=enc(Image.open(g/'rezepte11.webp'),(360,360),72)
for d in ('herbst','mond','zitrus','beere'):
    if (g/f'{d}-a.png').exists():
        im=Image.open(g/f'{d}-a.png'); w=800; img[f'bg-{d}']=enc(im,(w,round(im.height*w/im.width)),80)
    if (g/f'{d}-ic.png').exists():
        im=Image.open(g/f'{d}-ic.png').convert('RGBA'); cw,ch=im.width/4,im.height/3
        for i in range(12):
            c=im.crop((round(i%4*cw),round(i//4*ch),round((i%4+1)*cw),round((i//4+1)*ch))); c=clean(c); s=max(c.size); q=Image.new('RGBA',(s,s),(0,0,0,0)); q.paste(c,((s-c.width)//2,(s-c.height)//2))
            o=io.BytesIO(); q.resize((144,144),Image.LANCZOS).save(o,'WEBP',quality=84); img[f'ic-{d}-{i}']='data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
# Essens-Erkennung: Dateien liegen in docs/ki und werden in die Android-App kopiert
import hashlib,shutil
K=R.parent/'docs'/'ki'; KN=('ort.js','ort-wasm.mjs','ort.wasm','essen.onnx'); KF={n:(K/n).stat().st_size for n in KN}
KV=hashlib.sha256(b''.join(hashlib.sha256((K/n).read_bytes()).digest() for n in KN)).hexdigest()[:8]
AK=R.parent/'JustFood-App/projekt/app/src/main/assets/ki'; AK.mkdir(parents=True,exist_ok=True)
for n in KN+('LIZENZ.txt',): shutil.copyfile(K/n,AK/n)
icon=f'<link rel="icon" href="{img["logo"]}">' if 'logo' in img else ''
js='\n'.join(['const IMG='+json.dumps(img)+';','const KIN='+rd('ki/namen.json')+',KIG='+rd('ki/menge.json')+',KI='+json.dumps({'v':KV,'files':KF})+',MEHR='+json.dumps(chr(10).join('|'.join(l.split('|')[:5]) for l in rd('gerichte.txt').split(chr(10)) if l),ensure_ascii=False)+';',rd('core.js').replace("'use strict';","",1),rd('data.js'),rd('update.js'),rd('app.js'),rd('foto.js')]).replace('</script','<\\/script')
(R.parent/'JustFood.html').write_text(f'''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="app-version" content="1.9.1"><title>JustFood</title>{icon}<style>{rd('style.css')}</style></head>
<body><div id="bg"></div><main id="app"></main><div id="nav"></div><div id="ov"></div><div id="toast" role="status"></div><script>"use strict";
{js}</script></body></html>''',encoding='utf-8')
print('ok',len(img),(R.parent/'JustFood.html').stat().st_size)

# Web-App fuer iPhone (GitHub Pages)
import hashlib
D=R.parent/'docs'; D.mkdir(exist_ok=True)
h=(R.parent/'JustFood.html').read_text(encoding='utf-8')
head='<meta name="robots" content="noindex"><meta name="theme-color" content="#1d0f08"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="JustFood"><meta name="format-detection" content="telephone=no"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png">'
h=h.replace('<title>',head+'<title>',1).replace('</script></body></html>',rd('pwa.js')+'</script></body></html>')
(D/'index.html').write_text(h,encoding='utf-8',newline='\n')
lg=LG
for s in (180,192,512): lg.resize((s,s),Image.LANCZOS).save(D/f'icon-{s}.png')
mf={'name':'JustFood','short_name':'JustFood','lang':'de','start_url':'./','scope':'./','id':'./','display':'standalone','background_color':'#1d0f08','theme_color':'#1d0f08','icons':[{'src':f'icon-{s}.png','sizes':f'{s}x{s}','type':'image/png'} for s in (192,512)]}
(D/'manifest.webmanifest').write_text(json.dumps(mf,ensure_ascii=False,indent=1),encoding='utf-8',newline='\n')
sw=rd('sw.js'); hs=hashlib.sha256((h+sw+json.dumps(mf)).encode()).hexdigest()[:12]
(D/'sw.js').write_text(sw.replace('__HASH__',hs),encoding='utf-8',newline='\n'); (D/'.nojekyll').write_text('')
print('Web-App',hs)
