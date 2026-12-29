# नई चीज़ें real-data.js में जोड़ना, बाकी को छुए बिना: python3 tools/cast/add.py <things का फ़ोल्डर ...>
import json,sys,os,shutil
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); F=R+'/js/character/real-data.js'; s=open(F,encoding='utf8').read(); i=s.index('{'); d=json.loads(s[i:s.rindex('}')+1])
for f in sys.argv[1:]:
    for n,m in json.load(open(f+'/things.json')).items(): shutil.copy(f'{f}/{n}.webp',f"{R}/cast/t/{n.replace('~','-')}.webp"); d['things'][n]=m
open(F,'w',encoding='utf8').write(s[:i]+json.dumps(d,separators=(',',':'),ensure_ascii=False)+';\n'); print(len(d['things']))
