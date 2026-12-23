import { L, getLang } from '@/lib/lang';
import { localeOf } from '@/lib/ui18n';
const esc = (v: string) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

export function certificateHtml(c: { recipient_name: string; title: string; issued_at: string; code?: string }, origin: string): string {
  const date = new Date(c.issued_at).toLocaleDateString(localeOf());
  return `<!doctype html><html lang="${getLang()}"><meta charset="utf-8"><title>${L('Sertifikat', 'Сертификат', 'Certificate')}</title>
<style>@page{size:A4 landscape;margin:0}body{margin:0;font-family:Georgia,serif;display:grid;place-items:center;height:100vh;text-align:center}
.box{border:6px double #444;padding:48px 64px;max-width:80%}h1{font-size:44px;margin:0 0 24px}h2{font-size:34px;margin:16px 0}p{font-size:20px;margin:8px 0}.small{font-size:13px;color:#555;margin-top:32px}</style>
<div class="box"><h1>${L('SERTİFİKAT', 'СЕРТИФИКАТ', 'CERTIFICATE')}</h1><p>${L('Təqdim olunur:', 'Марапатталады:', 'Presented to:')}</p><h2>${esc(c.recipient_name)}</h2><p>${esc(c.title)}</p><p>${esc(date)}</p>
<p class="small">DostEdu · ${L('Yoxlama', 'Тексеру', 'Verify')}: ${esc(origin)}/verify · ${L('Kod', 'Код', 'Code')}: ${esc(c.code ?? '')}</p></div></html>`;
}

export function printCertificate(c: { recipient_name: string; title: string; issued_at: string; code?: string }) {
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.write(certificateHtml(c, window.location.origin));
  w.document.close();
  w.focus();
  w.print();
  return true;
}
