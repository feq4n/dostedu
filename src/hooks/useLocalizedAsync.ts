import { useAsync, type AsyncState } from '@/hooks/useAsync';
import { useLocalized } from '@/lib/localize';

/** `useAsync` + nəticədəki məzmunun cari dilə çevrilməsi (dil dəyişəndə yenidən yükləmə olmur). */
export function useLocalizedAsync<T>(fn: () => Promise<T>, deps: unknown[] = []): AsyncState<T> {
  const state = useAsync(fn, deps);
  return { ...state, data: useLocalized(state.data) };
}
