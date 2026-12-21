import { runAll } from './tests.js';
const r = await runAll();
for (const x of r) console.log(`${x.ok ? 'ok  ' : 'FAIL'} ${x.name}${x.ok ? '' : `: ${x.error}`}`);
const bad = r.filter(x => !x.ok).length;
console.log(bad ? `${bad} of ${r.length} failed` : `all ${r.length} passed`);
process.exit(bad ? 1 : 0);
