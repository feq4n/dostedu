import { describe, expect, it } from 'vitest';
import { joinInterests, parseInterests } from '@/lib/interests';
import { recommend } from '@/lib/recommend';

describe('interests', () => {
  it('kodları və sərbəst mətni ayırır', () => {
    expect(parseInterests('#sport,#music,şahmat, ')).toEqual({ codes: ['sport', 'music'], other: 'şahmat, ' });
    expect(joinInterests(['sport'], 'artist')).toBe('#sport,artist');
  });
  it('köhnə sərbəst mətn dəyişmir', () => {
    expect(parseInterests('sport, musiqi')).toEqual({ codes: [], other: 'sport, musiqi' });
  });
  it('hazır maraq üç dildə tövsiyə verir', () => {
    const items = [{ id: '1', title: 'Футбол турнирі', description: '' }, { id: '2', title: 'Futbol turniri', description: '' }, { id: '3', title: 'Rəsm sərgisi', description: '' }];
    expect(recommend('#sport', items).map((i) => i.id)).toEqual(['1', '2']);
  });
});
