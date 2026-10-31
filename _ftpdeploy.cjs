// Resilient FTPS deploy: per-dir diff (skip unchanged by size), clears stale
// ProFTPD ".in.<name>." hidden temps, reconnects with backoff on network drops.
const ftp = require('basic-ftp');
const fs = require('fs');
const path = require('path');

const SD = process.argv[2];
const c = JSON.parse(fs.readFileSync(path.join(SD, 'ftpcreds.json'), 'utf8'));
const REMOTE_BASE = '/domains/keyforme.co.il/public_html';
const LOCAL = 'dist';

function walk(dir, rel, acc) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const lp = path.join(dir, e.name);
    const rp = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) walk(lp, rp, acc);
    else acc.push({ local: lp, relDir: rel, name: e.name, size: fs.statSync(lp).size });
  }
  return acc;
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function connect() {
  const client = new ftp.Client(45000);
  await client.access({ host: c.host, user: c.user, password: c.password, port: c.port, secure: c.secure, secureOptions: { rejectUnauthorized: false } });
  return client;
}

(async () => {
  let files = walk(LOCAL, '', []);
  const SKIP = (process.env.SKIP || '').split(',').filter(Boolean);
  if (SKIP.length) files = files.filter(f => !SKIP.some(s => f.relDir === s || f.relDir.startsWith(s + '/')));
  const byDir = {};
  for (const f of files) (byDir[f.relDir] ||= []).push(f);
  const dirs = Object.keys(byDir).sort();
  console.log(`Total: ${files.length} files in ${dirs.length} dirs`);

  let client = await connect();
  let up = 0, skip = 0, temps = 0;
  for (let d = 0; d < dirs.length; d++) {
    const dir = dirs[d];
    const remoteDir = dir ? REMOTE_BASE + '/' + dir : REMOTE_BASE;
    let tries = 0;
    while (true) {
      try {
        await client.ensureDir(remoteDir);
        // Map of existing remote files + clean any stale ".in.*" hidden temps.
        const remote = {};
        for (const e of await client.list(remoteDir)) {
          if (e.name.startsWith('.in.')) { try { await client.remove(remoteDir + '/' + e.name); temps++; } catch {} }
          else remote[e.name] = e.size;
        }
        for (const f of byDir[dir]) {
          if (remote[f.name] === f.size) { skip++; continue; }   // unchanged → skip
          await client.uploadFrom(f.local, remoteDir + '/' + f.name);
          up++;
        }
        break;
      } catch (e) {
        tries++;
        if (tries > 25) { console.log(`FATAL on dir "${dir}": ${e.message}`); throw e; }
        console.log(`  reconnect (${tries}) on "${dir}": ${e.message}`);
        try { client.close(); } catch {}
        client = null;
        for (let r = 0; r < 12 && !client; r++) {
          await sleep(3000 + r * 2000);
          try { client = await connect(); } catch (ce) { console.log(`    reconnect attempt ${r + 1} failed: ${ce.message}`); }
        }
        if (!client) { console.log('FATAL: cannot re-establish connection'); throw new Error('reconnect failed'); }
      }
    }
    if ((d + 1) % 20 === 0 || d === dirs.length - 1) console.log(`  dirs ${d + 1}/${dirs.length} | uploaded ${up} | skipped ${skip} | temps cleared ${temps}`);
  }
  client.close();
  console.log(`DONE: uploaded ${up}, skipped ${skip} (unchanged), temps cleared ${temps}`);
})().catch(e => { console.log('SCRIPT ERROR:', e.message); process.exit(1); });
