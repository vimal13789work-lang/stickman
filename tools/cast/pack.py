# बने चित्र cast/ में और जोड़ की जानकारी js/character/real-data.js में: python3 pack.py <beasts के फ़ोल्डर ...> -- <things का फ़ोल्डर>
import json,sys,os,shutil,glob
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); a=sys.argv[1:]; k=a.index('--'); os.makedirs(R+'/cast/a',exist_ok=True); os.makedirs(R+'/cast/t',exist_ok=True)
def take(ds,j,sub):
    out={}
    for d in ds:
        for n,m in json.load(open(f'{d}/{j}.json')).items():
            f=n.replace('~','-'); shutil.copy(f'{d}/{n}.webp',f'{R}/cast/{sub}/{f}.webp'); out[n]=m
    return out
data={'people':json.load(open(R+'/cast/people.json')),'beasts':take(a[:k],'beasts','a'),'things':take(a[k+1:],'things','t')}
open(R+'/js/character/real-data.js','w').write('// tools/cast/pack.py से बनी फ़ाइल: हर असली जैसे किरदार के टुकड़े कहाँ हैं और जोड़ कहाँ हैं\nconst RealData = '+json.dumps(data,separators=(',',':'))+';\n')
print({k:len(v) for k,v in data.items()})
