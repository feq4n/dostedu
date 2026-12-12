import { describe, expect, it } from 'vitest';
import { recommend, stems } from '@/lib/recommend';

const items = [
  { id: '1', title: 'Robot yarışı', description: 'Robototexnika üzrə müsabiqə' },
  { id: '2', title: 'Rəsm sərgisi', description: 'Tələbə rəsmləri' },
  { id: '3', title: 'Futbol turniri', description: 'Kolleclər arası' },
];

describe('recommend', () => {
  it('boş maraq heç nə tövsiyə etmir', () => {
    expect(recommend('', items)).toEqual([]);
    expect(recommend(undefined, items)).toEqual([]);
  });
  it('şəkilçili və fərqli hərfli sözləri tapır', () => {
    expect(recommend('rəsm, robotlar', items).map((i) => i.id).sort()).toEqual(['1', '2']);
  });
  it('uyğun gəlməyəni göstərmir, limitə hörmət edir', () => {
    expect(recommend('musiqi', items)).toEqual([]);
    expect(recommend('robot rəsm futbol', items, 2)).toHaveLength(2);
  });
  it('qısa sözləri atır', () => {
    expect([...stems('və ya də')]).toEqual([]);
  });
});
