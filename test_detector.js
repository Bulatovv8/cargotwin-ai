const fs=require('fs'), assert=require('node:assert/strict');
const run=new Function('msg','context',fs.readFileSync(__dirname+'/detector.js','utf8'));
const mem={};const context={get:k=>mem[k],set:(k,v)=>mem[k]=v};
const base={outer_g:2,inner_g:.4,temperature:23,humidity:45,opened:false};
function test(name,patch,alarm){const result=run({payload:{...base,...patch}},context);assert.equal(result[0].payload.alarm,alarm);assert.equal(result[1].payload,alarm?'1':'0');console.log('PASS',name,JSON.stringify(result[0].payload));}
for(let i=0;i<5;i++)test('Normal calibration '+(i+1),{},false);
const before=JSON.stringify(mem);test('Impact',{outer_g:12,inner_g:9},true);test('Heat',{temperature:38},true);test('Opening',{opened:true},true);test('Humidity',{humidity:90},true);test('Adaptive deviation',{outer_g:2,inner_g:.9},true);assert.equal(JSON.stringify(mem),before);console.log('PASS anomalies excluded from adaptation');assert.equal(run({payload:{outer_g:'bad'}},context),null);console.log('PASS invalid packet rejected');
