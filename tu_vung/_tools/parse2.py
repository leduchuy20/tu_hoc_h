import re,json,collections
raw=json.load(open('raw.json'))
POS={'n':'n','noun':'n','nouns':'n','v':'v','verb':'v','adj':'adj','adjective':'adj','adv':'adv','adverb':'adv',
 'phrase':'phr','phr':'phr','phrv':'phrv','phrasal verb':'phrv','phr v':'phrv','prep':'prep','preposition':'prep',
 'conj':'conj','conjunction':'conj','pron':'pron','pronoun':'pron','idiom':'idiom','det':'det','determiner':'det',
 'exclamation':'excl','interjection':'excl','excl':'excl','modal verb':'v','number':'num','abbreviation':'abbr','abbr':'abbr','collocation':'phr','phrase v':'phrv','phrasal':'phrv','v phrase':'phr','noun phrase':'phr','np':'phr'}
out=[]; unk=collections.Counter(); nopos=0
for r in raw:
    l=re.sub(r'\s+',' ',r['line']).strip()
    m=re.match(r'^(.*?)\s*,\s*(.*)$',l); w,rest=m.group(1).strip(),m.group(2).strip()
    ipa=''
    mi=re.match(r'^(/[^/]*/)\s*(.*)$',rest)
    if mi: ipa,rest=mi.group(1),mi.group(2)
    pos=''
    mp=re.match(r'^\(([^)]{1,25})\)\s*(.*)$',rest)
    if mp:
        k=mp.group(1).strip().lower().replace('.','').strip()
        if k in POS: pos=POS[k]; rest=mp.group(2)
        else: unk[k]+=1
    if not pos: nopos+=1
    out.append({'w':w,'ipa':ipa,'pos':pos,'vi':rest.strip(),'m':r['m'],'d':r['d'],'d2':r['d2']})
print(len(out),'nopos',nopos); print(unk.most_common(40))
json.dump(out,open('ent.json','w'),ensure_ascii=False)
import random; random.seed(1)
for e in random.sample(out,25): print(e)
print([e for e in out if not e['vi']][:10])
