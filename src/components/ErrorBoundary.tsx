import { Component, type ErrorInfo, type ReactNode } from 'react';
import { tr } from '@/lib/ui18n';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err: Error, info: ErrorInfo) {
    // Production-da da yazılır: Vercel/brauzer monitorinqi və istifadəçi ekran görüntüləri üçün izdir.
    console.error('[ErrorBoundary]', err.message, import.meta.env.DEV ? info.componentStack : '');
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="grid min-h-dvh place-items-center bg-bg px-4 text-center text-ink">
        <div>
          <h1 className="text-2xl font-extrabold">{tr('error.title')}</h1>
          <p className="mt-2 text-muted">{tr('error.text')}</p>
          <button className="mt-5 h-11 rounded-xl bg-brand px-5 font-semibold text-brand-ink" onClick={() => location.reload()}>{tr('error.reload')}</button>
        </div>
      </div>
    );
  }
}
