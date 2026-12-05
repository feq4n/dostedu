import { supabase } from '@/lib/supabase';
import type { UserProfile } from '@/types';
import { fromRow, iso, need, unwrap } from './db';

export interface ProfileUpdate { firstName: string; lastName: string; college?: string; interests?: string }

/** profiles sətri → UserProfile (`id` → `uid`). */
export function toProfile(row: Record<string, unknown>): UserProfile {
  const p = fromRow<Record<string, unknown>>(row);
  const { id, createdAt, updatedAt, studentId, course, degree, firebaseUid, specialty, groupName, ...rest } = p;
  void updatedAt; void studentId; void course; void degree; void firebaseUid; void specialty; void groupName;
  return { ...(rest as Omit<UserProfile, 'uid' | 'createdAt'>), uid: String(id), createdAt: iso(createdAt, '') || undefined };
}

export async function fetchProfile(uid: string): Promise<UserProfile | null> {
  need();
  const row = unwrap(await supabase.from('profiles').select('*').eq('id', uid).maybeSingle());
  return row ? toProfile(row as Record<string, unknown>) : null;
}

/** Yalnız sahibinin dəyişə biləcəyi sahələr (rol bura daxil deyil; DB də bunu təmin edir). Köhnə degree sütunu yenilənmir. */
export async function updateOwnProfile(uid: string, data: ProfileUpdate): Promise<UserProfile> {
  need();
  const patch: Record<string, unknown> = {
    first_name: data.firstName.trim(),
    last_name: data.lastName.trim(),
  };
  if (data.college !== undefined) patch.college = data.college || null;
  if (data.interests !== undefined) patch.interests = data.interests.trim().slice(0, 300);
  const row = unwrap(await supabase.from('profiles').update(patch).eq('id', uid).select('*').single());
  return toProfile(row as Record<string, unknown>);
}
