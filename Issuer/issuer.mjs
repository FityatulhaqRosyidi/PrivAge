import {randomBytes} from 'node:crypto';
import {buildEddsa} from 'circomlibjs';
import {parseDate} from '../lib/policy.mjs';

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
