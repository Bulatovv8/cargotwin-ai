const fs = require('node:fs');
const path = require('node:path');
const {spawn} = require('node:child_process');
const red = process.argv[2];
if (!red || JSON.parse(fs.readFileSync(path.join(path.dirname(red),'package.json'),'utf8')).version !== '5.0.10') {
  throw new Error('A verified Node-RED 5.0.10 installation is required.');
}
const runtime = path.join(__dirname, 'runtime');
fs.mkdirSync(runtime, {recursive:true});
const log = fs.createWriteStream(path.join(runtime,'startup.log'), {flags:'w'});
const banner = `CargoTwin project: ${__dirname}\nNode.js ${process.version}; Node-RED 5.0.10\n`;
process.stdout.write(banner); log.write(banner);
const child = spawn(process.execPath, [red,'--userDir',__dirname,'--settings',path.join(__dirname,'settings.js'),path.join(__dirname,'flows.json')], {cwd:__dirname,stdio:['inherit','pipe','pipe']});
for (const stream of [child.stdout,child.stderr]) stream.on('data', data=>{process.stdout.write(data);log.write(data);});
child.on('error', error=>{process.stderr.write(error.message+'\n');log.end(error.stack+'\n');process.exitCode=1;});
child.on('exit', code=>{log.end();process.exitCode=code||0;});
process.on('SIGINT', ()=>child.kill('SIGINT'));
