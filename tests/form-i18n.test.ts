import { describe, expect, it } from 'vitest';
import { cleanI18n, optionLabels, pick } from '@/lib/formI18n';

describe('forma tərcümələri', () => {
  const i18n = { kk: { label: 'Атыңыз', options: 'Иә\nЖоқ' }, en: { label: ' ' } };
  it('tərcümə yoxdursa əsas mətn qalır', () => {
    expect(pick(i18n, 'kk', 'label', 'Adınız')).toBe('Атыңыз');
    expect(pick(i18n, 'en', 'label', 'Adınız')).toBe('Adınız');
    expect(pick(i18n, 'az', 'label', 'Adınız')).toBe('Adınız');
  });
  it('variant sayı uyğun gəlməsə əsas variantlar göstərilir', () => {
    expect(optionLabels(i18n, 'kk', ['Bəli', 'Xeyr'])).toEqual(['Иә', 'Жоқ']);
    expect(optionLabels(i18n, 'kk', ['Bəli', 'Xeyr', 'Bəlkə'])).toHaveLength(3);
  });
  it('boş tərcümələr atılır', () => {
    expect(cleanI18n(i18n)).toEqual({ kk: i18n.kk });
  });
});
