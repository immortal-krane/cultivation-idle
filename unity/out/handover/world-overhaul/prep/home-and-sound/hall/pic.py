import pickle,sys
import numpy as np
from dry import draw,png,grid
T,K=pickle.load(open('now.pkl','rb'))
L=[(l['x'],l['y'],l['z'],l['reach'],(1,.8,.55) if not l['day'] else (.8,.9,1),(7 if l['day'] else 3.4)*.7) for l in K['lights']]
V=[((0,-4.6,1.9),(0,5,1.7),22),((-6.4,-4.4,2.4),(4,4,1.0),20),((5.5,4.4,2.6),(-3,-5,1.2),20),((0,2.6,1.7),(0.1,8,1.75),26)]
png('hall.png',grid([draw(T,e,t,W=520,H=330,lens=l,lights=L,ambient=(.07,.07,.075),sunp=0,night=True,ss=1) for e,t,l in V],2))
