import { useMemo } from 'react';
import { DEFAULT_CONFIG, type CatTone } from '@/lib/siteConfig';
import { useSiteConfig } from '@/services/siteConfig';
import { useLang } from '@/lib/lang';
import { resolveCategoryLabel } from '@/lib/categoryLabels';
import { announcementCategories, eventCategories } from '@/utils/labels';
import type { AnnouncementCategory, EventCategory } from '@/types';

type Group = Record<string, { label: string; i18n?: Partial<Record<'kk' | 'en', string>> }>;


/**
 * Kateqoriya adları və badge rəngləri. Adminin KK/EN tərcüməsi varsa o göstərilir.
 * Əks halda standart adlar lokalizasiya olunur, xüsusi adlar isə daxil edildiyi dildə saxlanılır.
 */
export function useCategoryMaps() {
  const c = useSiteConfig().categories;
  const lang = useLang();
  return useMemo(() => {
    const pick = (group: Group, defaults: Group, own: Record<string, string>) =>
      Object.fromEntries(Object.entries(group).map(([k, v]) => [k, resolveCategoryLabel(v, defaults[k]?.label ?? v.label, own[k], lang)])) as Record<string, string>;
    return {
      announcements: pick(c.announcements as Group, DEFAULT_CONFIG.categories.announcements as Group, announcementCategories) as Record<AnnouncementCategory, string>,
      events: pick(c.events as Group, DEFAULT_CONFIG.categories.events as Group, eventCategories) as Record<EventCategory, string>,
      announcementTone: (k: AnnouncementCategory): CatTone => c.announcements[k]?.tone ?? 'brand',
      eventTone: (k: EventCategory): CatTone => c.events[k]?.tone ?? 'neutral',
    };
  }, [c, lang]);
}
