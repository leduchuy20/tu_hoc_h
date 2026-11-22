import re,json,collections
M=json.load(open('merged.json')); W=M['W']
# (mid, idx, regex trên từng token, gốc hiển thị)
R=[
 (7,0,r'dict','dict'), (7,1,r'spect|spic(ious|uous)','spect'), (7,2,r'^(vis(ion|ible|ibl|it|ual|a\b|ib)|vid(eo|ent|ence))|(super|re|ad|tele|pro|en|im|in|pre)vis|(e|pro)vid(ent|ence)','vis / vid'),
 (7,3,r'^audi|^aud(ible|it)|inaudib','aud'), (7,4,r'scrib|script','scrib / script'), (7,5,r'^voc|(ad|pro|e|re|in|con)vo(c|k)|vocab','voc / vok'),
 (7,6,r'lingu','lingu'), (7,7,r'^sens|(non|con|dis|in|hyper)sens|^sentiment|^(con|dis|as|re)sent(ed|ing|ment|s)?\b','sens / sent'),
 (8,0,r'^(ex|im|trans|re|sup|de|tele|air)port|^port(able|er|al|folio)\b|^portab|\bsport\b','port'),
 (8,1,r'duct|(pro|re|intro|in|se|de|con)duc(e|ing|tion|tive)|^educ|^abduc','duc / duct'), (8,2,r'ject','ject'), (8,3,r'rupt','rupt'), (8,4,r'tract','tract'),
 (8,5,r'^(ad|com|e|o|per|re|sub|trans|inter)mit(?!e)|(ad|com|e|o|per|sub|trans|inter|dis|re)miss|^mission','mit / miss'),
 (8,6,r'^(com|ex|pro|re|dis|ap)pel(l|s|\b|led|ling|lent)|puls','pel / puls'),
 (8,7,r'^(de|sus|ap|im|ex|com|dis|inde|sti)pen(d|s)|^pend|^pension|^pensive|(in|un)dependen','pend / pens'),
 (9,0,r'struct','struct'), (9,1,r'fact(?!or\b)|fect|^factor|manufact','fac / fact / fect'),
 (9,2,r'(e|pre|in|ad|circum|con)vent|^vent|(con|inter|re|super)ven(e|ing|tion|ient|ience)|souvenir','ven / vent'),
 (9,3,r'(con|di|in|re|extro|intro|ad|sub|a|per)vert|^vert|vers(e|al|ion|ity|ary|ation|y\b|ari)|versus','vert / vers'),
 (9,4,r'cept|ceiv|ceit|^capt|^capab|^capac|cipat','cap / cept / ceive'),
 (9,5,r'(com|ex|pro|sup|op|de|im|dis|re|trans|pur|com)pos(e|ing|ition|it|al|ure)|^posit|(op|com|ex)pon(ent|ents)\b|postpon','pos / pon'),
 (9,6,r'sequ|secut','sequ / secut'), (9,7,r'^cred|(in|dis|ac)cred','cred'),
 (10,0,r'^bio|antibio|biolog','bio'), (10,1,r'graph|gram(?!m?y\b)(mar|s?\b|me)','graph / gram'), (10,2,r'.logy\b|logue|^logic|ologi|olog(ist|ical)','log / logy'),
 (10,3,r'phon(e|ic|y|et)|phone\b','phon'), (10,4,r'^tele','tele'), (10,5,r'chron','chron'), (10,6,r'^geo','geo'), (10,7,r'^photo','photo'), (10,8,r'psych','psych'),
 (10,9,r'scop(e|ic)','scope'), (10,10,r'(thermo|kilo|centi|milli|dia|para|baro|speedo|geo|sym)?met(er|ry|ric)\b|(dia|para|thermo|kilo|centi|milli|baro|speedo)meter|metric','metr / meter'),
 (11,0,r'^bene(?!ath)','bene'), (11,1,r'^mal(function|nutri|icious|ice|ware|practice|aria|treat|adjust|content|formed|evolent)','mal'), (11,2,r'mort','mort'),
 (11,3,r'^vita|revital|^viv|surviv','vit / viv'), (11,4,r'manu|manicur|manipul|manifest','manu / mani'),
 (11,5,r'^pedal|^pedestr|centiped|^imped|expedi|^podium|tripod','ped / pod'), (11,6,r'^corp|incorpor','corp / corpor'),
 (11,7,r'^phil|bibliophil|phile\b','phil'), (11,8,r'(sym|em|a|tele|anti)path|^patho|pathet|pathy\b','path'), (11,9,r'phob','phob'),
 (11,10,r'^democra|^demograph|cracy|crat(ic)?\b','demo / -cracy'),
 # một số tiền tố rõ ràng
 (3,4,r'^multi','multi-'), (3,7,r'^micro|^mega','micro- / mega-'), (3,8,r'^auto(?!umn)','auto-'), (3,6,r'^semi|^hemi','semi- / hemi-'), (3,1,r'^mono','mono-'),
 (2,7,r'^super','super-'), (2,8,r'^trans','trans-'), (2,5,r'^inter','inter-'), (1,6,r'^counter','counter-'), (1,5,r'^anti(?!que|cipat)','anti-'),
 # ---- gốc mới (bài 12–15) ----
 (12,0,r'sist(?!er)|stitut|^sta(ble|bil|tus|tic|tion|te\b|tes\b|tement|ture|tue)|^(in|con|ob|di|sub)sta(nt|nce|cle)|^estab|^estate','sta / sist / stit'),
 (12,1,r'(pro|suc|ex|ac|re|con|inter|pre|se|ne)ce(ss|ed|de)|^cess|proceed|succeed|exceed','ced / ceed / cess'),
 (12,2,r'gress|^grad(e|u|ing)|(up|down|de|re|retro)grad','grad / gress'),
 (12,3,r'^mov|(re|pro|e|de|com|loco)mot|^mot(ion|iv|or)|^mobil|automobil|(re|im)mov','mov / mot / mob'),
 (12,4,r'^cur(rent|renc|sor)|(oc|re|in|ex|con|pre)cur|(ex|in|dis|pre|con)curs|(oc|re|in|con)curr','cur / curr / curs'),
 (12,5,r'(trans|of|pre|re|dif|in|con|suf|de)fer','fer'),
 (12,6,r'(ex|in|at|pre|con|dis|sub)tend|(ex|in|at|pre)tens|(ex|in|at|pre)tent(?!ate)|^tens(e|ion|ile)\b|^tension','tend / tens / tent'),
 (12,7,r'(con|main|ob|re|sus|at|de|enter|ab|per)tain|(con|abs|sus|de|re)ten(t|tion|tive|ance)|^tenant|^tenure|^tenac','tain / ten'),
 (13,0,r'quest|(con|in|re|ac|ex)qu(ir|er|is)','quer / quest / quir'),
 (13,1,r'(col|se|e|re|ne|intel|dia)lect|^lect|^leg(end|ib)|^eleg','lect / leg / lig'),
 (13,2,r'cogn|gnos|^ignor','cogn / gnos'),
 (13,3,r'sign','sign'), (13,4,r'spir','spir'), (13,5,r'memor|^remem|commemor','memor / mem'),
 (13,6,r'simil|simul|resembl|assimil','simil / simul / sembl'),
 (13,7,r'^nat(ive|ure|ur|al|ion|ivity)|(in|super|inter|multi)nat','nat'),
 (14,0,r'serv','serv'),
 (14,1,r'plic|(ap|im|re|com|multi)ply\b|(ap|im|com|re)pl(ied|ies|ying)|ploy','plic / ply / plex'),
 (14,2,r'press','press'),
 (14,3,r'plet|plen|plem|^suppl(y|ie|e)','plen / plet / ple'),
 (14,4,r'solv|solu','solv / solu'), (14,5,r'volv|volu(?!nt|me)|revolu','volv / volu'),
 (14,6,r'trib(?!e|al)','trib'), (14,7,r'clud|clus','clud / clus'),
 (15,0,r'rect|^reg(ul|ion|im|ime)|(ir|de)regul','rect / reg'),
 (15,1,r'gene(r|t|s)|^gen(re|der|tle)|(oxy|hydro|homo|indi|in)gen','gen / gener'),
 (15,2,r'^val(u|id|or)|(e|de|in|equi|pre)val|(a|pre)vail','val / vail'),
 (15,3,r'^equ|adequ|inequ','equ'), (15,4,r'^jud|prejud|^jur|injur|^just|unjust','jud / jur / jus'),
 (15,5,r'soci','soci'), (15,6,r'polit|polic|polis','polis / polit'), (15,7,r'^astr(o|on)|aster(?!n)','astr / aster'),
]
EXC={'contestant':1,'electricity':1,'electronic':1,'electric':1,'electrical':1,'electron':1,'easter':1,'stab':1,'incurable':1,'contentious':1,'lacquerware':1,'privilege':1,'underprivileged':1,'register':1,'resurrect':1,'genuine':1,'medieval':1,'equip':1,'equipment':1,'adjust':1,'polish':1,'master':1,'masterpiece':1,'plaster':1,'infrastructure':1,'astray':1,'catastrophe':1,'catastrophic':1,'spiral':1,'motel':1,'tribe':1,'tribal':1,'airport':1,'overseas':1,'division':1,'spectacular':0,'despite':1,'audacious':1,'pigeon':1,'advertisement':0,'everyone':1,'happens':1,'spend':1,'spending':1,'miss':1,'missing':1,'pensioner':0,'superb':1,'supermarket':0,'transistor':0,'interest':0,'phony':1,'telephone':0,'mortar':1,'mortgage':0,'philippines':1,'corporal':0,'corner':1,'corpse':0,'cordial':1,'corridor':1,'automn':1,'vision':0,'visa':0,'visit':0,'vise':1,'vista':0,'video':0,'vivid':0,'vitamin':0,'capable':0,'cape':1,'captain':1,'caption':0,'deposit':0,'pospone':0,'posture':0,'compost':1,'composure':0,'positive':0,'disposable':0}
G=json.load(open('gt_ex.json'))
hits=collections.defaultdict(list); tag={}
for k,v in W.items():
    toks=re.findall(r"[a-z]+",k)
    found=[]
    if k in G: found.append(('ex',G[k][0],G[k][1]))
    for t in toks:
        if len(t)<4 or EXC.get(t)==1: continue
        for mid,idx,rx,disp in R:
            if re.search(rx,t) and (mid,idx) not in [(f[1],f[2]) for f in found]:
                found.append(('r',mid,idx))
    if found: tag[k]=found
    for f in found: hits[(f[1],f[2])].append(k)
print('tagged words',len(tag),'exact goc_tu',sum(1 for k in W if k in G))
for (mid,idx),ws in sorted(hits.items()):
    print(mid,idx,len(ws),' '.join(sorted(ws)[:400]))
json.dump(tag,open('tags.json','w'))
