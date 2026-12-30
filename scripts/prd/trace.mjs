// Cross-check the mirrored tables and worktree boundaries that the generic ledger checker cannot see.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const contract = 'ARCHITECTURE-DECISIONS.md';
const canonical = readFileSync(contract);
const sibling = path.join('..', contract);
if (existsSync(sibling)) {
  assert.ok(canonical.equals(readFileSync(sibling)), 'Architecture contract drift: the tracked and sibling files must be byte-identical');
}

const read = p => readFileSync(p,'utf8');
const ledger = JSON.parse(read('docs/prd/tasks.json'));
const prd = read('docs/prd/README.md');
const audit = read('docs/audit/2026-12-workspace/README.md');
const { tasks, requirements, findings, phases } = ledger;
const git = (...args) => execFileSync('git',args,{encoding:'utf8'});
const parsed=ts.getParsedCommandLineOfConfigFile(path.resolve('scripts/prd/tsconfig.json'),{},ts.sys);
assert.equal(parsed.errors.length,0,'Invalid scoped tsconfig');
const active=new Set(parsed.fileNames);
assert.ok(![...active].some(file=>file.startsWith(path.resolve('mailflare')+path.sep)),'Protected clone in tsconfig');
for (const file of git('ls-files','-z','--cached','--others','--exclude-standard').split('\0')) {
  if (/\.tsx?$/.test(file) && existsSync(file)) assert.ok(active.has(path.resolve(file)),`Product file excluded from TypeScript: ${file}`);
}
const unique = list => {
  const ids = new Set(list.map(t=>t.id));
  assert.equal(ids.size,list.length,'Duplicate ID');
  return ids;
};
const reqIds = unique(requirements);
const issueIds = unique(findings);
const phaseIds = unique(phases);
const taskIds = unique(tasks);
const required = [...prd.matchAll(/^\| (N?FR-\d+) \| (.+?) \| (\w+) \| (.+?) \| \[.*?\]\(\.\.\/(.+?)\) \| (.+?) \|$/gm)]
  .map(([,id,title,priority,phase,spec,acceptance])=>({id,title,priority,phase,spec,acceptance}));
