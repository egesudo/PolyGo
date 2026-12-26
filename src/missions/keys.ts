export type EnterAction = 'send' | 'block' | 'native';

export interface EnterKeyInfo {
  key: string;
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  isComposing: boolean;
  keyCode: number;
  repeat: boolean;
}

/**
 * What a key press in the reply box should do.
 * 'send': prevent the default and send. 'block': prevent the default and do nothing
 * (an IME is composing Japanese/Korean/Chinese text, or Enter is held down).
 * 'native': let the browser handle it (Shift+Enter adds a line).
 */
export function enterAction(e: EnterKeyInfo): EnterAction {
  if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return 'native';
  if (e.isComposing || e.keyCode === 229 || e.repeat) return 'block';
  return 'send';
}
