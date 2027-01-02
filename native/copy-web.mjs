// Kökteki web uygulamasını iPhone paketine kopyalar. Tek kaynak kökteki dosyalardır.
import { cpSync, rmSync, mkdirSync } from 'node:fs';
const root = new URL('../', import.meta.url), out = new URL('./www/', import.meta.url);
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
for (const f of ['index.html', 'en.js', 'read.js', 'ai.js', 'gizlilik.html', 'destek.html', 'privacy.html', 'support.html', 'library.json', 'trs.json', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'])
  cpSync(new URL(f, root), new URL(f, out), { recursive: true });
// Fotoğrafların hakkı belirsiz, pakete girmez; yerine kendi çizimlerimiz girer.
cpSync(new URL('./toon/', import.meta.url), new URL('toon/', out), { recursive: true });
