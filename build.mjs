// Vercel build: SUPABASE_URL və SUPABASE_ANON_KEY mühit dəyişənlərini index.html-ə yazır (build alətsiz sayt, asılılıq yoxdur).
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
const url = (process.env.SUPABASE_URL || '').trim(), key = (process.env.SUPABASE_ANON_KEY || '').trim();
if (!url || !key) {
  if (process.env.VERCEL_ENV === 'production') { console.error('SUPABASE_URL və SUPABASE_ANON_KEY təyin olunmayıb (Vercel → Settings → Environment Variables).'); process.exit(1); }
  console.warn('Xəbərdarlıq: Supabase dəyişənləri yoxdur, sayt demo rejimdə olacaq.');
}
const marker = "const SB_URL='',SB_KEY='';";
let html = readFileSync('index.html', 'utf8');
if (!html.includes(marker)) { console.error('index.html-də SB_URL/SB_KEY sətri tapılmadı.'); process.exit(1); }
html = html.replace(marker, `const SB_URL=${JSON.stringify(url)},SB_KEY=${JSON.stringify(key)};`);
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist');
writeFileSync('dist/index.html', html);
['favicon.svg', 'manifest.webmanifest'].forEach(f => copyFileSync(f, 'dist/' + f));
console.log('dist/ hazırdır' + (url && key ? ' (Supabase aktiv)' : ' (demo rejim)'));
