#!/usr/bin/env node
// Offline discovery probe: execute the checkout's actual migration SQL and dependency-free helpers.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { DEFAULT_CONFIG, listEntry, storageRequired } from '../resolve-plugins-utils.mjs';
import { selectStorage, StorageSelectionError } from '../../src/lib/storage/selection.ts';
import { jmapSessionUrl } from '../../src/lib/email/jmap-shared.ts';
import { canManageUserAccount } from '../../src/lib/auth/admin.ts';
import { DRIVE_PART_BYTES, DRIVE_VERCEL_PART_BYTES } from '../../src/lib/drive/utils.ts';
import { matchPattern } from '../../src/plugins/app-match-utils.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = p => readFileSync(join(root, p), 'utf8');
const list = dir => readdirSync(join(root, dir), { recursive: true, withFileTypes: true })
  .filter(f => f.isFile()).map(f => join(f.parentPath, f.name).slice(root.length)).sort();
const rows = [];
function check(id, title, fn) {
  let result = 'PASS', detail;
  try { detail = fn(); }
  catch (e) { result = 'FAIL'; detail = e.message.split('\n')[0]; }
  rows.push({ id, title, result, detail });
}

const db = new DatabaseSync(':memory:');
const count = sql => db.prepare(`SELECT count(*) AS n FROM ${sql}`).get().n;
const columns = table => db.prepare(`PRAGMA table_info(${table})`).all().map(c => c.name);
check('C01', 'SQLite migrations and synthetic account', () => {
  const files = list('drizzle/migrations').filter(f => f.endsWith('.sql'));
  assert.ok(files.length > 0);
  for (const file of files) db.exec(read(file));
  db.exec(`
    INSERT INTO users(id,email,password_hash,name,created_at) VALUES ('u','member@example.test','disabled','Test',1);
    INSERT INTO domains(id,user_id,hostname,zone_id,created_at) VALUES ('d','u','example.test','z',1);
    INSERT INTO mailboxes(id,user_id,domain_id,local_part,created_at) VALUES ('m','u','d','member',1);
  `);
  return `${files.length} migration files; ${count("sqlite_schema WHERE type='table'")} tables including SQLite internals`;
});
check('C02', 'Native message to JMAP log and full-text index', () => {
  db.exec(`INSERT INTO messages(id,user_id,mailbox_id,direction,from_addr,to_addr,subject,created_at)
    VALUES ('e','u','m','inbound','sender@example.test','member@example.test','auditneedle',2)`);
  assert.equal(count("messages_fts WHERE messages_fts MATCH 'auditneedle'"), 1);
  assert.ok(count("jmap_changes WHERE mailbox_id='m' AND object_id='e'") > 0, 'No message entry');
  db.exec("DELETE FROM messages WHERE id='e'");
  assert.equal(count("messages_fts WHERE messages_fts MATCH 'auditneedle'"), 0);
  const changes = count("jmap_changes WHERE mailbox_id='m' AND object_id='e'");
  assert.ok(changes >= 2, 'Missing delete change');
  return `${changes} changes; FTS hits 1 then 0`;
});
check('C03', 'Native calendar and address book change logs', () => {
  db.exec(`
    INSERT INTO calendar_events(id,user_id,title,starts_at,ends_at,created_at,updated_at)
      VALUES ('event','u','Busy',100,200,1,1);
    INSERT INTO dav_collections(id,user_id,kind,created_at,updated_at) VALUES ('card:u','u','addressbook',1,1);
    INSERT INTO dav_cards(id,user_id,collection_id,name,uid,body,version,size,created_at,updated_at)
      VALUES ('card','u','card:u','card.vcf','card','BEGIN:VCARD'||char(10)||'END:VCARD','4.0',21,1,1);
  `);
  for (const id of ['cal:u', 'card:u']) assert.ok(count(`dav_changes WHERE collection_id='${id}'`) > 0, `No log for ${id}`);
  return 'Both local collections emitted changes';
});
check('C04', 'Route matcher crawl', () => {
  const routes = list('src/app').filter(f => /\/(page\.tsx|route\.ts)$/.test(f));
  const failed = [];
  for (const f of routes) {
    const pattern = f.split('/').slice(2,-1).filter(s => !s.startsWith('(')).join('/');
    const sample = pattern.split('/').map(s => s.startsWith('[') ? 'probe' : s).join('/');
    if (!matchPattern(pattern, sample)) failed.push(f);
  }
  assert.ok(routes.length > 0 && !failed.length, `Unmatched routes: ${failed.join(', ')}`);
  return `${routes.length} synthetic paths matched; HTTP and browser rendering unverified`;
});
check('C05', 'Native JMAP URL and application pins', () => {
  assert.equal(jmapSessionUrl({ APP_URL: 'https://suite.example.test/' }, new Request('http://test.invalid/')), 'https://suite.example.test/jmap/session');
  const apps = ['email', 'calendar', 'contacts', 'booking', 'drive', 'launcher', 'calls'];
  for (const app of apps) assert.match(DEFAULT_CONFIG.plugins[`app-${app}`], /^\d+\.\d+\.\d+$/);
  return 'Configured session origin; seven default apps pinned';
});
check('C06', 'Storage selection and release naming', () => {
  const target = 'oxicloud-webdav';
  assert.equal(selectStorage({ MAILFLARE_RUNTIME: 'node' }, []).provider, 'files');
  assert.throws(() => selectStorage({ MAILFLARE_STORAGE: target }, []), StorageSelectionError);
  assert.equal(selectStorage({ MAILFLARE_STORAGE: target }, [{ id: target }]).provider, target);
  assert.equal(selectStorage({ COWORKINC_STORAGE: 'files', MAILFLARE_RUNTIME: 'node', MAILFLARE_STORAGE: target }, []).provider, 'files');
  assert.equal(storageRequired({ MAILFLARE_RUNTIME: 'node', MAILFLARE_STORAGE: target }), null);
  assert.equal(DRIVE_PART_BYTES, 64 * 1024 ** 2);
  assert.equal(DRIVE_VERCEL_PART_BYTES, 16 * 1024 ** 2);
  const id = listEntry('geniusdynamics/plugin-storage-oxicloud', '1.0.0').id;
  return `Synthetic release key resolves to ${id}; missing connector rejected; 64/16 MiB`;
});
check('C07', 'Scoped schema coverage', () => {
  const tables = ['users','sessions','domains','mailboxes','messages','calendar_events','contacts','booking_events','drive_items'];
  const missing = tables.filter(t => !columns(t).includes('org_id'));
  assert.equal(missing.length, 0, `${missing.length}/${tables.length} sampled tables lack org_id: ${missing.join(', ')}`);
  return 'All sampled tables expose org_id';
});
check('C08', 'Tenant boundary in legacy account management predicate', () => {
  const actor = { role:'admin', isPrimaryAdmin:false, canManageUsers:true, orgId:'A' };
  const target = { role:'user', isPrimaryAdmin:false, orgId:'A' };
  assert.equal(canManageUserAccount(actor,target),true,'Same-org control failed');
  assert.equal(canManageUserAccount(actor,{...target,orgId:'B'}),false,'Legacy predicate ignores differing orgId; no HTTP request made');
  return 'Same-org allowed; cross-org denied';
});
db.close();

