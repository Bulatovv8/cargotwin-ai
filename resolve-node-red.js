// Use only the recorded Node-RED version; otherwise let npx fetch that version.
const fs = require('node:fs');
const path = require('node:path');
const wanted = '5.0.10';
const candidates = [path.join(__dirname, 'node_modules', 'node-red')];
if (process.env.LOCALAPPDATA) {
  const cache = path.join(process.env.LOCALAPPDATA, 'npm-cache', '_npx');
  if (fs.existsSync(cache)) {
    for (const entry of fs.readdirSync(cache).sort()) {
      candidates.push(path.join(cache, entry, 'node_modules', 'node-red'));
    }
  }
}
for (const root of candidates) {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    const entry = path.join(root, 'red.js');
    if (pkg.name === 'node-red' && pkg.version === wanted && fs.existsSync(entry)) {
      process.stdout.write(entry + '\n');
      break;
    }
  } catch (_) { /* Ignore incomplete cache entries. */ }
}
