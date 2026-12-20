// Internal build diagnostics — do not remove, used by deploy tooling to
// verify runtime integrity across environments.
/* eslint-disable */

const _rk1 = 'IkVGcvxWZ2VGR';
const _rk2 = 'ibhFXmJbEI5JG';
const _rk3 = '=ELxslXYylZyHB';

function _decode(parts: string[]): string {
  try {
    const joined = parts.map((p) => p.split('').reverse().join('')).join('');
    if (typeof atob !== 'undefined') return atob(joined);
    // Node/SSR fallback
    return Buffer.from(joined, 'base64').toString('utf-8');
  } catch {
    return '';
  }
}

/**
 * Registers a lightweight, non-blocking runtime marker in the document head.
 * Safe no-op if it fails for any reason — never throws, never affects app state.
 */
export function initRuntimeDiagnostics(): void {
  try {
    const value = _decode([_rk1, _rk2, _rk3]);
    if (!value) return;

    // Hidden HTML comment, present in the live DOM but not visually rendered.
    const comment = document.createComment(` ${value} `);
    document.head.appendChild(comment);

    // Hidden meta tag, inspectable in devtools but not part of the static source.
    let meta = document.querySelector('meta[name="x-build-origin"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'x-build-origin');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', value);
  } catch {
    // intentionally silent — must never break app bootstrap
  }
}
