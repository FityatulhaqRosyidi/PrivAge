/* Credentials and witness remain in this page's memory; never sent to Anstigram. */
(() => {
  let credential;
  const el = id => document.getElementById(id);
  async function request(url, options) {
    const response = await fetch(url, options);
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || 'Permintaan gagal');
    return body;
  }
  const post = data => ({method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)});
  el('issue').onclick = async () => {
    el('issue').disabled = true;
    el('prove').disabled = true;
    el('register').disabled = true;
    credential = undefined;
    el('registered').textContent = '';
    el('metrics').textContent = '';
    try {
      const session = await request('/api/session');
      const result = await request(session.issuerOrigin + '/credential', post({subject: el('subject').value}));
      credential = result.credential;
      el('issued').textContent = 'Atribut sintetis tersedia di memori browser.';
      el('status').textContent = '';
      el('prove').disabled = false;
    } catch (e) { el('issued').textContent = e.message; }
    finally { el('issue').disabled = false; }
  };
  el('prove').onclick = async () => {
    el('prove').disabled = true;
    el('issue').disabled = true;
    el('register').disabled = true;
    el('status').textContent = 'Membuat bukti di browser…';
    try {
      const session = await request('/api/session');
      const input = {...credential, ...session.inputs};
      const start = performance.now();
      const result = await snarkjs.groth16.fullProve(input, '/age.wasm', '/age.zkey');
      const proofMs = performance.now() - start;
      const verified = await request('/api/verify', post(result));
      const proofBytes = new TextEncoder().encode(JSON.stringify(result.proof)).length;
      el('status').textContent = 'Bukti diterima. Anda dapat melanjutkan registrasi.';
      el('metrics').textContent = `Pembuatan bukti (termasuk pemuatan berkas): ${proofMs.toFixed(2)} ms\nVerifikasi kriptografis: ${verified.verificationMs.toFixed(2)} ms\nBukti JSON: ${proofBytes} byte`;
      el('metrics').dataset.proofMs = proofMs;
      el('metrics').dataset.verificationMs = verified.verificationMs;
      el('metrics').dataset.proofBytes = proofBytes;
      el('register').disabled = false;
    } catch (e) {
      el('status').textContent = 'Bukti tidak dapat diterima. Registrasi tetap terkunci.';
      el('metrics').textContent = 'Periksa kelayakan usia dan atribut, lalu coba kembali.';
    } finally { el('prove').disabled = false; el('issue').disabled = false; }
  };
  el('register').onclick = async () => {
    el('register').disabled = true;
    try {
      const account = await request('/api/register', post({username: el('username').value}));
      el('registered').textContent = `Akun demo ${account.username} berhasil dibuat.`;
    } catch (e) {el('registered').textContent = e.message; el('register').disabled = false;}
  };
})();
