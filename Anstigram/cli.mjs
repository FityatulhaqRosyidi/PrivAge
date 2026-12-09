import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createVerifier} from './verifier.mjs';
import {canonicalField} from '../lib/policy.mjs';
import {ROOT, runCli, readJson, writeJson, runtimeFile} from '../lib/cli.mjs';

const help = `Verifier CLI
  session                      Buat sesi verifikasi baru (berlaku 5 menit)
  verify <JSON atau @file>      Masukkan proof secara manual
  register <username>           Daftar akun setelah proof diterima
  help                         Tampilkan bantuan
  exit                         Keluar`;

try {
  // Trust is configured at startup, never taken from the submitted proof.
  const publicKey = JSON.parse(await readFile(runtimeFile('issuer-public.json'), 'utf8'));
  if (!canonicalField(publicKey.issuerAx) || !canonicalField(publicKey.issuerAy)) throw new Error('Kunci publik issuer tidak valid.');
  const verificationKey = JSON.parse(await readFile(resolve(ROOT, 'artifacts/verification_key.json'), 'utf8'));
  const verifier = createVerifier(publicKey, verificationKey);
  let currentSession;
  const sessionId = () => {
    if (!currentSession) throw new Error('Buat sesi dengan perintah session terlebih dahulu.');
    return currentSession.id;
  };
  await runCli('verifier', help, {
    async session() {
      currentSession = verifier.startSession();
      await writeJson(runtimeFile('request.json'), currentSession.inputs);
      console.log('SESI SIAP: runtime/request.json. Masukkan ke issuer: prove @runtime/request.json');
      console.log(JSON.stringify(currentSession.inputs));
    },
    async verify(input) {
      const id = sessionId();
      await verifier.verify(id, await readJson(input));
      console.log('PROOF DITERIMA. Lanjutkan dengan register <username>.');
    },
    async register(username) {
      const account = verifier.register(sessionId(), {username});
      console.log(`AKUN DIBUAT: ${account.username} (${account.id})`);
    }
  });
  process.exit(0);
} catch (error) {
  console.error(`GAGAL: ${error.message}\nJalankan npm run issuer terlebih dahulu; jalankan npm run setup jika artefak belum tersedia.`);
  process.exit(1);
}
