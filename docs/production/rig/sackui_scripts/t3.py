import sys; sys.path.insert(0,sys.argv[1]); from web import *
b=OLDM['idle_1'](); it=[]
for nm,a in {'A':((600,230),8,.55,.62,True),'B':((600,150),0,.62,.62,False),'C':((560,210),25,.6,.6,True),'D':((620,235),35,.55,.55,False),'E':((590,120),10,.75,.55,True)}.items():
    it.append((nm,over(drain(b),web(b,*a))))
it.append(('full web',Image.new('RGBA',SIZE))); it[-1][1].paste(websrc(),(100,100))
sheet(it,R+'/sackui_work/web.png',3,.55,'#2a5c66')
