import { describe, expect, it } from 'vitest';
import { toastReducer, type ToastItem, type ToastKind } from './toastQueue';

const push = (state: ToastItem[], kind: ToastKind, id: number) =>
  toastReducer(state, { type: 'push', kind, message: `${kind} ${id}`, id });

describe('toastReducer', () => {
  it('success and info auto-dismiss after 4s, errors stay', () => {
    expect(push([], 'success', 1)[0].durationMs).toBe(4000);
    expect(push([], 'info', 1)[0].durationMs).toBe(4000);
    expect(push([], 'error', 1)[0].durationMs).toBeNull();
  });

  it('keeps at most 3, dropping the oldest auto-dismissing toast first', () => {
    let s: ToastItem[] = [];
    s = push(s, 'error', 1);
    s = push(s, 'success', 2);
    s = push(s, 'success', 3);
    s = push(s, 'error', 4);
    expect(s.map((t) => t.id)).toEqual([1, 3, 4]);
  });

  it('drops the oldest error when all three are errors', () => {
    let s: ToastItem[] = [];
    for (const id of [1, 2, 3, 4]) s = push(s, 'error', id);
    expect(s.map((t) => t.id)).toEqual([2, 3, 4]);
  });

  it('dismiss removes by id and is a no-op for unknown ids', () => {
    const s = push(push([], 'info', 1), 'error', 2);
    expect(toastReducer(s, { type: 'dismiss', id: 1 }).map((t) => t.id)).toEqual([2]);
    expect(toastReducer(s, { type: 'dismiss', id: 99 })).toBe(s);
  });
});
