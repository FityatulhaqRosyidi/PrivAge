import assert from 'node:assert/strict';
import {readFile, mkdir, mkdtemp, access} from 'node:fs/promises';
import {spawn} from 'node:child_process';
import {resolve} from 'node:path';
import {groth16, wtns} from 'snarkjs';
import {createIssuer, proveAge} from '../Issuer/issuer.mjs';
import {createVerifier} from '../Anstigram/verifier.mjs';
import {publicPolicy} from '../lib/policy.mjs';
import {ROOT, readJson, writeJson} from '../lib/cli.mjs';

const cases = [];
async function check(name, test) {
  try {await test(); cases.push({name, passed: true}); console.log('PASS', name);}
  catch (error) {cases.push({name, passed: false, error: error.message}); console.error('FAIL', name, error.message);}
}
const issuer = await createIssuer();
const key = JSON.parse(await readFile(resolve(ROOT, 'artifacts/verification_key.json'), 'utf8'));
const verifier = createVerifier(issuer.publicKey, key);
const exact = issuer.issue('exact');
const above = issuer.issue('above');
const below = issuer.issue('below');
const session = () => verifier.startSession();
const witness = input => wtns.calculate(input, resolve(ROOT, 'artifacts/age_js/age.wasm'), {type: 'mem'});
let goodSession;
let goodProof;

await check('Registrasi tanpa sesi/bukti ditolak', () => {
  assert.throws(() => verifier.register('missing', {username: 'missing'}));
  assert.throws(() => verifier.register(session().id, {username: 'no_proof'}));
});
await check('Permintaan tanpa proof ditolak', () => assert.rejects(verifier.verify(session().id, {})));
await check('Di bawah batas gagal membentuk witness', () => assert.rejects(witness({...below, ...session().inputs})));
await check('Tepat pada batas diterima dan akun dibuat', async () => {
  goodSession = session(); goodProof = await proveAge(exact, goodSession.inputs);
  assert.equal((await verifier.verify(goodSession.id, goodProof)).valid, true);
  assert.equal(verifier.register(goodSession.id, {username: 'boundary'}).username, 'boundary');
});
await check('Di atas batas diterima; paket hanya berisi data publik', async () => {
  const s = session(); const proof = await proveAge(above, s.inputs);
  assert.equal((await verifier.verify(s.id, proof)).valid, true);
  assert.deepEqual(Object.keys(proof).sort(), ['proof', 'publicSignals']);
  const text = JSON.stringify(proof);
  for (const field of ['birthDate', 'secret', 'R8x', 'R8y', 'S']) {
    assert.ok(!text.includes(`"${field}"`));
    assert.ok(!text.includes(`"${above[field]}"`));
  }
});
for (const [name, changes] of [
  ['Tanggal lahir diubah', {birthDate: above.birthDate}],
  ['Tanda tangan diubah', {S: (BigInt(exact.S) + 1n).toString()}],
  ['Rahasia diubah', {secret: (BigInt(exact.secret) + 1n).toString()}],
  ['Tanda tangan kosong', {S: '0', R8x: '0', R8y: '0'}]
]) await check(name + ' ditolak rangkaian', () => assert.rejects(witness({...exact, ...session().inputs, ...changes})));
await check('Proof sah dari issuer asing ditolak', async () => {
  const rogue = await createIssuer(); const c = rogue.issue('exact'); const s = session();
  const p = await proveAge(c, {...s.inputs, ...rogue.publicKey});
  assert.equal(await groth16.verify(key, p.publicSignals, p.proof), true);
  await assert.rejects(verifier.verify(s.id, p), /context/);
});
await check('Proof rusak dan tidak lengkap ditolak', async () => {
  const s = session(); const p = await proveAge(exact, s.inputs);
  const damaged = structuredClone(p); damaged.proof.pi_a[0] = (BigInt(damaged.proof.pi_a[0]) + 1n).toString();
  await assert.rejects(verifier.verify(s.id, damaged));
  delete p.proof.pi_b; await assert.rejects(verifier.verify(s.id, p));
});
await check('Replay pada sesi sama dan sesi berbeda ditolak', async () => {
  await assert.rejects(verifier.verify(goodSession.id, goodProof));
  assert.throws(() => verifier.register(goodSession.id, {username: 'second_account'}));
  await assert.rejects(verifier.verify(session().id, goodProof), /context/);
});
await check('Mengganti challenge tidak memperbaiki proof lama', async () => {
  const s = session(); const p = structuredClone(goodProof); p.publicSignals[6] = s.inputs.challenge;
  await assert.rejects(verifier.verify(s.id, p), /verification failed/);
});
for (const [field, value] of [['minimumAge', '15'], ['referenceDate', '20261202'], ['cutoffDate', '20101202']]) {
  await check(`Parameter ${field} berbeda ditolak`, async () => {
    const s = session(); const p = await proveAge(exact, {...s.inputs, [field]: value});
    await assert.rejects(verifier.verify(s.id, p), /context/);
  });
}
await check('Field privat dan bilangan publik tidak sah ditolak', async () => {
  await assert.rejects(verifier.verify(session().id, {...goodProof, secret: 'private'}), /Only proof/);
  const p = structuredClone(goodProof); p.publicSignals[0] = '-1';
  await assert.rejects(verifier.verify(session().id, p), /Invalid public signals/);
});
await check('Tanggal tidak sah dan aturan kabisat', async () => {
  assert.throws(() => issuer.issueDate('2010-02-30'));
  const c = issuer.issue('leap'); const s = session();
  await assert.rejects(witness({...c, ...s.inputs, ...publicPolicy({referenceDate: '2026-02-28', minimumAge: 18})}));
  await witness({...c, ...s.inputs, ...publicPolicy({referenceDate: '2026-03-01', minimumAge: 18})});
});
await check('Issuer membutuhkan atribut dan parameter sesi yang valid', async () => {
  await assert.rejects(proveAge(undefined, session().inputs));
  await assert.rejects(proveAge(exact, {...session().inputs, secret: 'extra'}));
  await assert.rejects(proveAge(exact, {...session().inputs, issuerAx: '1'}));
});
await check('Input JSON rusak, terlalu besar, dan file hilang ditolak', async () => {
  await assert.rejects(readJson('{invalid'));
  await assert.rejects(readJson(' '.repeat(65537)), /64 KiB/);
  await assert.rejects(readJson('@file-that-does-not-exist.json'));
});

