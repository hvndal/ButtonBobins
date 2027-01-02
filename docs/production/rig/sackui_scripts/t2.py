import sys; sys.path.insert(0,sys.argv[1]); from mitt import *
W=R+'/sackui_work/'; it=[(n,f()) for n,f in OLDM.items()]
for n,i in it: i.save(W+'m_%s.png'%n)
sheet(it+[('NEW burp_1',new('burp_1'))],W+'mitt_all.png',4,.5)
