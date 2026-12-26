import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { toastReducer, type ToastItem, type ToastKind } from './toastQueue';
import { cx } from './cx';

export interface ToastApi {
  success(message: string): void;
  info(message: string): void;
  error(message: string): void;
  dismiss(id: number): void;
}

const ToastContext = createContext<ToastApi | null>(null);

const STYLE: Record<ToastKind, { cls: string; Icon: typeof Info }> = {
  success: { cls: 'bg-win-soft', Icon: CheckCircle2 },
  info: { cls: 'bg-card', Icon: Info },
  error: { cls: 'bg-card border-danger', Icon: AlertTriangle },
};

function ToastView({ toast, onDismiss }: { toast: ToastItem; onDismiss: (id: number) => void }) {
  useEffect(() => {
    if (toast.durationMs === null) return;
    const t = window.setTimeout(() => onDismiss(toast.id), toast.durationMs);
    return () => window.clearTimeout(t);
  }, [toast, onDismiss]);
  const { cls, Icon } = STYLE[toast.kind];
  return (
    <div
      className={cx(
        'pointer-events-auto flex items-start gap-3 rounded-card border-[3px] border-ink p-3 pr-2 shadow-brutal text-ink',
        cls,
      )}
    >
      <Icon className={cx('mt-0.5 h-5 w-5 shrink-0', toast.kind === 'error' && 'text-danger')} aria-hidden="true" />
      <p className="flex-1 text-sm font-medium">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss"
        className="-my-1 grid h-11 w-11 shrink-0 place-items-center rounded-btn hover:bg-ink/10"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, dispatch] = useReducer(toastReducer, []);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => dispatch({ type: 'dismiss', id }), []);
  const api = useMemo<ToastApi>(() => {
    const push = (kind: ToastKind) => (message: string) =>
      dispatch({ type: 'push', kind, message, id: nextId.current++ });
    return { success: push('success'), info: push('info'), error: push('error'), dismiss };
  }, [dismiss]);

  const polite = toasts.filter((t) => t.kind !== 'error');
  const urgent = toasts.filter((t) => t.kind === 'error');

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed bottom-28 right-4 left-4 z-[200] flex flex-col items-end gap-2 sm:left-auto sm:w-96">
        <div role="alert" className="flex w-full flex-col gap-2">
          {urgent.map((t) => (
            <ToastView key={t.id} toast={t} onDismiss={dismiss} />
          ))}
        </div>
        <div role="status" aria-live="polite" className="flex w-full flex-col gap-2">
          {polite.map((t) => (
            <ToastView key={t.id} toast={t} onDismiss={dismiss} />
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
