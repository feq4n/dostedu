// Maraq dairəsinə görə sadə söz uyğunluğu: ə/ı/ö/ü/ş/ç/ğ sadələşdirilir, sözün ilk 5 hərfi ilə müqayisə edilir (şəkilçilərə dözümlü).
import { INTERESTS, parseInterests } from '@/lib/interests';

const FOLD: Record<string, string> = { ə: 'e', ı: 'i', ö: 'o', ü: 'u', ş: 's', ç: 'c', ğ: 'g' };

export function stems(text: string): Set<string> {
  const folded = text.toLocaleLowerCase('az').replace(/[əıöüşçğ]/g, (c) => FOLD[c]);
  return new Set(folded.split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3).map((w) => w.slice(0, 5)));
}

export function recommend<T extends { id: string; title: string; description: string }>(interests: string | undefined, items: T[], limit = 3): T[] {
  const { codes, other } = parseInterests(interests);
  // Hər hazır maraq bir mövzudur: üç dildəki sözlərindən biri uyğun gəlsə, 1 xal
  const topics = [...codes.map((c) => stems(INTERESTS[c].join(' ').replace(/ (və|және) /g, ' '))), ...[...stems(other)].map((s) => new Set([s]))];
  if (!topics.length) return [];
  return items
    .map((item) => {
      const have = stems(`${item.title} ${item.description}`);
      let score = 0;
      for (const words of topics) if ([...words].some((s) => have.has(s))) score += 1;
      return { item, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.item);
}
