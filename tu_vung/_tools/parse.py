import subprocess,re,os,json,glob,collections
files=sorted(glob.glob('/mnt/user-data/uploads/pdf/*/*.pdf'))
ENT=re.compile(r'^\s*([^,\n]{1,70}?)\s*,\s*(?=/|\()')
raw=[]; bad=[]
for f in files:
    name=os.path.basename(f)
    m=re.search(r'day_(\d+)(?: (\d+))?[-_](\d+)\.pdf$',name,re.I)
    if not m: print('??',name); continue
    d1,d2,mon=int(m.group(1)),m.group(2),int(m.group(3))
    txt=subprocess.run(['pdftotext','-enc','UTF-8',f,'-'],capture_output=True,text=True).stdout
    lines=[l.rstrip() for l in txt.replace('\f','\n').split('\n')]
    cur=None
    for l in lines:
        if not l.strip(): continue
        if ENT.match(l):
            if cur: raw.append(cur)
            cur={'line':l.strip(),'m':mon,'d':d1,'d2':int(d2) if d2 else None,'f':name}
        elif cur: cur['line']+=' '+l.strip()
        else: bad.append((name,l))
    if cur: raw.append(cur)
print(len(files),'files',len(raw),'raw entries; orphan lines',len(bad)); print(bad[:10])
json.dump(raw,open('raw.json','w'),ensure_ascii=False)
