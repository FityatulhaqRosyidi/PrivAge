import {randomBytes, randomUUID} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {groth16} from 'snarkjs';
import {POLICY, publicPolicy, canonicalField} from '../lib/policy.mjs';

export function createVerifier(publicKey, verificationKey, policy = POLICY) {
  const sessions = new Map();
  const accounts = new Map();
  const parameters = publicPolicy(policy);
  function session(id) {
    const found = sessions.get(id);
    if (!found || found.expires <= Date.now()) throw new Error('Session missing or expired');
    return found;
  }
  return {
    policy,
    startSession() {
      for (const [id, s] of sessions) if (s.expires <= Date.now()) sessions.delete(id);
      if (sessions.size >= 1024) throw new Error('Session capacity reached');
      const id = randomBytes(24).toString('hex');
      const challenge = BigInt('0x' + randomBytes(16).toString('hex')).toString();
      sessions.set(id, {challenge, expires: Date.now() + 300000, verified: false, registered: false, inFlight: false});
      return {id, inputs: {...publicKey, ...parameters, challenge}, policy};
    },
    async verify(id, body) {
      const s = session(id);
      if (s.verified || s.registered || s.inFlight) throw new Error('Session already used or verification pending');
      if (!body || Object.keys(body).sort().join(',') !== 'proof,publicSignals') throw new Error('Only proof and public signals are accepted');
      const signals = body.publicSignals;
      if (!Array.isArray(signals) || signals.length !== 7 || !signals.every(canonicalField)) throw new Error('Invalid public signals');
      const expected = [publicKey.issuerAx, publicKey.issuerAy, parameters.cutoffDate, parameters.referenceDate, parameters.minimumAge, s.challenge];
      if (expected.some((value, i) => value !== signals[i + 1])) throw new Error('Proof context does not match registration policy');
      if (!body.proof || body.proof.protocol !== 'groth16' || body.proof.curve !== 'bn128') throw new Error('Invalid proof format');
      s.inFlight = true;
      try {
        const start = performance.now();
        const valid = await groth16.verify(verificationKey, signals, body.proof);
        const verificationMs = performance.now() - start;
        if (!valid) throw new Error('Cryptographic verification failed');
        s.verified = true;
        return {valid: true, canRegister: true, verificationMs};
      } finally { s.inFlight = false; }
    },
    register(id, body) {
      const s = session(id);
      if (!s.verified || s.registered) throw new Error('A fresh verified session is required');
      if (!body || Object.keys(body).join(',') !== 'username' || typeof body.username !== 'string' || !/^[a-zA-Z0-9_]{3,24}$/.test(body.username)) throw new Error('Invalid username');
      if (accounts.has(body.username)) throw new Error('Username already exists');
      const account = {id: randomUUID(), username: body.username};
      accounts.set(body.username, account);
      s.registered = true;
      return account;
    }
  };
}
