import re,sys
f=float(sys.argv[1]);base=sys.argv[2];mul=sys.argv[3]
s=open('src/core.js').read()
hp=[0,0.41,2.82,4.64,10.41,16.54];atk=[0,0.43,2.05,4.57,7.26,10.49]
j=lambda a:'['+','.join(str(round(x*f,2)) for x in a)+']'
s=re.sub(r'const TUNE=\{[^}]*\};',f'const TUNE={{hp:{j(hp)},atk:{j(atk)},bossHp:7,bossAtk:2.27,base:{base},mul:{mul}}};',s,count=1)
open('src/core.js','w').write(s)
