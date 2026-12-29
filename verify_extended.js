const fs = require('node:fs');
const assert = require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/detector.js','utf8');
const run = new Function('msg','context',source);
const flows=JSON.parse(fs.readFileSync(__dirname+'/flows.json','utf8'));
const mem={}; const context={get:k=>mem[k],set:(k,v)=>mem[k]=v};
const base={outer_g:2,inner_g:.4,temperature:23,humidity:45,opened:false};
let count=0;
function check(name,fn){fn();count++;console.log('PASS '+name);}
const sample=(patch={})=>run({payload:{...base,...patch}},context);
check('flow executes exact tested detector',()=>assert.equal(flows.find(n=>n.id==='detect').func,source));
check('JSONL contains actual line delimiter',()=>{
  const out=sample();assert.equal(out[2].payload.endsWith('\n'),true);
  assert.deepEqual(JSON.parse(out[2].payload.trim()),out[0].payload);
  assert.equal(out[2].payload.split('\n').length,2);
});
check('five accepted packets enable adaptation',()=>{while((mem.baseline?.n||0)<5)sample();assert.equal(mem.baseline.n,5);});
check('normal change updates EWMA',()=>{sample({inner_g:.6});assert.ok(Math.abs(mem.baseline.mean-.21)<1e-12);});
check('adaptive alert below fixed ratio and acceleration limits',()=>{
  const before=JSON.stringify(mem);const out=sample({inner_g:.9});
  assert.deepEqual(out[0].payload.reasons,['Adaptive deviation']);
  assert.equal(out[1].payload,'1');assert.equal(JSON.stringify(mem),before);
});
check('normal packet clears alarm',()=>assert.equal(sample()[1].payload,'0'));
for(const [field,value] of [['outer_g',0],['outer_g',17],['inner_g',-1],['inner_g',17],['temperature',-41],['temperature',81],['humidity',-1],['humidity',101],['opened',1],['outer_g','2'],['temperature',NaN],['inner_g',Infinity]]) {
  check('reject '+field+' = '+String(value),()=>{const before=JSON.stringify(mem);assert.equal(sample({[field]:value}),null);assert.equal(JSON.stringify(mem),before);});
}
check('missing fields and null rejected',()=>{assert.equal(run({payload:null},context),null);assert.equal(run({payload:{}},context),null);});
check('no divide by zero and negative attenuation retained',()=>{
  const out=sample({outer_g:1,inner_g:2});assert.equal(out[0].payload.attenuation_pct,-100);
});
check('fixed environmental boundary is inclusive',()=>{
  assert.equal(sample({temperature:10,humidity:75})[0].payload.alarm,false);
  assert.equal(sample({temperature:30,humidity:75})[0].payload.alarm,false);
});
console.log('TOTAL '+count+' checks passed. Unit/configuration tests only; not a live MQTT test.');
