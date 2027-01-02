// Apple'ın bulut imzası, adında Türkçe harf olan hesaplarda geçersiz çıkabiliyor (FB24633162).
// Bu betik yüklemeye özel bir dağıtım sertifikası ve profil oluşturur; bir önceki yüklemeden kalan kendi kayıtlarını siler.
// Günlük herkese açık olduğu için Apple'ın cevapları yazdırılmaz.
import { sign, createPrivateKey } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const { KEY, KEY_ID, ISSUER_ID, DIR } = process.env;
const NAME = 'LetsGoDaily GitHub', APPS = [['com.gdogrucan.idman', NAME, 'app'], ['com.gdogrucan.idman.rest', NAME + ' Rest', 'rest']]; // uygulama ve kilitli ekran sayacı
const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'), now = Math.floor(Date.now() / 1000);
const head = b({ alg: 'ES256', kid: KEY_ID, typ: 'JWT' }) + '.' + b({ iss: ISSUER_ID, iat: now, exp: now + 900, aud: 'appstoreconnect-v1' });
const jwt = head + '.' + sign('sha256', Buffer.from(head), { key: createPrivateKey(readFileSync(KEY)), dsaEncoding: 'ieee-p1363' }).toString('base64url');
async function api(method, path, body) {
  const r = await fetch('https://api.appstoreconnect.apple.com/v1/' + path, { method, headers: { Authorization: 'Bearer ' + jwt, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const j = r.status === 204 ? {} : await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${method} ${path.split('?')[0]}: ${r.status} ${(j.errors || []).map(e => e.code).join(', ')}`);
  return j;
}
const q = encodeURIComponent;
const ids = {};
for (const [id, name] of APPS) {
  const find = async () => (await api('GET', `bundleIds?limit=200&filter[identifier]=${id}`)).data.find(x => x.attributes.identifier === id);
  ids[id] = (await find() ?? (await api('POST', 'bundleIds', { data: { type: 'bundleIds', attributes: { identifier: id, name, platform: 'IOS' } } })).data).id;
}
const old = new Set();
for (const p of (await api('GET', `profiles?limit=200&filter[name]=${q(NAME)}`)).data.filter(p => APPS.some(a => a[1] === p.attributes.name))) {
  for (const c of (await api('GET', `profiles/${p.id}/certificates`)).data) old.add(c.id);
  await api('DELETE', `profiles/${p.id}`);
}
for (const c of old) await api('DELETE', `certificates/${c}`);
const cert = (await api('POST', 'certificates', { data: { type: 'certificates', attributes: { certificateType: 'DISTRIBUTION', csrContent: readFileSync(DIR + '/csr.pem', 'utf8') } } })).data;
writeFileSync(DIR + '/cert.der', Buffer.from(cert.attributes.certificateContent, 'base64'));
try {
  for (const [id, name, file] of APPS) {
    const prof = (await api('POST', 'profiles', { data: { type: 'profiles', attributes: { name, profileType: 'IOS_APP_STORE' }, relationships: { bundleId: { data: { type: 'bundleIds', id: ids[id] } }, certificates: { data: [{ type: 'certificates', id: cert.id }] } } } })).data;
    writeFileSync(`${DIR}/${file}.mobileprovision`, Buffer.from(prof.attributes.profileContent, 'base64'));
  }
} catch (e) { await api('DELETE', `certificates/${cert.id}`); throw e; }
console.log('Sertifika ve profiller hazır');
