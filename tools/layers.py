import json,glob,sys,numpy as np,wave
K=["kick","hat","bass","acid","stab","lead","arp","pad","perc","fx"]
rows={}
for jf in sorted(glob.glob(sys.argv[1]+'/*.json')):
    d=json.load(open(jf));name=jf.split('/')[-1][:-5];st=name.rsplit('_',1)[0]
    s0=int(np.ceil(8*4*60/d['tempo']))   # from bar 8 when the melody is in
    L={k:np.array(v[s0:]) for k,v in d['lv'].items()}
    P={k:10**(L[k]/10) for k in K};tot=sum(P.values())
    share={k:100*P[k].mean()/tot.mean() for k in K}
    sus=max(['bass','pad','acid'],key=lambda k:share[k]);a=L[sus][L[sus]>-90]
    rows.setdefault(st,[]).append(dict(n=name,role=d['role'],share=share,sus=sus,steady=float(np.std(a)) if len(a) else 9,
      mel=share['stab']+share['lead']+share['arp']+share['acid'],drums=share['kick']+share['hat']+share['perc']))
json.dump(rows,open(sys.argv[1]+'/summary.json','w'))
for st,R in rows.items():
    for r in R:
        top=sorted(r['share'].items(),key=lambda kv:-kv[1])[:4];f=[]
        if r['share'][r['sus']]>40 and r['steady']<2: f.append('HUM:'+r['sus'])
        if r['mel']<10: f.append('melody-low')
        if r['drums']>70: f.append('drums-heavy')
        print('%-14s %-7s %-44s mel %3.0f%% drums %3.0f%% %s±%.1fdB %s'%(r['n'],r['role'],' '.join('%s %.0f'%kv for kv in top),r['mel'],r['drums'],r['sus'],r['steady'],' '.join(f)))
