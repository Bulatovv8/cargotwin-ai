const d=msg.payload;
if(!d || !['outer_g','inner_g','temperature','humidity'].every(k=>typeof d[k]==='number' && Number.isFinite(d[k])) || d.outer_g<1 || d.outer_g>16 || d.inner_g<0 || d.inner_g>16 || d.temperature < -40 || d.temperature > 80 || d.humidity<0 || d.humidity>100 || typeof d.opened!=='boolean') return null;
let b=context.get('baseline')||{mean:0.2,n:0};
const ratio=d.inner_g/d.outer_g; const attenuation=100*(1-ratio); const reasons=[];
if(d.inner_g>3) reasons.push('High cargo acceleration');
if(d.outer_g>=2 && ratio>0.5) reasons.push('Low attenuation');
if(d.temperature>30 || d.temperature<10) reasons.push('Temperature outside demo range');
if(d.humidity>75) reasons.push('High humidity');
if(d.opened) reasons.push('Opening detected');
if(b.n>=5 && d.outer_g>=2 && ratio>b.mean+0.2) reasons.push('Adaptive deviation');
if(!reasons.length && d.outer_g>=2){b.mean=0.9*b.mean+0.1*ratio;b.n++;context.set('baseline',b);}
const rec={...d,attenuation_pct:Math.round(attenuation*10)/10,baseline_ratio:b.mean,baseline_samples:b.n,alarm:reasons.length>0,reasons,action:reasons.length?'Inspect cargo / verify conditions before continuing':'Continue monitoring',received_at:new Date().toISOString()};
return [{payload:rec},{payload:rec.alarm?'1':'0'},{payload:JSON.stringify(rec)+'\n'}];
