import {rm} from 'node:fs/promises';
import {createIssuer, proveAge, SUBJECTS} from './issuer.mjs';
import {runCli, readJson, writeJson, runtimeFile} from '../lib/cli.mjs';

const help = `Issuer CLI
  issue exact|above|below|leap   Ambil atribut sintetis
  show                         Tampilkan atribut PRIVAT di terminal ini
  prove <JSON atau @file>       Buat proof dari parameter sesi verifier
  help                         Tampilkan bantuan
  exit                         Keluar`;

try {
  const issuer = await createIssuer();
  let credential;
  const proofPath = runtimeFile('proof.json');
  await writeJson(runtimeFile('issuer-public.json'), issuer.publicKey);
  console.log('Kunci publik: runtime/issuer-public.json. Sekarang jalankan verifier di terminal lain.');
  await runCli('issuer', help, {
    async issue(subject) {
      credential = undefined;
      await rm(proofPath, {force: true});
      credential = issuer.issue(subject);
      console.log(`ATRIBUT SIAP: ${SUBJECTS[subject].label} (${SUBJECTS[subject].birthDate}). Data privat disimpan di memori issuer.`);
    },
    async show() {
      if (!credential) throw new Error('Belum ada atribut. Jalankan issue terlebih dahulu.');
      console.log(JSON.stringify(credential));
    },
    async prove(input) {
      await rm(proofPath, {force: true});
      const proof = await proveAge(credential, await readJson(input));
      await writeJson(proofPath, proof);
      console.log('PROOF SIAP: runtime/proof.json. Masukkan manual ke verifier: verify @runtime/proof.json');
      console.log(JSON.stringify(proof));
    }
  });
  process.exit(0); // snarkjs workers otherwise keep an idle CLI alive.
} catch (error) {
  console.error(`GAGAL: ${error.message}`);
  process.exit(1);
}
