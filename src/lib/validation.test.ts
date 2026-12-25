import { describe, it, expect } from 'vitest';
import { validateAuthForm } from './validation';

describe('validateAuthForm', () => {
  it('signin accepts an old weak password', () => {
    expect(validateAuthForm('signin', 'a@b.co', 'abc')).toBeNull();
  });
  it('signin still needs a password', () => {
    expect(validateAuthForm('signin', 'a@b.co', '')).toMatch(/password/i);
  });
  it('signup enforces password rules', () => {
    expect(validateAuthForm('signup', 'a@b.co', 'abc')).not.toBeNull();
    expect(validateAuthForm('signup', 'a@b.co', 'longenough')).toBeNull();
  });
  it('rejects malformed email in both modes', () => {
    expect(validateAuthForm('signin', 'not-an-email', 'abcdef')).toMatch(/email/i);
    expect(validateAuthForm('signup', 'a@b', 'abcdefgh')).toMatch(/email/i);
  });
  it('ignores surrounding spaces in the email', () => {
    expect(validateAuthForm('signin', '  a@b.co ', 'x')).toBeNull();
  });
});
