import { supabase } from '@/lib/supabase';
import type { Translations } from '@/lib/localize';

/** RPC ilə gələn görüş/nailiyyət sətirlərinə tərcümələri qoşur; alınmasa siyahı AZ dilində qalır. */
export async function withTranslations<T extends { id: string }>(rows: T[]): Promise<(T & { i18n: Translations })[]> {
  const res = await supabase?.rpc('public_content_i18n');
  const map = new Map(((res?.data ?? []) as { id: string; i18n: Translations }[]).map((r) => [r.id, r.i18n]));
  return rows.map((row) => ({ ...row, i18n: map.get(row.id) ?? {} }));
}
