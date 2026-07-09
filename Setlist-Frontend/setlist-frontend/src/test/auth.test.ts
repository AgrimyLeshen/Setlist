import { describe, it, expect, beforeEach } from 'vitest';
import { setToken, getToken, logout } from '../auth/auth';

describe('auth utils', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns null when no token has been set', () => {
    expect(getToken()).toBeNull();
  });

  it('stores and retrieves the token', () => {
    setToken('abc123');

    expect(getToken()).toBe('abc123');
    expect(localStorage.getItem('token')).toBe('abc123');
  });

  it('overwrites a previously stored token', () => {
    setToken('first');
    setToken('second');

    expect(getToken()).toBe('second');
  });

  it('removes the token on logout', () => {
    setToken('abc123');

    logout();

    expect(getToken()).toBeNull();
  });

  it('does not throw when logging out without a stored token', () => {
    expect(() => logout()).not.toThrow();
    expect(getToken()).toBeNull();
  });
});