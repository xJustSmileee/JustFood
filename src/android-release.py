# Veroeffentlicht JustFood.apk als GitHub-Release und schreibt docs/android.json, danach committen und pushen.
# Vorher: APK bauen, Quellcode committen und pushen. Aufruf: python src/android-release.py "Was ist neu"
import hashlib,json,pathlib,re,subprocess,sys
R=pathlib.Path(__file__).parent.parent; T=pathlib.Path('C:/AndroidTools'); REPO='xJustSmileee/JustFood'; KEY='bceded0c72c51ded64a6c78d1c3058fa613d0f8bc2bbcf4a83f0070fbc1d5356'
run=lambda *a:subprocess.run([str(x) for x in a],check=True,capture_output=True,text=True,encoding='utf-8').stdout
apk=R/'JustFood.apk'; B=T/'sdk/build-tools/35.0.0'
m=re.search(r"name='de.privat.justfood' versionCode='(\d+)' versionName='([^']+)'",run(B/'aapt2.exe','dump','badging',apk)); code,ver=int(m[1]),m[2]
assert KEY in run(T/'jdk17/bin/java.exe','-jar',B/'lib/apksigner.jar','verify','--print-certs',apk),'Falscher Schluessel'
assert f'content="{ver}"' in (R/'docs/index.html').read_text(encoding='utf-8'),'docs passt nicht zur APK'
d=apk.read_bytes(); j={'version':ver,'code':code,'url':f'https://github.com/{REPO}/releases/download/v{ver}/JustFood.apk','size':len(d),'sha256':hashlib.sha256(d).hexdigest(),'neu':sys.argv[1]}
print(run(T/'gh/bin/gh.exe','release','create',f'v{ver}',apk,'-R',REPO,'--target','main','--title',f'JustFood {ver}','--notes',sys.argv[1]))
(R/'docs/android.json').write_text(json.dumps(j,ensure_ascii=False,indent=1)+'\n',encoding='utf-8',newline='\n'); print(j)
