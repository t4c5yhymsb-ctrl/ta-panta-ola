// Τα Πάντα Όλα — Web Push relay (Cloudflare Worker, free tier)
// Bindings: KV namespace SUBS. Secrets: VAPID_PRIVATE (base64url), VAPID_PUBLIC, VAPID_SUBJECT (mailto:...)
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const normName = (n) => String(n||'').normalize('NFC').replace(/\s+/g,' ').trim().toLocaleLowerCase('el-GR').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const b64d = (s) => Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0));
async function vapidJWT(env, aud) {
  const enc = new TextEncoder();
  const header = b64u(enc.encode(JSON.stringify({ typ:'JWT', alg:'ES256' })));
  const payload = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now()/1000)+43200, sub: env.VAPID_SUBJECT || 'mailto:push@tapantaola.app' })));
  const pub = b64d(env.VAPID_PUBLIC);
  const key = await crypto.subtle.importKey('jwk', { kty:'EC', crv:'P-256',
    x: b64u(pub.slice(1,33)), y: b64u(pub.slice(33,65)), d: env.VAPID_PRIVATE }, { name:'ECDSA', namedCurve:'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name:'ECDSA', hash:'SHA-256' }, key, enc.encode(header+'.'+payload));
  return header+'.'+payload+'.'+b64u(sig);
}
async function encryptPayload(sub, payload) {
  const enc = new TextEncoder();
  const uaPub = b64d(sub.keys.p256dh), auth = b64d(sub.keys.auth);
  const kp = await crypto.subtle.generateKey({ name:'ECDH', namedCurve:'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name:'ECDH', namedCurve:'P-256' }, false, []);
  const shared = await crypto.subtle.deriveBits({ name:'ECDH', public: uaKey }, kp.privateKey, 256);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hkdf = async (ikm, saltBytes, info, len) => {
    const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name:'HKDF', hash:'SHA-256', salt: saltBytes, info }, k, len*8));
  };
  const keyInfo = new Uint8Array([...enc.encode('WebPush: info\0'), ...uaPub, ...asPub]);
  const ikm = await hkdf(shared, auth, keyInfo, 32);
  const cek = await hkdf(ikm, salt, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(ikm, salt, enc.encode('Content-Encoding: nonce\0'), 12);
  const plain = new Uint8Array([...enc.encode(payload), 2]); // delimiter, no padding
  const aesKey = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name:'AES-GCM', iv: nonce }, aesKey, plain));
  const header = new Uint8Array(16+4+1+65);
  header.set(salt,0); new DataView(header.buffer).setUint32(16, 4096); header[20]=65; header.set(asPub,21);
  return new Uint8Array([...header, ...cipher]);
}
async function sendPush(env, sub, payload) {
  const url = new URL(sub.endpoint);
  const jwt = await vapidJWT(env, url.origin);
  const body = await encryptPayload(sub, payload);
  return fetch(sub.endpoint, { method:'POST', body, headers: {
    'Content-Encoding':'aes128gcm', 'Content-Type':'application/octet-stream',
    'TTL':'86400', 'Urgency':'high',
    'Authorization': 'vapid t='+jwt+', k='+env.VAPID_PUBLIC } });
}
export default {
  async fetch(req, env) {
    const cors = { 'Access-Control-Allow-Origin':'*', 'Access-Control-Allow-Methods':'GET,POST,OPTIONS', 'Access-Control-Allow-Headers':'Content-Type' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const path = new URL(req.url).pathname;
    if (path === '/upload' && req.method === 'POST') {
      try {
        const form = await req.formData();
        const file = form.get('file');
        if (!file) return Response.json({ error:'no file' }, { status:400, headers: cors });
        for (const [endpoint, extra] of [['https://catbox.moe/user/api.php',{}],['https://litterbox.catbox.moe/resources/internals/api.php',{time:'72h'}]]) {
          try {
            const fd = new FormData();
            fd.append('reqtype','fileupload');
            for (const k in extra) fd.append(k, extra[k]);
            fd.append('fileToUpload', file, file.name || 'file');
            const r = await fetch(endpoint, { method:'POST', body: fd });
            const text = (await r.text()).trim();
            if (r.ok && /^https:\/\//.test(text)) return Response.json({ ok:true, url:text }, { headers: cors });
          } catch(e) {}
        }
        return Response.json({ error:'upload failed' }, { status:502, headers: cors });
      } catch(e) { return Response.json({ error:'bad upload' }, { status:400, headers: cors }); }
    }
    if (path === '/media' && req.method === 'GET') {
      const u = new URL(req.url).searchParams.get('u') || '';
      let target; try { target = new URL(u); } catch(e) { return new Response('bad', { status:400, headers: cors }); }
      const okHosts = ['files.catbox.moe','litterbox.catbox.moe','tmpfiles.org','filebin.net','storage.filebin.net','0x0.st','uguu.se','a.uguu.se','d.uguu.se'];
      if (!okHosts.includes(target.hostname)) return new Response('host not allowed', { status:403, headers: cors });
      const r = await fetch(target.toString(), { headers: { 'User-Agent':'TaPantaOla/1.0' } });
      const h = new Headers(cors);
      h.set('Content-Type', r.headers.get('Content-Type') || 'application/octet-stream');
      const cd = r.headers.get('Content-Disposition'); if (cd) h.set('Content-Disposition', cd);
      return new Response(r.body, { status: r.status, headers: h });
    }
    const data = await req.json().catch(() => ({}));
    if (path === '/subscribe') {
      const sub = data.sub || data; // flat {family,name,endpoint,keys} (deployed contract)
      if (!data.family || !sub.endpoint || !sub.keys || !sub.keys.p256dh || !sub.keys.auth)
        return Response.json({ error:'bad' }, { status:400, headers: cors });
      const key = 'fam:' + data.family;
      const list = JSON.parse(await env.SUBS.get(key) || '[]');
      const entry = { endpoint: sub.endpoint, keys: sub.keys, name: data.name || '' };
      const ix = list.findIndex(s => s.endpoint === entry.endpoint); // one entry per device endpoint; same-name devices coexist
      if (ix >= 0) list[ix] = entry; else list.push(entry);
      await env.SUBS.put(key, JSON.stringify(list.slice(-20)));
      return Response.json({ ok:true, count:list.length, devices:list.length }, { headers: cors });
    }
    if (path === '/unsubscribe') {
      const key = 'fam:' + data.family;
      const list = JSON.parse(await env.SUBS.get(key) || '[]')
        .filter(s => !(data.endpoint && s.endpoint === data.endpoint) && !(data.name && s.name === data.name));
      await env.SUBS.put(key, JSON.stringify(list));
      return Response.json({ ok:true, devices:list.length }, { headers: cors });
    }
    if (path === '/notify') {
      const list = JSON.parse(await env.SUBS.get('fam:' + data.family) || '[]');
      const payload = JSON.stringify({ title: data.title, body: data.body, sos: !!data.sos, from: data.from || '', id: data.id || '' });
      let sent = 0;
      let gone=0, failed=0; for (const sub of list) { if (data.from && sub.name && normName(sub.name) === normName(data.from)) continue; if (data.to && normName(sub.name) !== normName(data.to)) continue; try { const r = await sendPush(env, sub, payload); if (r.ok || r.status===201) sent++; else if (r.status===404||r.status===410) gone++; else failed++; } catch(e){ failed++; } }
      return Response.json({ ok:true, sent, gone, failed, total:list.length }, { headers: cors });
    }
    return new Response('Τα Πάντα Όλα push relay', { headers: cors });
  }
};
