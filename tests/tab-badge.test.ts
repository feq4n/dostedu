import { afterEach, describe, expect, it } from 'vitest';
import { clearTitleBadge, setTitleBadge, stripBadge, withBadge } from '@/lib/tabBadge';

describe('sekmə başlığı nişanı', () => {
  afterEach(() => { clearTitleBadge(); document.title = ''; });

  it('withBadge / stripBadge', () => {
    expect(withBadge('DostEdu', 3)).toBe('(3) DostEdu');
    expect(withBadge('(3) DostEdu', 5)).toBe('(5) DostEdu');
    expect(withBadge('DostEdu', 0)).toBe('DostEdu');
    expect(withBadge('DostEdu', 150)).toBe('(99+) DostEdu');
    expect(stripBadge('(12) Mesajlar · DostEdu')).toBe('Mesajlar · DostEdu');
  });

  it('say başlığa yazılır və səhifə başlığı dəyişəndə qorunur', async () => {
    document.title = 'Ana səhifə';
    setTitleBadge(2);
    expect(document.title).toBe('(2) Ana səhifə');
    document.title = 'Mesajlar · DostEdu';
    await new Promise((r) => setTimeout(r, 0));
    expect(document.title).toBe('(2) Mesajlar · DostEdu');
    clearTitleBadge();
    expect(document.title).toBe('Mesajlar · DostEdu');
  });
});

describe('99+ nişanı', () => {
  it('stripBadge "(99+) " prefiksini də silir (başlıq sonsuz böyüməsin)', () => {
    expect(stripBadge('(99+) DostEdu')).toBe('DostEdu');
    expect(withBadge('(99+) DostEdu', 150)).toBe('(99+) DostEdu');
  });
});
