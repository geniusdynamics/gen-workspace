// Check the common Genius ID convention without reading any installation configuration.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const read = file => readFileSync(file,'utf8');
const issuer = 'https://genius.africa';
const internal = 'http://zitadel:8080';
const keys = ['ENABLED','ISSUER_URL','INTERNAL_URL','CLIENT_ID','CLIENT_SECRET','AUDIENCE','ORG_CLAIM','ROLE_CLAIM'];
const allowed = new Set(keys.map(k=>'GENIUSID_'+k));
const edge = 'docs/specs/gen-workspace/06-edge.md';
const clients = ['gen-workspace-web','gen-drive-server','gen-drive-desktop'];

function checkTarget(text, file) {
  assert.doesNotMatch(text,/\bauth\.\$\{ROOT_DOMAIN\}/,`${file}: incorrect public host`);
  assert.doesNotMatch(text,/\b(?:[A-Z0-9]+_)*(?:OIDC|ZITADEL)_[A-Z_*]+/,`${file}: noncanonical identity name`);
  for (const [key] of text.matchAll(/\bGENIUSID_[A-Z_]+/g)) assert.ok(allowed.has(key),`${file}: unknown ${key}`);
}

function checkExamples(text) {
  for (const [,part] of text.matchAll(/```dotenv\n([\s\S]*?)\n```/g)) assert.ok(part.split('\n').length<=5);
  text=text.replaceAll('\n```\n\n```dotenv\n','\n'); // Adjacent fragments form one client example.
  const blocks=[...text.matchAll(/```dotenv\n([\s\S]*?)\n```/g)].map(m=>m[1]).filter(s=>s.includes('GENIUSID_'));
  assert.equal(blocks.length,clients.length,'Expected one complete example per client');
  for (const [i,block] of blocks.entries()) {
    const pairs=block.split('\n').filter(l=>l.startsWith('GENIUSID_')).map(l=>l.split('='));
    const env=Object.fromEntries(pairs);
    const expected=new Set(allowed);
    if (i===2) {
      expected.delete('GENIUSID_INTERNAL_URL');
      expected.delete('GENIUSID_CLIENT_SECRET');
    } else {
      assert.equal(env.GENIUSID_INTERNAL_URL,internal);
      assert.match(env.GENIUSID_CLIENT_SECRET,/^<[^>]+>$/);
    }
    assert.equal(pairs.length,expected.size);
    assert.deepEqual(new Set(Object.keys(env)),expected);
    assert.equal(env.GENIUSID_CLIENT_ID,clients[i]);
    assert.equal(env.GENIUSID_ENABLED,'true');
    assert.equal(env.GENIUSID_ISSUER_URL,issuer);
    assert.equal(env.GENIUSID_ORG_CLAIM,'genius_entitlements.org_id');
    assert.equal(env.GENIUSID_ROLE_CLAIM,'genius_entitlements.roles');
    assert.equal(env.GENIUSID_AUDIENCE,i===0?'<workspace-api-audience>':'<drive-api-audience>');
  }
}

for (const root of ['docs/specs','docs/prd','.claude/workflows']) {
  for (const name of readdirSync(root,{recursive:true})) {
    if (!/\.(?:md|js|json)$/.test(name) || name==='prd.config.json') continue;
    const file=join(root,name);
    const text=read(file);
    const target=file===edge?text.replace(/^### Legacy transition mapping\n\n[^\n]+$/m,''):text;
    checkTarget(target,file);
  }
}
const examples=read(edge);
checkExamples(examples);
for (const file of ['docs/prd/README.md','docs/prd/LOCAL-HANDOFF.md','docs/prd/tasks.json','docs/specs/gen-workspace/01-identity.md']) {
  const text=read(file);
  assert.ok(text.includes('Genius ID') && text.includes(issuer),`${file}: missing Genius ID issuer`);
}
const {tasks}=JSON.parse(read('docs/prd/tasks.json'));
const acceptance=tasks.find(t=>t.id==='P1-E02').acceptance.join(' ');
for (const key of allowed) assert.ok(acceptance.includes(key),`P1-E02: missing ${key}`);
// Mutation controls ensure the checks still reject a bad issuer and a secret in a public build.
assert.throws(()=>checkExamples(examples.replace(issuer+'\n',internal+'\n')));
assert.throws(()=>checkExamples(examples.replace('=<workspace-api-audience>','=<drive-api-audience>')));
assert.throws(()=>checkExamples(examples.replace('=genius_entitlements.org_id','=org_id')));
assert.throws(()=>checkExamples(examples.replace('=genius_entitlements.roles','=roles')));
assert.throws(()=>checkExamples(examples.replace('=gen-drive-server','=gen-workspace-web')));
assert.throws(()=>checkExamples(examples.replace('=<drive-runtime-secret>','=')));
assert.throws(()=>checkExamples(examples.replace('GENIUSID_CLIENT_ID=gen-drive-desktop','GENIUSID_CLIENT_ID=gen-drive-desktop\nGENIUSID_CLIENT_SECRET=<invalid>')));
assert.throws(()=>checkTarget('PRODUCT_OIDC_CLIENT_ID=example','fixture'));
assert.throws(()=>checkTarget('auth.${ROOT_DOMAIN}','fixture'));
console.log('Genius ID: 8 shared keys, 3 distinct registrations, one public issuer; 9 rejection controls passed');
