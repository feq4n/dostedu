import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { readPublicRoutes, readSiteUrl } from '../scripts/seo-routes.mjs';
import { OG_IMAGE_URL, PRIVATE_PATH_RE, SITE_URL } from '@/config/site';
import { canonicalUrl } from '@/hooks/useSeo';

const root = process.cwd();
const read = (f: string) => readFileSync(join(root, f), 'utf-8');

describe('domen və metadata', () => {
  it('sayt ünvanı https://dostedu.vercel.app və skriptdəki ünvanla eynidir', () => {
    expect(SITE_URL).toBe('https://dostedu.vercel.app');
    expect(OG_IMAGE_URL).toBe('https://dostedu.vercel.app/og-image.png');
    expect(readSiteUrl()).toBe(SITE_URL);
    expect(read('scripts/generate-seo.mjs')).not.toContain('https://dostedu.vercel.app');
    expect(read('api/notify.ts')).toContain(`const SITE_URL = '${SITE_URL}';`);
    expect(read('api/notify.ts')).not.toContain('process.env.SITE_URL');
  });

  it('canonical hər marşrut üçün mütləq ünvandır (sorğu parametrsiz, son “/” olmadan)', () => {
    expect(canonicalUrl('/')).toBe('https://dostedu.vercel.app/');
    expect(canonicalUrl('/events')).toBe('https://dostedu.vercel.app/events');
    expect(canonicalUrl('/events/')).toBe('https://dostedu.vercel.app/events');
    expect(canonicalUrl('/announcements/abc')).toBe('https://dostedu.vercel.app/announcements/abc');
  });

  it('index.html: başlıq, canonical, OG və Twitter teqləri', () => {
    const html = read('index.html');
    expect(html).toContain('<title>DostEdu</title>');
    expect(html).toContain('<link rel="canonical" href="https://dostedu.vercel.app/" />');
    expect(html).toContain('<meta property="og:url" content="https://dostedu.vercel.app/" />');
    expect(html).toContain('<meta property="og:image" content="https://dostedu.vercel.app/og-image.png" />');
    expect(html).toContain('<meta property="og:image:width" content="1200" />');
    expect(html).toContain('<meta property="og:image:height" content="630" />');
    expect(html).toMatch(/<meta property="og:image:alt" content="[^"]+" \/>/);
    expect(html).toContain('<meta property="og:type" content="website" />');
    expect(html).toContain('<meta property="og:locale" content="az_AZ" />');
    expect(html).toContain('<meta property="og:site_name" content="DostEdu" />');
    expect(html).toContain('<meta property="og:title" content="DostEdu" />');
    expect(html).toContain('<meta name="twitter:title" content="DostEdu" />');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(html).toContain('<meta name="twitter:image" content="https://dostedu.vercel.app/og-image.png" />');
    expect(html).not.toMatch(/Hub|localhost|example\.(com|az)/i);
  });

  it('ikon bağlantıları mövcud fayllara yönəlir', () => {
    const html = read('index.html');
    for (const href of ['/favicon.ico', '/favicon-32.png', '/icon-192.png', '/apple-touch-icon.png']) {
      expect(html).toContain(`href="${href}"`);
      expect(existsSync(join(root, 'public', href))).toBe(true);
    }
    expect(html).not.toContain('favicon.svg');
    expect(existsSync(join(root, 'public/logo-profile.png'))).toBe(true);
    expect(existsSync(join(root, 'public/icon-512.png'))).toBe(true);
  });

  it('OG şəkli 1200x630 PNG-dir və 300 KB-dan böyük deyil', () => {
    const f = join(root, 'public/og-image.png');
    const buf = readFileSync(f);
    expect(buf.subarray(1, 4).toString()).toBe('PNG');
    expect(buf.readUInt32BE(16)).toBe(1200);
    expect(buf.readUInt32BE(20)).toBe(630);
    expect(statSync(f).size).toBeLessThanOrEqual(300 * 1024);
  });
});

