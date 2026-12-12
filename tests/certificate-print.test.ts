import { describe, expect, it } from 'vitest';
import { certificateHtml } from '@/lib/certificatePrint';

describe('certificateHtml', () => {
  it('HTML xüsusi simvollarını təmizləyir', () => {
    const html = certificateHtml({ recipient_name: '<script>alert(1)</script>', title: 'A "B" & C', issued_at: '2026-12-01T00:00:00Z', code: 'abc' }, 'https://x.az');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('A &quot;B&quot; &amp; C');
    expect(html).toContain('https://x.az/verify');
  });
});
