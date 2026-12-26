import { describe, expect, it } from 'vitest';
import { enterAction } from './keys';

const key = (over: Partial<Parameters<typeof enterAction>[0]> = {}) => ({
  key: 'Enter', shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, isComposing: false, keyCode: 13, repeat: false, ...over,
});

describe('enterAction', () => {
  it('sends on a plain Enter', () => expect(enterAction(key())).toBe('send'));
  it('leaves Shift+Enter to add a line', () => expect(enterAction(key({ shiftKey: true }))).toBe('native'));
  it('leaves Ctrl/Meta/Alt+Enter alone', () => {
    expect(enterAction(key({ ctrlKey: true }))).toBe('native');
    expect(enterAction(key({ metaKey: true }))).toBe('native');
    expect(enterAction(key({ altKey: true }))).toBe('native');
  });
  it('blocks Enter while an IME is composing', () => {
    expect(enterAction(key({ isComposing: true }))).toBe('block');
    expect(enterAction(key({ keyCode: 229 }))).toBe('block');
  });
  it('blocks a held-down Enter', () => expect(enterAction(key({ repeat: true }))).toBe('block'));
  it('ignores other keys', () => expect(enterAction(key({ key: 'a', keyCode: 65 }))).toBe('native'));
});
