import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

if (process.argv[2] === 'lint') {
  const r = spawnSync('node_modules/.bin/vp', ['lint', '.', '--ignore-pattern=mailflare/**', '--format=json'], {
    encoding: 'utf8', maxBuffer: 128 * 1024 * 1024,
  });
  if (r.error) throw r.error;
  const report = JSON.parse(r.stdout);
  assert.ok(Array.isArray(report.diagnostics) && report.number_of_files > 0, 'No lint report');
  const errors = report.diagnostics.filter(d => d.severity === 'error');
  if (r.status !== 0 || errors.length) {
    console.error(r.stderr,errors.slice(0,10).map(d=>`${d.filename}: ${d.message}`).join('\n'));
    process.exit(1);
  }
  console.log(JSON.stringify({ warnings: report.diagnostics.length, files: report.number_of_files }));
} else {
  const probe = spawnSync(process.execPath, ['scripts/prd/workspace-probe.mjs', '--json'], {encoding:'utf8'});
  if (probe.error) throw probe.error;
  const result = JSON.parse(probe.stdout);
  const failed = result.rows.filter(r => r.result === 'FAIL');
  assert.equal(probe.status, failed.length ? 1 : 0, probe.stderr);
  assert.equal(failed.length, result.failures);
  assert.equal(result.rows.length, 16);
  const metrics = {};
  for (const [i,row] of result.rows.entries()) {
    assert.equal(row.id,`C${String(i+1).padStart(2,'0')}`);
    assert.ok(['PASS','FAIL'].includes(row.result));
    if (i < 6) assert.equal(row.result,'PASS',`${row.id}: ${row.detail}`);
    else metrics[row.id] = Number(row.result === 'FAIL');
  }
  console.log(JSON.stringify({metrics}));
}
