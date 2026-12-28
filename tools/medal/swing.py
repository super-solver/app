#!/usr/bin/env python3
"""Writes css/medal.css: how the Superstar medal drops in and swings. Run from the repo root: python3 -I tools/medal/swing.py"""
# Medal on a ribbon. Units = the medal drawing's own (1 unit = 0.78 stage px). Pivot 540 above the medal's center.
import math,sys
L=540.;T0=1.7;w=2*math.pi/T0;g=w*w*L
DROP=720.;TH0=math.radians(11);PH0=math.radians(-7)
KR,CR=35.**2,2*.7*35.   # ribbon pulling tight: stiff, well damped, pulls only (never pushes)
c=.36;RES=math.radians(1.0) # air damping, and the small sway that never quite stops
d=112.;w2=g*d/(1.5*d*d);kc,cc=30.,2.2  # medal rocking on its ring
dt=1/4800.;t=0;y=-DROP;vy=0;th=TH0;vt=0;al=TH0+PH0;va=0.;land=None;out=[]
while t<16:
    if int(round(t/dt))%80==0:out.append((t,y,math.degrees(th),math.degrees(al-th)))
    ten=max(0,KR*y+CR*vy) if y>0 else 0
    ay=g*(math.cos(th) if land else 1)-ten
    vy+=ay*dt;y+=vy*dt
    if land is None and y>=0:land=t
    if land:
        # damping eases off as the swing gets down to the resting sway
        E=math.sqrt(th*th+(vt/w)**2);cd=c*2*(1-min(1,(RES/max(E,1e-6)))**2)
        at=-(g/L)*math.sin(th)-cd*vt
    else:at=0
    aa=0 if not land else -w2*math.sin(al)-(L-d)/(1.5*d)*at*math.cos(al-th)-kc*(al-th)-cc*(va-vt)
    vt+=at*dt;th+=vt*dt;va+=aa*dt;al+=va*dt;t+=dt
y0=g/KR # resting stretch
out=[(a,b-y0,p,q) for a,b,p,q in out]
D=.35
pk=[i for i in range(1,len(out)-1) if out[i][0]>14 and out[i][2]>out[i-1][2] and out[i][2]>=out[i+1][2]][-1]
E=out[pk][0]; rows=[r for i,r in enumerate(out[:pk+1]) if r[0]<1.8 or i%3==0 or i==pk]
A,R=out[pk][2],out[pk][3]
k=lambda f:''.join(f"{100*r[0]/E:.3f}%{{transform:{f(r)}}}" for r in rows)
def lp(a):return ''.join(f"{100*i/34:.2f}%{{transform:rotate({a*math.cos(2*math.pi*i/34):.3f}deg)}}" for i in range(35))
css=f"""/* The Superstar medal (Ross 12-28) drops in on ribbons that run off the top of the screen, swings to rest and keeps a very small sway. Made by tools/medal/swing.py from gravity, the ribbon's tug, a pendulum and the medal rocking on its ribbon; change the numbers there, not here. */
@keyframes mhang{{{k(lambda r:f'rotate({r[2]:.3f}deg) translateY({r[1]:.2f}px)')}}}
@keyframes mrockin{{{k(lambda r:f'rotate({r[3]:.3f}deg)')}}}
@keyframes msway{{{lp(A)}}}
@keyframes mrocks{{{lp(R)}}}
.min{{transform-origin:150px -300px;animation:mhang {E:.4f}s linear {D}s backwards,msway {T0}s linear {D+E:.4f}s infinite}}
.mrock{{transform-origin:150px 128px;animation:mrockin {E:.4f}s linear {D}s backwards,mrocks {T0}s linear {D+E:.4f}s infinite}}
@media (prefers-reduced-motion: reduce){{.min,.mrock{{animation:none !important}}}}
"""
open('css/medal.css','w').write(css);print(len(css),'loop at',D+E,A,R)
