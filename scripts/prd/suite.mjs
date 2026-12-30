// Keep plugin normalization and production generation out of the operator's checkout.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const [mode,base] = process.argv.slice(2);
assert.ok(['task','full','build'].includes(mode));
const git = (...args) => execFileSync('git',args,{encoding:'utf8'}).split('\0').filter(Boolean);
const local = process.cwd();
const changed = () => [...git('diff','--name-only','-z','--diff-filter=ACMR',base), ...git('ls-files','--others','--exclude-standard','-z')];
function run(cwd,exe,args) {
  const r = spawnSync(exe,args,{cwd,encoding:'utf8',maxBuffer:128*1024*1024,
    env:{...process.env,CI:'true',NEXT_TELEMETRY_DISABLED:'1',NO_COLOR:'1'}});
  if (r.error) throw r.error;
  if (r.status !== 0) {
    const lines = r.stdout.split('\n');
    for (const [i,line] of lines.entries()) if (/^not ok |^✖ |^Error:/.test(line)) console.error(lines.slice(i,i+12).join('\n'));
    console.error(r.stdout.slice(-2500),r.stderr.slice(-2500));
    throw new Error(`${exe} ${args.slice(0,3).join(' ')} failed (${r.status ?? r.signal})`);
  }
  return r.stdout;
}
function test(cwd,files) {
  const out = run(cwd,process.execPath,['--test','--test-reporter=tap','--test-concurrency=4',...files]);
  const values = Object.fromEntries(['tests','pass','fail','cancelled','skipped','todo'].map(k => {
    const m=out.match(new RegExp(`^# ${k} (\\d+)$`,'m'));
    assert.ok(m,`Missing TAP summary: ${k}`);
    return [k,Number(m[1])];
  }));
  assert.ok(values.pass>0 && !values.fail && !values.cancelled);
  const summary = out.split('\n').filter(line=>/^ok .*# (SKIP|TODO)/.test(line));
  fs.mkdirSync('scripts/prd/.reports',{recursive:true});
  fs.writeFileSync(`scripts/prd/.reports/${mode}-tests.json`,JSON.stringify({files:files.length,values,declaredSkips:summary},null,2)+'\n');
  return values;
}
if (mode==='task') {
  for (const f of ['src/lib/migrations/bundle.json','src/plugins/generated-platform.ts','src/plugins/generated-app-routes.ts']) {
    assert.ok(fs.existsSync(f),`Missing ${f}; prepare a disposable checkout with npm run db:bundle first`);
  }
  const names = ['oidc-protocol','database-dialects','backup-table-list','dav-handler','storage-selection','plugin-list','shared-file-notice','booking-rate-limit','mcp-host-validation','calendar-rrule','contacts-vcard'];
  const files = new Set(names.map(n=>`tests/${n}.test.mjs`));
  for (const f of changed()) if (/^tests\/.*\.test\.mjs$/.test(f)) files.add(f);
  const r = test(local,[...files]);
  console.log(`Task suite: ${files.size} files; ${r.pass} passed, ${r.skipped} skipped, ${r.todo} todo, ${r.fail} failed`);
} else {
  const dir = fs.mkdtempSync(path.join(tmpdir(),'workspace-prd-'));
  const options = {recursive:true,verbatimSymlinks:true,mode:fs.constants.COPYFILE_FICLONE};
  try {
    for (const f of git('ls-files','--cached','--others','--exclude-standard','-z')) {
      if (/^(?:mailflare\/|mailflare\.config\.json$|\.env(?:$|\.)|\.dev\.vars$)/.test(f)) continue;
      if (!fs.existsSync(f)) continue;
      assert.ok(fs.lstatSync(f).isFile(), `Unexpected non-file input: ${f}`);
      fs.mkdirSync(path.dirname(path.join(dir,f)),{recursive:true});
      fs.copyFileSync(f,path.join(dir,f),fs.constants.COPYFILE_FICLONE);
    }
    // Re-create the resolver's absolute plugin links inside the isolated tree.
    fs.cpSync('node_modules',path.join(dir,'node_modules'),{...options,filter:f=>!/^node_modules\/@mailflare\/plugin-(?!sdk$)[^/]+$/.test(f)});
    fs.cpSync('extensions',path.join(dir,'extensions'),options);
    run(dir,'npm',['run','db:bundle']);
    for (const file of ['bundle-postgres.json','bundle-mysql.json']) {
      const target=path.join('src/lib/migrations',file);
      assert.ok(fs.readFileSync(target).equals(fs.readFileSync(path.join(dir,target))),`Stale tracked migration bundle: ${file}`);
    }
    if (mode==='build') {
      run(dir,'npm',['run','build']);
      console.log('Build: npm run build completed in an isolated checkout');
    } else {
      const files=fs.readdirSync(path.join(dir,'tests')).filter(f=>f.endsWith('.test.mjs')).map(f=>`tests/${f}`);
      const pluginTests=run(dir,process.execPath,['scripts/plugin-tests.mjs']).trim().split('\n').filter(Boolean);
      assert.ok(files.length && pluginTests.length,'Missing core or pinned plugin tests');
      // Preserve the active links and test precisely the trees the build validated.
      for (const name of fs.readdirSync(path.join(dir,'extensions')).filter(name=>!name.includes('@'))) {
        const link = path.join(dir,'extensions',name);
        if (!fs.lstatSync(link).isSymbolicLink()) continue;
        assert.equal(path.dirname(fs.realpathSync(link)),fs.realpathSync(path.join(dir,'extensions')));
      }
      const {fail,cancelled,skipped,todo,pass} = test(dir,[...files,...pluginTests]);
      console.log(JSON.stringify({metrics:{fail,cancelled,skipped,todo},pass,core:files.length,plugins:pluginTests.length}));
    }
  } finally {
    fs.rmSync(dir,{force:true,recursive:true});
  }
}