assert.deepEqual(requirements,required,'PRD table differs from ledger');
assert.ok(requirements.length && tasks.length && findings.length && phases.length);
const baselineIssues = [...audit.matchAll(/^#### (GW-\d+) · (.+)$/gm)].map(([,id,title])=>({id,title}));
assert.deepEqual(findings.map(({id,title})=>({id,title})),baselineIssues,'Audit differs from ledger');
for (const f of findings) assert.ok(tasks.some(t=>t.findings.includes(f.id)),`Unmapped ${f.id}`);
function reference(target) {
  const [file,anchor] = target.split('#');
  assert.ok(file.startsWith('specs/gen-workspace/') && !file.includes('..'),target);
  const contents=read(`docs/${file}`);
  const headings=[...contents.matchAll(/^#+ (.*)$/gm)].map(([,h])=>h.toLowerCase().replace(/[^\p{L}\p{N} -]/gu,'').replaceAll(' ','-'));
  assert.ok(anchor && headings.includes(anchor),`Unresolved spec anchor: ${target}`);
}
for (const r of requirements) {
  reference(r.spec);
  const due=r.phase.split('→').at(-1);
  assert.ok(phaseIds.has(due) && tasks.some(t=>t.phase===due && t.reqs.includes(r.id)),`No delivery-phase task for ${r.id}`);
}
const plans = new Map(phases.map(p=>[p.id,read(`docs/prd/phases/${p.id}-${p.slug}.md`)]));
for (const [i,p] of phases.entries()) {
  assert.ok(p.depends_on.every(id=>phases.slice(0,i).some(previous=>previous.id===id)),`Phase order: ${p.id}`);
  assert.ok(p.exit_criteria.length>=3 && p.exit_criteria.every(x=>plans.get(p.id).includes(x)),`Missing exit: ${p.id}`);
  assert.ok(tasks.some(t=>t.wave===Object.keys(p.waves).at(-1) && t.lane==='Z'),`Missing integration: ${p.id}`);
  for (const w of Object.keys(p.waves)) assert.ok(tasks.some(t=>t.wave===w),`Empty wave: ${w}`);
}
for (const t of tasks) {
  reference(t.spec);
  assert.ok(t.reqs.length && t.reqs.every(id=>reqIds.has(id)),`Bad requirement: ${t.id}`);
  assert.ok(t.findings.every(id=>issueIds.has(id)),`Bad finding: ${t.id}`);
  assert.ok(t.depends_on.every(id=>{
    const dep=tasks.find(d=>d.id===id);
    return taskIds.has(id) && dep.wave!==t.wave && Number(dep.phase.slice(1))<=Number(t.phase.slice(1));
  }),`Non-independent wave: ${t.id}`);
  assert.ok(t.test && t.files.length && t.acceptance.length && t.acceptance.length<=5,`Incomplete task: ${t.id}`);
  const plan=plans.get(t.phase);
  const row=`| ${t.id} | ${t.lane} | ${t.title} | ${t.depends_on.join(', ')||'—'} | ${t.size} | ${t.reqs.join(', ')} | ${t.acceptance[0]} |`;
  assert.ok(plan.includes(row),`Stale task snapshot: ${t.id}`);
  for (const file of t.files) {
    assert.ok(!/^(?:\/|mailflare\/|mailflare\.config\.json|extensions\/)|(?:^|\/)\.\.(?:\/|$)/.test(file),`Protected ownership: ${file}`);
    if (!file.endsWith(' (new)') && !['done','deferred'].includes(t.status)) assert.ok(existsSync(file),`Missing path on ${t.id}: ${file}`);
  }
  if (t.status==='done') {
    assert.equal(t.verification?.verdict,'approve',`No independent verdict: ${t.id}`);
    for (const a of t.acceptance) assert.ok(t.verification.criteria.some(c=>c.criterion===a && c.status==='met' && c.evidence?.trim()),`Missing evidence: ${t.id}`);
  }
}
for (const [,decision,task] of prd.matchAll(/^\| (DR-\d+) \| .*? \| P\d+-W\d+ \| (P\d+-[A-Z]\d+) \|$/gm)) {
  assert.ok(tasks.find(t=>t.id===task)?.title.includes(decision),`Unlinked ${decision}`);
}
const base = process.argv[2];
if (base) {
  assert.match(base,/^[0-9a-f]{40,64}$/);
  const names=opts=>git('diff','--no-renames','--name-only','-z',opts,base).split('\0').filter(Boolean);
  const removed=names('--diff-filter=D');
  assert.ok(!removed.some(f=>/^tests\/.*\.(?:test|spec)\./.test(f)), 'A regression test file was removed');
  const files=[...names('--diff-filter=ACMR'),...git('ls-files','--others','--exclude-standard','-z').split('\0').filter(Boolean)];
  assert.ok(!files.some(f=>/^(?:mailflare\.config\.json|mailflare\/|inbuxawebmail\/|extensions\/)/.test(f)), 'Protected path changed');
  if (files.includes('src/db/schema/index.ts')) {
    for (const folder of ['migrations','migrations-pg','migrations-mysql']) {
      assert.ok(files.some(f=>f.startsWith(`drizzle/${folder}/`) && f.endsWith('.sql')),`Missing ${folder} migration`);
    }
  }
  for (const f of [...names('--diff-filter=M'),...removed]) assert.ok(!/^drizzle\/migrations[^/]*\/.*\.sql$/.test(f),`Applied migration changed: ${f}`);
  const baseline='scripts/prd/gate-baseline.json';
  if (git('ls-tree','--name-only',base,'--',baseline).trim()) {
    const old=JSON.parse(git('show',`${base}:${baseline}`));
    const current=JSON.parse(read(baseline));
    for (const [k,v] of Object.entries(old)) if (typeof v==='number') assert.ok(typeof current[k]==='number' && current[k]<=v,`Raised or missing baseline ${k}`);
  }
}
for (const file of ['docs/prd/README.md','docs/prd/EXECUTION.md','docs/prd/LOCAL-HANDOFF.md','docs/specs/gen-workspace/README.md']) {
  for (const [,target] of read(file).matchAll(/\]\((?!https?:|#)([^)#]+)/g)) {
    assert.ok(existsSync(path.resolve(path.dirname(file),target)),`${file}: missing ${target}`);
  }
}
console.log(`Trace: ${requirements.length} requirements, ${findings.length} findings, ${tasks.length} tasks across ${phases.length} phases; no gaps`);
