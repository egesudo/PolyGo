export type ToastKind = 'success' | 'info' | 'error';

export interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
  /** null = stays until dismissed. */
  durationMs: number | null;
}

export type ToastAction =
  | { type: 'push'; kind: ToastKind; message: string; id: number }
  | { type: 'dismiss'; id: number };

export const MAX_TOASTS = 3;
export const AUTO_DISMISS_MS = 4000;

export function toastReducer(state: ToastItem[], action: ToastAction): ToastItem[] {
  if (action.type === 'dismiss') {
    return state.some((t) => t.id === action.id) ? state.filter((t) => t.id !== action.id) : state;
  }
  const item: ToastItem = {
    id: action.id,
    kind: action.kind,
    message: action.message,
    durationMs: action.kind === 'error' ? null : AUTO_DISMISS_MS,
  };
  let next = state;
  while (next.length >= MAX_TOASTS) {
    const transient = next.findIndex((t) => t.durationMs !== null);
    const drop = transient === -1 ? 0 : transient;
    next = next.filter((_, i) => i !== drop);
  }
  return [...next, item];
}
