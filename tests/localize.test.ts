import { describe, expect, it } from 'vitest';
import { localize } from '@/lib/localize';

const item = { id: '1', title: 'Seminar adı', location: 'Bakı', i18n: { en: { title: 'Seminar name', location: ' ' } } };

describe('localize', () => {
  it('seçilmiş dilin tərcüməsini göstərir, boş tərcümədə AZ qalır', () => {
    expect(localize(item, 'en')).toMatchObject({ title: 'Seminar name', location: 'Bakı' });
    expect(localize([item], 'kk')[0].title).toBe('Seminar adı');
  });
  it('dil geri dəyişəndə orijinal mətn qayıdır', () => {
    expect(localize(localize(item, 'en'), 'az').title).toBe('Seminar adı');
  });
});
