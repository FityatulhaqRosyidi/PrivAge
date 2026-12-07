import assert from 'node:assert/strict';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {groth16, wtns} from 'snarkjs';
import {startServers} from '../server.mjs';
import {createIssuer} from '../Issuer/issuer.mjs';
import {publicPolicy, parseDate} from '../lib/policy.mjs';

await mkdir('results', {recursive: true});
const system = await startServers({verifierPort: 0, issuerPort: 0});
const wasm = 'artifacts/age_js/age.wasm';
const zkey = 'artifacts/age_final.zkey';
const cases = [];
const samples = [];
async function check(name, action) {
  const start = performance.now();
  try {const detail = await action(); cases.push({name, passed: true, elapsedMs: performance.now() - start, detail}); console.log('PASS', name);}
  catch (e) {cases.push({name, passed: false, error: e.message}); console.error('FAIL', name, e.message);}
}
async function session() {
  const r = await fetch(system.verifierOrigin + '/api/session');
  assert.equal(r.status, 200);
  return {...await r.json(), cookie: r.headers.get('set-cookie').split(';')[0]};
}
async function post(s, path, body) {
  const r = await fetch(system.verifierOrigin + path, {method: 'POST', headers: {'Content-Type': 'application/json', Cookie: s.cookie}, body: JSON.stringify(body)});
  return {status: r.status, body: await r.json()};
}
async function credential(subject) {
  const r = await fetch(system.issuerOrigin + '/credential', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({subject})});
  assert.equal(r.status, 200);
  return (await r.json()).credential;
}
const witness = async input => wtns.calculate(input, wasm, {type: 'mem'});
const prove = input => groth16.fullProve(input, wasm, zkey);
const below = await credential('below');
const exact = await credential('exact');
const above = await credential('above');
let accepted;
let goodSession;
let transcript;
try {
  await check('Registrasi tanpa bukti ditolak', async () => {assert.equal((await post(await session(), '/api/register', {username: 'no_proof'})).status, 400);});
  await check('Permintaan verifikasi tanpa bukti ditolak', async () => {assert.equal((await post(await session(), '/api/verify', {})).status, 400);});
  await check('Di bawah batas: witness gagal dan registrasi terkunci', async () => {
    const s = await session(); await assert.rejects(witness({...below, ...s.inputs}));
    assert.equal((await post(s, '/api/register', {username: 'under_age'})).status, 400);
  });
  await check('Tepat pada batas: bukti diterima dan akun dibuat', async () => {
    goodSession = await session(); accepted = await prove({...exact, ...goodSession.inputs});
    const r = await post(goodSession, '/api/verify', accepted); assert.equal(r.status, 200);
    const account = await post(goodSession, '/api/register', {username: 'exact_boundary'}); assert.equal(account.status, 201);
    return {publicSignals: accepted.publicSignals.length};
  });
  await check('Di atas batas: bukti diterima', async () => {
    const s = await session(); const p = await prove({...above, ...s.inputs});
    const r = await post(s, '/api/verify', p); assert.equal(r.status, 200);
    transcript = {request: p, response: r.body};
  });
  await check('Tanggal lahir diubah tanpa tanda tangan baru: witness gagal', async () => {
    await assert.rejects(witness({...below, ...(await session()).inputs, birthDate: above.birthDate}));
  });
  await check('Tanda tangan diubah: witness gagal', async () => {
    await assert.rejects(witness({...exact, ...(await session()).inputs, S: (BigInt(exact.S) + 1n).toString()}));
  });
  await check('Rahasia pemegang diubah: witness gagal', async () => {
    await assert.rejects(witness({...exact, ...(await session()).inputs, secret: (BigInt(exact.secret) + 1n).toString()}));
  });
  await check('Atribut tanpa tanda tangan penerbit: witness gagal', async () => {
    await assert.rejects(witness({...exact, ...(await session()).inputs, R8x: '0', R8y: '0', S: '0'}));
  });
  await check('Bukti sah dari penerbit asing ditolak platform', async () => {
    const rogue = await createIssuer(); const c = rogue.issue('exact'); const s = await session();
    const p = await prove({...s.inputs, ...c}); assert.equal((await post(s, '/api/verify', p)).status, 400);
  });
  await check('Bukti rusak ditolak oleh verifikasi kriptografis', async () => {
    const s = await session(); const p = await prove({...exact, ...s.inputs}); p.proof.pi_a[0] = (BigInt(p.proof.pi_a[0]) + 1n).toString();
    const r = await post(s, '/api/verify', p); assert.equal(r.status, 400); return {reason: r.body.error};
  });
  await check('Bukti tidak lengkap ditolak', async () => {
    const s = await session(); const p = await prove({...exact, ...s.inputs}); delete p.proof.pi_b;
    assert.equal((await post(s, '/api/verify', p)).status, 400);
  });
  await check('Bukti tidak dapat dipakai ulang pada sesi sama', async () => {
    assert.equal((await post(goodSession, '/api/verify', accepted)).status, 400);
    assert.equal((await post(goodSession, '/api/register', {username: 'second_account'})).status, 400);
  });
  await check('Bukti tidak dapat dipakai pada sesi lain', async () => {assert.equal((await post(await session(), '/api/verify', accepted)).status, 400);});
  await check('Challenge publik dimodifikasi: bukti gagal kriptografis', async () => {
    const s = await session(); const p = structuredClone(accepted); p.publicSignals[6] = s.inputs.challenge;
    assert.equal((await post(s, '/api/verify', p)).status, 400);
  });
  for (const [name, changes] of [
    ['Ambang usia berbeda', {minimumAge: '15'}],
    ['Tanggal pemeriksaan berbeda', {referenceDate: '20261202'}],
    ['Tanggal batas berbeda', {cutoffDate: '20101202'}]
  ]) await check(name + ': bukti ditolak platform', async () => {
    const s = await session(); const p = await prove({...exact, ...s.inputs, ...changes});
    assert.equal((await post(s, '/api/verify', p)).status, 400);
  });
  await check('Kunci publik penerbit pada witness diganti: tanda tangan gagal', async () => {
    const rogue = await createIssuer(); await assert.rejects(witness({...exact, ...(await session()).inputs, ...rogue.publicKey}));
  });
  await check('Field privat tidak diterima endpoint verifier', async () => {
    assert.equal((await post(await session(), '/api/verify', {...accepted, secret: 'not_a_real_secret'})).status, 400);
  });
  await check('Tanggal tidak valid ditolak penerbit', async () => {
    const issuer = await createIssuer(); assert.throws(() => issuer.issueDate('2010-02-30')); assert.throws(() => parseDate('2010-13-01'));
  });
  await check('Batas ulang tahun kabisat mengikuti aturan 1 Maret', async () => {
    const c = await credential('leap'); const s = await session();
    const before = publicPolicy({referenceDate: '2026-02-28', minimumAge: 18});
    const after = publicPolicy({referenceDate: '2026-03-01', minimumAge: 18});
    await assert.rejects(witness({...c, ...s.inputs, ...before}));
    await witness({...c, ...s.inputs, ...after});
    return {before: before.cutoffDate, after: after.cutoffDate, scope: 'Witness constraints; separate from default demo policy'};
  });
  await check('Tanggal lahir, rahasia, dan tanda tangan tidak ada di transkrip verifier', async () => {
    assert.deepEqual(Object.keys(transcript.request).sort(), ['proof', 'publicSignals']);
    const publicText = JSON.stringify(transcript);
    for (const key of ['birthDate','secret','R8x','R8y','S']) assert.ok(!publicText.includes('"' + key + '"'));
    // Use the above-boundary case: in the exact-boundary case, birthDate happens
    // to equal the public cutoffDate. Equal numbers are not a private data flow.
    for (const value of [above.birthDate, above.secret, above.R8x, above.R8y, above.S]) assert.ok(!publicText.includes('"' + value + '"'));
    for (const key of ['birthDate','secret','R8x','R8y','S']) assert.ok(!JSON.stringify(system.requestLog).includes('"' + key + '"'));
    return {scope: 'Exact private field/value inspection; not a formal zero-knowledge or side-channel proof'};
  });

  // Warm-up is explicitly excluded. Setup/issuance and network are outside proving timer.
  const warm = await session(); await post(warm, '/api/verify', await prove({...exact, ...warm.inputs}));
  const count = 10;
  for (let i = 0; i < count; i++) {
    const s = await session(); const input = {...exact, ...s.inputs};
    const start = performance.now(); const p = await prove(input); const proofMs = performance.now() - start;
    const r = await post(s, '/api/verify', p); assert.equal(r.status, 200);
    samples.push({iteration: i + 1, proofMs, verificationMs: r.body.verificationMs,
      proofBytes: Buffer.byteLength(JSON.stringify(p.proof)), requestBytes: Buffer.byteLength(JSON.stringify(p))});
    console.log('MEASURE', i + 1, proofMs.toFixed(2), r.body.verificationMs.toFixed(2));
  }
  function summary(field) {
    const v = samples.map(s => s[field]).sort((a,b) => a-b); const mean = v.reduce((a,b) => a+b,0)/v.length;
    return {n: v.length, mean, median: (v[4]+v[5])/2, min: v[0], max: v.at(-1), sampleStdDev: Math.sqrt(v.reduce((a,b)=>a+(b-mean)**2,0)/(v.length-1))};
  }
  const pkg = JSON.parse(await readFile('package.json', 'utf8'));
  const sourceHashes = {};
  for (const file of ['package-lock.json','circuits/age.circom','Issuer/issuer.mjs','Anstigram/verifier.mjs','lib/policy.mjs','server.mjs','scripts/evaluate.mjs']) {
    sourceHashes[file] = createHash('sha256').update(await readFile(file)).digest('hex');
  }
  const report = {
    recordedAt: new Date().toISOString(), policy: {referenceDate: '2026-12-01', minimumAge:16},
    environment: {node: process.version, cpu: os.cpus()[0].model, logicalProcessors: os.cpus().length, memoryBytes: os.totalmem(), os: os.type(), release: os.release(), arch: os.arch(), dependencies: pkg.dependencies},
    methodology: {repetitions: count, warmupExcluded:1, proving: 'Node.js fullProve: witness calculation, local WASM/zkey loading, proof generation; excludes issuance, setup and HTTP', verification: 'Server groth16.verify only, resident verification key; excludes HTTP and policy checks', execution: 'Sequential, single host, no CPU isolation'},
    build: JSON.parse(await readFile('artifacts/manifest.json', 'utf8')), sourceHashes,
    compile: await readFile('artifacts/compile.txt', 'utf8'),
    cases, passed: cases.filter(c=>c.passed).length, total: cases.length, samples,
    summary: Object.fromEntries(['proofMs','verificationMs','proofBytes','requestBytes'].map(k=>[k,summary(k)]))
  };
  await writeFile('results/evaluation.json', JSON.stringify(report,null,2));
  await writeFile('results/measurements.csv', 'iteration,proof_ms,verification_ms,proof_bytes,request_bytes\n'+samples.map(s=>[s.iteration,s.proofMs,s.verificationMs,s.proofBytes,s.requestBytes].join(',')).join('\n')+'\n');
  await writeFile('results/public-transcript.json', JSON.stringify(transcript,null,2));
  await writeFile('results/request-log.json', JSON.stringify(system.requestLog,null,2));
  console.log(JSON.stringify({passed:report.passed,total:report.total,summary:report.summary},null,2));
} finally {await system.close();}
process.exit(cases.every(c=>c.passed) ? 0 : 1);
