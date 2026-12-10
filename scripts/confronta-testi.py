#!/usr/bin/env python3
# Confronta parola per parola il testo visibile di due siti costruiti (cartelle dist).
# Uso: python3 scripts/confronta-testi.py <dist-vecchio> <dist-nuovo>
# Serve prima del passaggio su maydan.it: elenca ogni differenza di testo tra sito online e sito nuovo.
import re,sys,html,difflib,os,collections
O,N=sys.argv[1],sys.argv[2]
pagine=sorted(os.path.relpath(os.path.join(d,f),O) for d,_,fs in os.walk(O) for f in fs if f.endswith(".html"))
def words(p):
    t=open(p,encoding='utf-8').read()
    t=re.sub(r'<!--.*?-->','',t,flags=re.S)
    t=re.sub(r'<(script|style)[^>]*>.*?</\1>','',t,flags=re.S)
    t=re.sub(r'<[^>]+>',' ',t); t=html.unescape(t)
    t=re.sub(r'\s+([,.;:!?)])',r'\1',re.sub(r'\s+',' ',t))
    return t.split()
res=collections.OrderedDict()
for p in pagine:
    a,b=os.path.join(O,p),os.path.join(N,p)
    if not(os.path.exists(a) and os.path.exists(b)): continue
    x,y=words(a),words(b)
    sm=difflib.SequenceMatcher(None,x,y,autojunk=False)
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if tag=='equal': continue
        k=(' '.join(x[i1:i2]),' '.join(y[j1:j2]))
        res.setdefault(k,[]).append((p,' '.join(x[max(0,i1-4):i1])))
for (a,b),ps in sorted(res.items(), key=lambda kv:-len(kv[1])):
    print(f"[{len(ps)} pag.] es. {ps[0][0]}  (dopo: …{ps[0][1]})")
    print("    V:",a[:300] or '—'); print("    N:",b[:300] or '—')
