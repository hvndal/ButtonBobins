import sys
sys.path.insert(0,sys.argv[1])
from sheet import sheet
sheet(sys.argv[3:],sys.argv[2],cell=(260,200),cols=6)
