#!/bin/bash
# Kullanım: imzala.sh App.ipa (KEY, KEY_ID, ISSUER_ID, TEAM_ID ortamdan). Geçersiz bulut imzasını kendi sertifikamızla yeniler.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; IPA="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
export DIR="$(mktemp -d)"; trap 'security delete-keychain "$DIR/k.keychain" 2>/dev/null || true; rm -rf "$DIR"' EXIT
unzip -q "$IPA" -d "$DIR/ipa"; A="$DIR/ipa/Payload/App.app"
codesign -d -r- "$A" 2>/dev/null > "$DIR/req"
(cd "$DIR" && codesign -d --extract-certificates "$A" 2>/dev/null)
python3 - "$DIR" <<'P'
import sys,re,subprocess,unicodedata as u
d=sys.argv[1];r=open(d+'/req','rb').read().decode('utf8','replace')
m=re.search(r'subject\.CN\] = (0x[0-9a-fA-F]+|".*?"|\S+)',r);v=m.group(1) if m else ''
v=bytes.fromhex(v[2:]).decode('utf8','replace') if v.startswith('0x') else v.strip('"')
s=subprocess.run(['openssl','x509','-inform','der','-in',d+'/codesign0','-noout','-subject','-nameopt','utf8,sep_multiline,-esc_msb'],capture_output=True).stdout.decode('utf8','replace')
c=re.search(r'(?:CN|commonName)\s*=\s*(.*)',s);c=c.group(1).strip() if c else ''
print('Gereklilikteki ad ASCII:',v.isascii(),'| sertifikayla aynı:',v==c,'| yalnızca Unicode biçimi farklı:',v!=c and u.normalize('NFC',v)==u.normalize('NFC',c))
P
if codesign --verify --strict -vv "$A" > "$DIR/v" 2>&1 && grep -q 'satisfies its Designated' "$DIR/v"; then echo "Bulut imzası geçerli"; exit 0; fi
echo "Bulut imzası geçersiz, kendi sertifikamızla imzalanıyor"
openssl req -new -newkey rsa:2048 -nodes -keyout "$DIR/key.pem" -out "$DIR/csr.pem" -subj "/CN=LetsGoDaily GitHub" 2>/dev/null
node "$HERE/sertifika.mjs"
openssl x509 -inform der -in "$DIR/cert.der" -out "$DIR/cert.pem"
ID=$(openssl x509 -in "$DIR/cert.pem" -noout -fingerprint -sha1 | sed 's/.*=//; s/://g')
PW=$(openssl rand -hex 16); K="$DIR/k.keychain"
security create-keychain -p "$PW" "$K"; security unlock-keychain -p "$PW" "$K"; security set-keychain-settings "$K"
security import "$DIR/key.pem" -k "$K" -T /usr/bin/codesign >/dev/null
security import "$DIR/cert.pem" -k "$K" -T /usr/bin/codesign >/dev/null
curl -fsS https://www.apple.com/certificateauthority/AppleWWDRCAG3.cer -o "$DIR/wwdr.cer"; security import "$DIR/wwdr.cer" -k "$K" >/dev/null 2>&1 || true
security set-key-partition-list -S apple-tool:,apple: -s -k "$PW" "$K" >/dev/null 2>&1
security list-keychains -d user -s "$K" $(security list-keychains -d user | tr -d '"')
R="anchor apple generic and certificate leaf[subject.OU] = \"$TEAM_ID\""
find "$A/Frameworks" -depth \( -name '*.framework' -o -name '*.dylib' \) 2>/dev/null | while read -r F; do
  codesign -f -s "$ID" --keychain "$K" --timestamp=none -r "=designated => $R" "$F" 2>/dev/null; done || true
# imzala <paket> <profil> <bundle id>
imzala() {
  # Her paketin yetkisi ayrı dosyada: codesign var olan dosyanın üzerine yazmıyor
  codesign -d --entitlements "$DIR/$2.plist" --xml "$1" 2>/dev/null
  case "$(plutil -extract application-identifier raw "$DIR/$2.plist")" in *".$3") ;; *) echo "$2: yetkideki kimlik yanlış"; exit 1;; esac
  cp "$DIR/$2.mobileprovision" "$1/embedded.mobileprovision"
  codesign -f -s "$ID" --keychain "$K" --timestamp=none --generate-entitlement-der --entitlements "$DIR/$2.plist" -r "=designated => identifier \"$3\" and $R" "$1" > "$DIR/s" 2>&1 || { sed "s/\".*\"//" "$DIR/s"; exit 1; }
}
imzala "$A/PlugIns/RestWidget.appex" rest com.gdogrucan.idman.rest
imzala "$A" app com.gdogrucan.idman
codesign --verify --deep --strict -vv "$A" > "$DIR/v" 2>&1 || true
grep -q 'satisfies its Designated' "$DIR/v" || { echo "Yeni imza da geçersiz"; exit 1; }
rm "$IPA"; (cd "$DIR/ipa" && zip -qry "$IPA" .); echo "Yeni imza geçerli"
