// Apple'ın bulut imzası, adında Türkçe harf olan hesaplarda geçersiz çıkabiliyor (FB24633162).
// Bu betik yüklemeye özel bir dağıtım sertifikası ve profil oluşturur; bir önceki yüklemeden kalan kendi kayıtlarını siler.
// Günlük herkese açık olduğu için Apple'ın cevapları yazdırılmaz.
import { sign, createPrivateKey } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const { KEY, KEY_ID, ISSUER_ID, DIR } = process.env;
const NAME = 'LetsGoDaily GitHub', BUNDLE = 'com.gdogrucan.idman';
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
const bundle = (await api('GET', `bundleIds?limit=200&filter[identifier]=${BUNDLE}`)).data.find(x => x.attributes.identifier === BUNDLE);
if (!bundle) throw new Error('Bundle ID bulunamadı');
for (const p of (await api('GET', `profiles?limit=200&filter[name]=${q(NAME)}`)).data.filter(p => p.attributes.name === NAME)) {
  const certs = (await api('GET', `profiles/${p.id}/certificates`)).data;
  await api('DELETE', `profiles/${p.id}`);
  for (const c of certs) await api('DELETE', `certificates/${c.id}`);
}
const cert = (await api('POST', 'certificates', { data: { type: 'certificates', attributes: { certificateType: 'DISTRIBUTION', csrContent: readFileSync(DIR + '/csr.pem', 'utf8') } } })).data;
writeFileSync(DIR + '/cert.der', Buffer.from(cert.attributes.certificateContent, 'base64'));
let prof;
try {
  prof = (await api('POST', 'profiles', { data: { type: 'profiles', attributes: { name: NAME, profileType: 'IOS_APP_STORE' }, relationships: { bundleId: { data: { type: 'bundleIds', id: bundle.id } }, certificates: { data: [{ type: 'certificates', id: cert.id }] } } } })).data;
} catch (e) { await api('DELETE', `certificates/${cert.id}`); throw e; }
writeFileSync(DIR + '/app.mobileprovision', Buffer.from(prof.attributes.profileContent, 'base64'));
console.log('Sertifika ve profil hazır');
