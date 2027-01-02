import sys,os,glob
from PIL import Image,ImageDraw
def sheet(files,out,cols,cell,bg=(46,62,70)):
    rows=(len(files)+cols-1)//cols
    S=Image.new('RGB',(cols*cell,rows*(cell+16)),bg); d=ImageDraw.Draw(S)
    for i,f in enumerate(files):
        im=Image.open(f).convert('RGBA'); a=im.getchannel('A'); bb=a.getbbox()
        t=im.copy(); t.thumbnail((cell-4,cell-4))
        x,y=(i%cols)*cell,(i//cols)*(cell+16)
        S.paste(t,(x+2,y+2),t); d.rectangle([x,y,x+cell-1,y+cell+15],outline=(90,90,90))
        d.text((x+3,y+cell+2),f"{os.path.basename(f)[:-4]} {im.width}x{im.height} bb{bb}"[:int(cell/6)],fill=(240,230,200))
    S.save(out); print(out,S.size)
if __name__=="__main__":
    cols,cell=int(sys.argv[2]),int(sys.argv[3]); sheet(sys.argv[4:],sys.argv[1],cols,cell)
