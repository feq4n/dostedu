import { supabase } from '@/lib/supabase';
import type { Resource } from './content';
import { need, unwrap } from './db';
import { publicFileUrl, removeStoredFile, uploadFile } from './files';
import { checkPhotoFile } from '@/utils/upload';

declare module '@/types' {
  interface Announcement { imagePath?: string | null }
  interface EventItem { imagePath?: string | null }
  interface CulturePost { imagePath?: string | null }
  interface Achievement { imagePath?: string | null }
}

export type ImageResource<T extends { id: string }> = Resource<T> & { images: true };

export const coverUrl = (path: string | null | undefined) => (path?.startsWith('/demo/') ? path : publicFileUrl('content-images', path));

const discard = async (path: string | null | undefined) => {
  if (path && !path.startsWith('/')) await removeStoredFile('content-images', path);
};

const currentPath = async (table: string, id: string) => {
  need();
  const row = unwrap(await supabase.from(table).select('image_path').eq('id', id).maybeSingle()) as { image_path?: string | null } | null;
  return row?.image_path;
};

const upload = async (file: File | undefined) => {
  if (!file) return null;
  const checked = await checkPhotoFile(file);
  return uploadFile('content-images', file, checked.ext);
};

type Draft = Record<string, unknown> & { image?: File; removeImage?: boolean };

export function withImage<T extends { id: string }>(table: string, base: Resource<T>): ImageResource<T> {
  return {
    ...base,
    images: true,
    async create(data) {
      need();
      const { image, removeImage, ...rest } = data as unknown as Draft;
      void removeImage;
      const uploaded = await upload(image);
      try {
        return await base.create({ ...rest, imagePath: uploaded ?? undefined } as unknown as Omit<T, 'id'>);
      } catch (e) {
        await discard(uploaded);
        throw e;
      }
    },
    async update(id, data) {
      need();
      const { image, removeImage, ...rest } = data as unknown as Draft;
      const old = image || removeImage ? await currentPath(table, id) : null;
      const uploaded = await upload(image);
      const patch: Record<string, unknown> = { ...rest };
      if (uploaded) patch.imagePath = uploaded;
      else if (removeImage) patch.imagePath = null;
      try {
        await base.update(id, patch as unknown as Partial<Omit<T, 'id'>>);
      } catch (e) {
        await discard(uploaded);
        throw e;
      }
      await discard(old);
    },
    async remove(id) {
      const old = await currentPath(table, id);
      await base.remove(id);
      await discard(old);
    },
  };
}