// Coverage indicators only: no claims about the behavior of external plugin releases.
const files = [...list('src'), ...list('server')].filter(f =>
  /\.(ts|tsx|mjs)$/.test(f) && !/^src\/plugins\/generated/.test(f));
const source = files.map(read).join('\n');
function markers(id, title, expected, text = source) {
  check(id, title, () => {
    const missing = expected.filter(term => !text.includes(term));
    assert.equal(missing.length, 0, `Absent markers: ${missing.join(', ')}`);
    return 'Markers present; behavior still needs integration tests';
  });
}
markers('C09','Identity and provisioning',['org_id','urn:zitadel:iam:org:project:roles','org_admin','super_admin']);
markers('C10','Provider policy',['PROVIDER_MAIL','PROVIDER_DAV','PROVIDER_DRIVE']);
markers('C11','Upstream mail client',['INBUXA_INTERNAL_URL','eventSourceUrl','EmailSubmission/set','Mailbox/changes']);
markers('C12','Mail parity',['SieveScript/set','SieveScript/validate','application/pkcs7-signature']);
markers('C13','Trusted-hop configuration',['TRUSTED_PROXIES']);
markers('C14','Upstream DAV discovery',['calendar-home-set','addressbook-home-set','INBUXA_INTERNAL_URL']);
markers('C15','Personal and system storage bridge',['gen-drive-rest','gen-drive-webdav','oxicloud-webdav']);
markers('C16','Integrated Docker network',['genworkspace_net','gen-workspace:3000'],read('docker-compose.yml'));

const failures = rows.filter(r => r.result === 'FAIL').length;
const commit = execFileSync('git', ['rev-parse','HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const lines = rows.map(r => `${r.id} ${r.result} ${r.title}: ${r.detail}`);
const summary = `${rows.length - failures} passed, ${failures} failed; ${files.length} source files scanned`;
if (process.argv.includes('--json')) console.log(JSON.stringify({ commit, failures, rows, sourceFiles: files.length }));
else console.log([...lines,summary].join('\n'));
if (process.argv.includes('--write')) {
  const date = new Date().toISOString().slice(0,10);
  const dest = join(root,'docs/audit/2026-12-workspace/evidence',`probe-${date}.md`);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, `# Workspace discovery probe · ${date}\n\nBase: \`${commit}\` · ${process.platform} · Node ${process.version}. Reads working files. Synthetic local data only.\n\n\`\`\`text\n${lines.join('\n')}\n${summary}\n\`\`\`\n\nC01–C08 execute local code or migrated SQL. C09–C16 are source indicators. No remote service, browser or downloaded extension is exercised.\n`);
}
process.exitCode = failures ? 1 : 0;
