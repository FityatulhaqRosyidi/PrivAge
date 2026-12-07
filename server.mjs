import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createIssuer, SUBJECTS} from './Issuer/issuer.mjs';
import {createVerifier} from './Anstigram/verifier.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
async function readBody(req) {
  let total = 0;
  const chunks = [];
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 65536) throw new Error('Request too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
function json(res, status, value, headers = {}) {
  res.writeHead(status, {'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers});
  res.end(JSON.stringify(value));
}
function cookieId(req) { return /(?:^|;\s*)privage=([a-f0-9]{48})(?:;|$)/.exec(req.headers.cookie ?? '')?.[1]; }
function listen(server, port) { return new Promise((yes, no) => {server.once('error', no); server.listen(port, '127.0.0.1', yes);}); }

export async function startServers({verifierPort = 3100, issuerPort = 3101, policy} = {}) {
  const issuer = await createIssuer();
  const key = JSON.parse(await readFile(resolve(root, 'artifacts/verification_key.json'), 'utf8'));
  const verifier = createVerifier(issuer.publicKey, key, policy);
  let issuerOrigin;
  let verifierOrigin;
  const requestLog = [];
  const record = (role, req, status) => {
    requestLog.push({role, method: req.method, path: req.url?.split('?')[0], status});
    if (requestLog.length > 2000) requestLog.shift();
  };
  const web = http.createServer(async (req, res) => {
    res.on('finish', () => record('verifier', req, res.statusCode));
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (req.method === 'POST' && req.headers.origin && req.headers.origin !== verifierOrigin) return json(res, 403, {error: 'Origin rejected'});
      if (req.method === 'GET' && path === '/api/session') {
        const s = verifier.startSession();
        return json(res, 200, {inputs: s.inputs, policy: s.policy, issuerOrigin}, {'Set-Cookie': `privage=${s.id}; HttpOnly; SameSite=Strict; Path=/; Max-Age=300`});
      }
      if (req.method === 'POST' && path === '/api/verify') return json(res, 200, await verifier.verify(cookieId(req), await readBody(req)));
      if (req.method === 'POST' && path === '/api/register') return json(res, 201, verifier.register(cookieId(req), await readBody(req)));
      const assets = {
        '/': ['Anstigram/index.html', 'text/html; charset=utf-8'],
        '/app.js': ['Anstigram/app.js', 'application/javascript'],
        '/style.css': ['Anstigram/style.css', 'text/css'],
        '/snarkjs.min.js': ['node_modules/snarkjs/build/snarkjs.min.js', 'application/javascript'],
        '/age.wasm': ['artifacts/age_js/age.wasm', 'application/wasm'],
        '/age.zkey': ['artifacts/age_final.zkey', 'application/octet-stream']
      };
      if (req.method === 'GET' && Object.hasOwn(assets, path)) {
        const [file, type] = assets[path];
        res.writeHead(200, {'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'});
        return res.end(await readFile(resolve(root, file)));
      }
      json(res, 404, {error: 'Not found'});
    } catch (error) { json(res, 400, {error: error.message}); }
  });
  await listen(web, verifierPort);
  verifierOrigin = `http://127.0.0.1:${web.address().port}`;
  const issuing = http.createServer(async (req, res) => {
    res.on('finish', () => record('issuer', req, res.statusCode));
    if (req.headers.origin === verifierOrigin) {
      res.setHeader('Access-Control-Allow-Origin', verifierOrigin);
      res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    } else if (req.headers.origin) return json(res, 403, {error: 'Origin rejected'});
    try {
      if (req.method === 'OPTIONS') {res.writeHead(204); return res.end();}
      if (req.method === 'GET' && req.url === '/subjects') return json(res, 200, SUBJECTS);
      if (req.method === 'POST' && req.url === '/credential') {
        const body = await readBody(req);
        if (Object.keys(body).join(',') !== 'subject') throw new Error('Select a synthetic subject');
        return json(res, 200, {credential: issuer.issue(body.subject)});
      }
      json(res, 404, {error: 'Not found'});
    } catch (error) { json(res, 400, {error: error.message}); }
  });
  try { await listen(issuing, issuerPort); }
  catch (error) { web.close(); throw error; }
  issuerOrigin = `http://127.0.0.1:${issuing.address().port}`;
  return {verifierOrigin, issuerOrigin, requestLog, close: async () => {
    await Promise.all([web, issuing].map(s => new Promise(done => { s.close(done); s.closeAllConnections(); })));
  }};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const running = await startServers();
  console.log(`Anstigram: ${running.verifierOrigin}\nIssuer simulasi: ${running.issuerOrigin}`);
  process.on('SIGINT', async () => {await running.close(); process.exit(0);});
}
