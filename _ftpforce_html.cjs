// One-off: force-upload every dist/**/*.html (and sitemap.xml) regardless of
// size — the size-diff deploy skips pages whose bytes changed but length didn't
// (e.g. CSS value swaps like 1.1em -> 1.5em).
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
    else if (/\.(html|xml)$/i.test(e.name)) acc.push({ local: lp, rel: rp });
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
  const files = walk(LOCAL, '', []);
  console.log(`Force-uploading ${files.length} html/xml files`);
  let client = await connect();
  let up = 0;
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    let tries = 0;
    while (true) {
      try {
        await client.uploadFrom(f.local, REMOTE_BASE + '/' + f.rel.replace(/\\/g, '/'));
        up++;
        break;
      } catch (e) {
        tries++;
        if (tries > 25) { console.log(`FATAL on "${f.rel}": ${e.message}`); throw e; }
        console.log(`  reconnect (${tries}) on "${f.rel}": ${e.message}`);
        try { client.close(); } catch {}
        client = null;
        for (let r = 0; r < 12 && !client; r++) {
          await sleep(3000 + r * 2000);
          try { client = await connect(); } catch (ce) { console.log(`    reconnect attempt ${r + 1} failed: ${ce.message}`); }
        }
        if (!client) throw new Error('reconnect failed');
      }
    }
    if ((i + 1) % 40 === 0 || i === files.length - 1) console.log(`  ${i + 1}/${files.length} uploaded`);
  }
  client.close();
  console.log(`DONE: force-uploaded ${up} files`);
})().catch(e => { console.log('SCRIPT ERROR:', e.message); process.exit(1); });
