import {randomBytes} from 'node:crypto';
import {buildEddsa} from 'circomlibjs';
import {groth16} from 'snarkjs';
import {fileURLToPath} from 'node:url';
import {parseDate, canonicalField} from '../lib/policy.mjs';

export const SUBJECTS = Object.freeze({
  below: {label: 'Di bawah batas', birthDate: '2010-12-02'},
  exact: {label: 'Tepat pada batas', birthDate: '2010-12-01'},
  above: {label: 'Di atas batas', birthDate: '2010-11-30'},
  leap: {label: 'Ulang tahun 29 Februari', birthDate: '2008-02-29'}
});

export async function createIssuer() {
  const eddsa = await buildEddsa();
  const key = randomBytes(32);
  const F = eddsa.babyJub.F;
  const scalar = x => F.toObject(x).toString();
  const pub = eddsa.prv2pub(key);
  const publicKey = {issuerAx: scalar(pub[0]), issuerAy: scalar(pub[1])};
  function issueDate(birthDate) {
    const encoded = parseDate(birthDate).encoded;
    const secret = BigInt('0x' + randomBytes(30).toString('hex'));
    const holder = eddsa.poseidon([secret]);
    const msg = eddsa.poseidon([BigInt(encoded), F.toObject(holder)]);
    const sig = eddsa.signPoseidon(key, msg);
    return {birthDate: String(encoded), secret: secret.toString(), R8x: scalar(sig.R8[0]), R8y: scalar(sig.R8[1]), S: sig.S.toString(), ...publicKey};
  }
  return {publicKey, issueDate, issue(subject) {
    if (!Object.hasOwn(SUBJECTS, subject)) throw new Error('Unknown synthetic subject');
    return issueDate(SUBJECTS[subject].birthDate);
  }};
}

export async function proveAge(credential, inputs) {
  if (!credential) throw new Error('Ambil atribut dengan perintah issue terlebih dahulu.');
  const fields = ['issuerAx', 'issuerAy', 'cutoffDate', 'referenceDate', 'minimumAge', 'challenge'];
  if (!inputs || Object.keys(inputs).length !== fields.length || !fields.every(key => canonicalField(inputs[key]))) {
    throw new Error('Parameter sesi verifier tidak valid.');
  }
  if (inputs.issuerAx !== credential.issuerAx || inputs.issuerAy !== credential.issuerAy) {
    throw new Error('Kunci issuer berbeda. Mulai ulang verifier setelah mengganti issuer.');
  }
  return groth16.fullProve(
    {...credential, ...inputs},
    fileURLToPath(new URL('../artifacts/age_js/age.wasm', import.meta.url)),
    fileURLToPath(new URL('../artifacts/age_final.zkey', import.meta.url))
  );
}
