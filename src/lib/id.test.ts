import { describe, expect, it } from 'vitest';
import { createId } from './id';

describe('ids', () => {
  it('creates unique prefixed identifiers', () => {
    const a = createId('card');
    const b = createId('card');
    expect(a.startsWith('card_')).toBe(true);
    expect(a).not.toBe(b);
  });
});
