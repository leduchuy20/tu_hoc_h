import re,json,collections
ent=json.load(open('ent.json'))
POS={'n':'n','noun':'n','v':'v','verb':'v','adj':'adj','adjective':'adj','a':'adj','adv':'adv','adverb':'adv','phrase':'phr','phrv':'phrv','prep':'prep','preposition':'prep','conj':'conj','conjunction':'conj','pron':'pron','pronoun':'pron','idiom':'idiom','idom':'idiom','det':'det','determiner':'det','exclamation':'excl','null':''}
def fixpos(e):
    vi=e['vi'].lstrip(', ').strip()
    while True:
        mp=re.match(r'^\(([^)]{1,30})\)\s*(.*)$',vi)
        if not mp: break
        toks=[t for t in re.split(r'[\s,/]+',mp.group(1).strip().lower().replace('.','')) if t]
        if toks and all(t in POS for t in toks):
            mapped=[POS[t] for t in toks if POS[t]]
            if mapped and not e['pos']: e['pos']='/'.join(dict.fromkeys(mapped))
            vi=mp.group(2); continue
        break
    e['vi']=vi[:1].upper()+vi[1:] if vi else vi
for e in ent: fixpos(e)
def head(w):
    w=re.sub(r'\s+',' ',w.strip())
    if re.fullmatch(r'[A-Z]{2,6}s?',w) or re.search(r'[a-z][A-Z]',w): return w
    return w[:1].lower()+w[1:] if not re.match(r'^[A-Z][A-Z]',w) else w
days=sorted({(e['m'],e['d'],e['d2']) for e in ent})
DIDX={k:i for i,k in enumerate(days)}
W=collections.OrderedDict()
for e in ent:
    h=head(e['w']); k=h.lower()
    di=DIDX[(e['m'],e['d'],e['d2'])]
    if k not in W: W[k]={'w':h,'s':[]}
    vi=e['vi'].strip().rstrip('.')
    found=None
    for s in W[k]['s']:
        if s['pos']==e['pos'] and s['vi'].lower()==vi.lower(): found=s; break
    if found:
        if di not in found['d']: found['d'].append(di)
        if not found['ipa'] and e['ipa']: found['ipa']=e['ipa']
    else: W[k]['s'].append({'pos':e['pos'],'ipa':e['ipa'],'vi':vi,'d':[di]})
print('days',len(days),'unique words',len(W),'senses',sum(len(v['s']) for v in W.values()))
multi=[v for v in W.values() if len(v['s'])>1]; print('words multi-sense',len(multi))
c=collections.Counter(s['pos'] for v in W.values() for s in v['s']); print(c.most_common())
rep=collections.Counter(len({d for s in v['s'] for d in s['d']}) for v in W.values()); print('days-per-word',sorted(rep.items())[:8])
json.dump({'days':days,'W':W},open('merged.json','w'),ensure_ascii=False)
for v in multi[:6]: print(json.dumps(v,ensure_ascii=False))
