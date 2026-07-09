import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '../auth/AuthContext';
import { apiFetch } from '../api/clients';
import { getToken } from '../auth/auth';

vi.mock('../api/clients', () => ({
  apiFetch: vi.fn(),
}));

vi.mock('../auth/auth', () => ({
  getToken: vi.fn(),
}));

const mockedApiFetch = apiFetch as unknown as ReturnType<typeof vi.fn>;
const mockedGetToken = getToken as unknown as ReturnType<typeof vi.fn>;

function Consumer() {
  const { user, loading, logoutUser } = useAuth();
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="user">{user ? user.username : 'none'}</span>
      <button onClick={logoutUser}>Logout</button>
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    mockedApiFetch.mockReset();
    mockedGetToken.mockReset();
    localStorage.clear();
  });

  it('throws when useAuth is used outside of an AuthProvider', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<Consumer />)).toThrow(
      'useAuth muss innerhalb eines AuthProviders verwendet werden.'
    );

    consoleSpy.mockRestore();
  });

  it('sets loading to false and user to null when there is no token', async () => {
    mockedGetToken.mockReturnValue(null);

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));
    expect(screen.getByTestId('user')).toHaveTextContent('none');
    expect(mockedApiFetch).not.toHaveBeenCalled();
  });

  it('fetches and sets the user when a token is present', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    mockedApiFetch.mockResolvedValue({ user_id: 1, username: 'alice', profile_picture: null });

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('alice'));
    expect(mockedApiFetch).toHaveBeenCalledWith('/api/user/me');
    expect(screen.getByTestId('loading')).toHaveTextContent('false');
  });

  it('sets the user to null when fetching the user fails', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    mockedApiFetch.mockRejectedValue(new Error('unauthorized'));

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));
    expect(screen.getByTestId('user')).toHaveTextContent('none');
  });

  it('removes the token and clears the user on logout', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    mockedApiFetch.mockResolvedValue({ user_id: 1, username: 'alice', profile_picture: null });
    localStorage.setItem('token', 'token-abc');

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByTestId('user')).toHaveTextContent('alice'));

    await userEvent.click(screen.getByRole('button', { name: 'Logout' }));

    expect(screen.getByTestId('user')).toHaveTextContent('none');
    expect(localStorage.getItem('token')).toBeNull();
  });
});