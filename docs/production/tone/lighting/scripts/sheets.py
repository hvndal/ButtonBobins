import sys; sys.path.insert(0,'/tmp/claude-0/s/310881475680/scratchpad/tone/lighting/scripts')
from lit import *; import s1_drawer,s2_window,s3_bunny,s4_sack
from sheets_util import *
SC=[('1_drawer','The cutlery drawer',s1_drawer,'play-00001.png'),('2_window','Window room',s2_window,'play-03900.png'),('3_bunny','Bunny fight',s3_bunny,'play-09240.png'),('4_sack','Old Sack fight',s4_sack,'play-30200.png')]
rows=[]
for n,t,M,s in SC:
    b,a=im(M.before()),im(M.after()); b.save(OUT+f'frames/{n}_before.png'); a.save(OUT+f'frames/{n}_after.png')
    td=today(s); td=td.resize((round(td.width*390/td.height),390),Image.LANCZOS)
    small=a.resize((844,390),Image.LANCZOS)
    top=side([cap(td,f'Build today'),cap(b.resize((844,390),Image.LANCZOS),'New art, no light')])
    st=stack([top,cap(a,f'{t}: lit')]); st.save(OUT+f'frames/{n}_sheet.png')
    small.save(OUT+f'frames/{n}_after_phone.png')
    rows.append(side([cap(b.resize((844,390),Image.LANCZOS),f'{t}: new art, no light'),cap(small,'lit')]))
stack(rows).save(OUT+'before_after.png')
# build-up
M=s4_sack; w=(844,390); steps=[('0  New art, no light',M.before())]
f=M.after(0,True); steps.append(('1  Act I grade, dark room, lit edge line',f))
f=M.after(0.5,True); steps.append(('2  + depth fog at the foot of the wall',f))
import types
def st(k,fog=True):
    return M.after(k)
steps+= [('3  + moonlight: shafts, panes on counter and wall',M.after(1)),('4  + warm light: muzzle and shots',M.after(2)),('5  + cast and contact shadows',M.after(3)),('6  + rim light and side shade',M.after(9))]
c=[cap(im(f).resize(w,Image.LANCZOS),t) for t,f in steps]
stack([side(c[i:i+2]) for i in range(0,len(c),2)]).save(OUT+'build_up.png')