// Exercise the two real CLI processes. Transfer JSON exactly as a user would.
await check('Dua proses CLI: paste JSON, file manual, registrasi, replay, dan gagal usia', async () => {
  await mkdir(resolve(ROOT, '.naskah-work'), {recursive: true});
  const runtime = await mkdtemp(resolve(ROOT, '.naskah-work/cli-test-'));
  const children = [];
  function launch(file) {
    const child = spawn(process.execPath, [resolve(ROOT, file)], {
      cwd: ROOT, env: {...process.env, PRIVAGE_RUNTIME_DIR: runtime}, windowsHide: true,
      stdio: ['pipe', 'pipe', 'pipe']
    });
    children.push(child);
    let output = '';
    child.stdout.on('data', chunk => {output += chunk;});
    child.stderr.on('data', chunk => {output += chunk;});
    async function waitFor(text, offset = 0) {
      const deadline = Date.now() + 60000;
      while (!output.slice(offset).includes(text)) {
        if (child.exitCode !== null || Date.now() > deadline) throw new Error(`Menunggu ${text}: ${output}`);
        await new Promise(done => setTimeout(done, 25));
      }
    }
    return {child, waitFor, async send(line, expected) {
      const offset = output.length; child.stdin.write(line + '\n'); await waitFor(expected, offset);
    }};
  }
  try {
    const issuing = launch('Issuer/cli.mjs'); await issuing.waitFor('Issuer CLI');
    const checking = launch('Anstigram/cli.mjs'); await checking.waitFor('Verifier CLI');
    await checking.send('verify {}', 'GAGAL:');
    await issuing.send('issue exact', 'ATRIBUT SIAP');
    await checking.send('session', 'SESI SIAP');
    const request = JSON.parse(await readFile(resolve(runtime, 'request.json'), 'utf8'));
    await issuing.send('prove ' + JSON.stringify(request), 'PROOF SIAP');
    const packet = JSON.parse(await readFile(resolve(runtime, 'proof.json'), 'utf8'));
    assert.deepEqual(Object.keys(packet).sort(), ['proof', 'publicSignals']);
    await checking.send('verify ' + JSON.stringify(packet), 'PROOF DITERIMA');
    await checking.send('register cli_user', 'AKUN DIBUAT');
    await checking.send('verify ' + JSON.stringify(packet), 'GAGAL:');
    await checking.send('session', 'SESI SIAP');
    await checking.send('verify ' + JSON.stringify(packet), 'GAGAL:');
    await issuing.send('issue below', 'ATRIBUT SIAP');
    await issuing.send('prove @' + resolve(runtime, 'request.json'), 'GAGAL:');
    await assert.rejects(access(resolve(runtime, 'proof.json'))); // No stale proof file.
    await checking.send('register underage_user', 'GAGAL:');
    await issuing.send('issue above', 'ATRIBUT SIAP');
    await issuing.send('prove @' + resolve(runtime, 'request.json'), 'PROOF SIAP');
    await checking.send('verify @' + resolve(runtime, 'proof.json'), 'PROOF DITERIMA');
    await checking.send('register cli_above', 'AKUN DIBUAT');
    await Promise.all(children.map(child => new Promise((done, fail) => {
      child.once('exit', code => code === 0 ? done() : fail(new Error(`CLI exit ${code}`)));
      child.stdin.end('exit\n');
    })));
  } finally {for (const child of children) if (child.exitCode === null) child.kill();}
});

const report = {recordedAt: new Date().toISOString(), scope: 'CLI regression; not a replacement for the historical web benchmark',
  node: process.version, passed: cases.filter(c => c.passed).length, total: cases.length, cases};
await writeJson(resolve(ROOT, 'results/cli-tests.json'), report);
console.log(`${report.passed}/${report.total} pemeriksaan lulus. Hasil: results/cli-tests.json`);
process.exit(report.passed === report.total ? 0 : 1);
