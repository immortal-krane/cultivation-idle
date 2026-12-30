import sys
def ed(p,*R):
    s=open(p,encoding='utf8').read()
    for a,b in R:
        assert s.count(a)==1,(p,s.count(a),a[:100]); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