describe('sitemap və robots', () => {
  it('ictimai marşrutlar AppRoutes.tsx-dən oxunur; giriş, dashboard, admin və formlar daxil deyil', () => {
    const routes = readPublicRoutes();
    expect(routes).toEqual(['/', '/announcements', '/materials', '/projects', '/culture', '/achievements', '/meetings', '/verify', '/events', '/about', '/staff', '/contact', '/privacy', '/rules']);
    expect(routes.some((r) => PRIVATE_PATH_RE.test(r))).toBe(false);
  });

  it('prebuild skripti etibarlı sitemap.xml və robots.txt yaradır', () => {
    execFileSync('node', ['scripts/generate-seo.mjs'], { cwd: root });
    const xml = read('public/sitemap.xml');
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual(readPublicRoutes().map((r) => (r === '/' ? 'https://dostedu.vercel.app/' : `https://dostedu.vercel.app${r}`)));
    expect(locs.every((l) => l.startsWith('https://dostedu.vercel.app/'))).toBe(true);
    expect([...xml.matchAll(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)]).toHaveLength(locs.length);
    expect([...xml.matchAll(/<changefreq>[a-z]+<\/changefreq>/g)]).toHaveLength(locs.length);
    expect([...xml.matchAll(/<priority>[01]\.\d<\/priority>/g)]).toHaveLength(locs.length);
    expect(xml).not.toMatch(/login|register|forgot|dashboard|admin|\/f\//);

    const robots = read('public/robots.txt').split('\n');
    expect(robots).toContain('User-agent: *');
    expect(robots.some((l) => l.startsWith('Disallow:'))).toBe(false); // noindex başlığı oxunsun deyə
    expect(robots).toContain('Sitemap: https://dostedu.vercel.app/sitemap.xml');
  });

  it('şəxsi yollar noindex sayılır', () => {
    for (const p of ['/admin', '/admin/users', '/dashboard', '/dashboard/profile', '/login', '/register', '/forgot-password', '/reset-password', '/f/abc']) {
      expect(PRIVATE_PATH_RE.test(p)).toBe(true);
    }
    for (const p of ['/', '/events', '/announcements', '/about', '/contact', '/staff', '/formlar']) {
      expect(PRIVATE_PATH_RE.test(p)).toBe(false);
    }
  });
});

describe('vercel.json', () => {
  const cfg = JSON.parse(read('vercel.json'));
  // Bot rewrite-ı (/api/seo) SPA qaydasından əvvəl gəlir; burada SPA qaydası yoxlanılır.
  const spa = cfg.rewrites.find((r: { destination: string }) => r.destination === '/index.html');
  const rewrite = new RegExp(`^${spa.source}$`);

  it('SPA rewrite statik faylları və /assets-i tutmur, marşrutları tutur', () => {
    for (const f of ['/sitemap.xml', '/robots.txt', '/og-image.png', '/favicon.ico', '/favicon-32.png', '/apple-touch-icon.png', '/icon-192.png', '/icon-512.png', '/logo-profile.png', '/assets/index-abc.js']) {
      expect(rewrite.test(f)).toBe(false);
    }
    for (const r of ['/', '/events', '/announcements/abc', '/admin/users', '/f/abc']) expect(rewrite.test(r)).toBe(true);
    expect(spa.has).toBeUndefined();
  });

  it('şəxsi yollar üçün X-Robots-Tag noindex göndərilir', () => {
    const noindex = cfg.headers.filter((h: { headers: { key: string; value: string }[] }) => h.headers.some((x) => x.key === 'X-Robots-Tag' && /noindex/.test(x.value))).map((h: { source: string }) => h.source);
    expect(noindex).toEqual(expect.arrayContaining(['/dashboard/:path*', '/admin/:path*', '/login', '/register', '/forgot-password', '/reset-password', '/f/:path*']));
  });
});
