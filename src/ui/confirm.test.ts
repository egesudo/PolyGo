import { describe, expect, it, vi } from 'vitest';
import { createConfirmController } from './confirm';

describe('createConfirmController', () => {
  it('resolves the pending request with the answer', async () => {
    const c = createConfirmController();
    const answer = c.request({ title: 'Delete this goal?' });
    c.resolve(true);
    await expect(answer).resolves.toBe(true);
  });

  it('exposes the open request and clears it once answered', () => {
    const c = createConfirmController();
    expect(c.current()).toBeNull();
    c.request({ title: 'Delete?', danger: true });
    expect(c.current()).toEqual({ title: 'Delete?', danger: true });
    c.resolve(false);
    expect(c.current()).toBeNull();
  });

  it('a new request cancels the previous one with false', async () => {
    const c = createConfirmController();
    const first = c.request({ title: 'First' });
    const second = c.request({ title: 'Second' });
    await expect(first).resolves.toBe(false);
    expect(c.current()?.title).toBe('Second');
    c.resolve(true);
    await expect(second).resolves.toBe(true);
  });

  it('notifies subscribers on open and close, and stops after unsubscribe', () => {
    const c = createConfirmController();
    const fn = vi.fn();
    const off = c.subscribe(fn);
    c.request({ title: 'A' });
    c.resolve(true);
    expect(fn).toHaveBeenCalledTimes(2);
    off();
    c.request({ title: 'B' });
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('resolve with nothing open does nothing', () => {
    const c = createConfirmController();
    expect(() => c.resolve(true)).not.toThrow();
  });
});
