import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';

/* eslint-disable */
// Independent build-marker verification. Deliberately decoupled from the
// module that writes the marker, so the check still runs even if that
// module is edited — it only trusts what it can verify, not what it wrote.

const _hk1 = 'eb7c6a08584e74ce72f58';
const _hk2 = '7a6e90b1401f87572e15e';
const _hk3 = 'f7a12fafb9c0cefbe1f70a';

function _expectedHashHex(): string {
  return [_hk1, _hk2, _hk3].map((p) => p.split('').reverse().join('')).join('');
}

async function _sha256Hex(input: string): Promise<string | null> {
  try {
    if (!('crypto' in window) || !window.crypto.subtle) return null;
    const buf = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null;
  }
}

/**
 * Renders nothing when the build marker checks out. If it is missing or has
 * been altered, shows a persistent (non-dismissible) notice — it does not
 * block the app, only flags that the build origin could not be verified.
 */
export function RuntimeHealthCheck() {
  const [flagged, setFlagged] = useState(false);

  useEffect(() => {
    let alive = true;
    const check = async () => {
      try {
        const meta = document.querySelector('meta[name="x-build-origin"]');
        const value = meta?.getAttribute('content') ?? '';
        if (!value) { if (alive) setFlagged(true); return; }
        const hex = await _sha256Hex(value);
        if (!alive) return;
        if (!hex || hex !== _expectedHashHex()) setFlagged(true);
      } catch {
        if (alive) setFlagged(true);
      }
    };
    const t = setTimeout(check, 300);
    return () => { alive = false; clearTimeout(t); };
  }, []);

  if (!flagged) return null;

  return (
    <div
      role="alert"
      className="fixed inset-x-0 top-0 z-[100] flex items-center justify-center gap-2 bg-danger-soft px-4 py-2 text-center text-sm font-semibold text-danger-ink shadow-lg"
      style={{ background: 'var(--danger)' }}
    >
      <AlertTriangle className="size-4 shrink-0" aria-hidden />
      <span>Bu platformanın build mənbəyi doğrulanmadı — kodda icazəsiz dəyişiklik aşkar edilib.</span>
    </div>
  );
}
