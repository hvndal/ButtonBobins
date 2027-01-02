import os,re,collections
txt=open('review.md').read()
miss=[]
for g in ['group0','group1','group2']:
    sec=txt.split('## %d. Group %s'%(int(g[-1])+2,g[-1]))[1].split('\n## ')[0]
    rows=dict(re.findall(r'^\| (\S+\.png) \| (\w+) \|',sec,re.M))
    fs=[]
    for d,_,ff in os.walk('staging/'+g):
        for f in ff:
            if f.endswith('.png') and not f.startswith('preview'):
                fs.append(os.path.relpath(os.path.join(d,f),'staging/'+g))
    for f in fs:
        if f not in rows: miss.append(g+'/'+f)
    extra=[r for r in rows if r not in fs]
    print(g,len(fs),len(rows),'extra',extra,collections.Counter(rows.values()))
print('missing',miss)
