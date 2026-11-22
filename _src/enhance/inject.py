import re,sys
src,enh,out,tag=sys.argv[1:5]
s=open(src,encoding='utf8').read(); e=open(enh,encoding='utf8').read()
s=re.sub(r'\n?<!-- %s-ENHANCE START.*?<!-- %s-ENHANCE END -->\n?'%(tag,tag),'\n',s,flags=re.S)
i=s.rfind('</body>')
if i<0: i=len(s)
s=s[:i]+e+'\n'+s[i:]
open(out,'w',encoding='utf8').write(s); print('ok',len(s))
