;window.crowDraw=(el,s)=>{const c=el.c1||(el.c1=make(el)),v=s.V;V.ab=v?v[0]:160;V.af=v?v[1]:220;V.dn=v?v[2]:58;V.still=v?!!v[3]:false;crowPin(s);draw(c,s)};
window.SideCrow={make,draw,V};const crowPin=window.crowPin=s=>{
['w','t'].forEach((k,i)=>{const p=PIN[k],a=s.pn&&s.pn[i];if(a)[p.p,p.lo,p.wb,p.ed,p.pop,p.slv,p.gl]=a;else p.p=1});if(s.pn)PIN.geo.t.i=s.pn[2];const d=s.dp;DROP.w=d?d[0]:[];DROP.gw=d?d[1]:0;DROP.t=d?d[2]:[];DROP.gt=d?d[3]:0};
;
