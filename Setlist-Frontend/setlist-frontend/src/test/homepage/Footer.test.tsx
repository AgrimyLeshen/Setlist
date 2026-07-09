import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import Footer from '../../Footer';
import { useAuth } from '../../auth/AuthContext';

const navigateMock = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

vi.mock('../../auth/AuthContext', () => ({
  useAuth: vi.fn(),
}));

const mockedUseAuth = useAuth as unknown as ReturnType<typeof vi.fn>;

describe('Footer', () => {

  beforeEach(() => {
    mockedUseAuth.mockReset();
    navigateMock.mockReset();
  });

  it('renders the Impressum link', () => {
    mockedUseAuth.mockReturnValue({ user: null, logoutUser: vi.fn() });
    render(<Footer />, { wrapper: MemoryRouter });

    expect(screen.getByRole('link', { name: 'Impressum' })).toHaveAttribute(
      'href',
      '/impressum'
    );

  });

  it('shows a Login link when no user is logged in', () => {
    mockedUseAuth.mockReturnValue({ user: null, logoutUser: vi.fn() });
    render(<Footer />, { wrapper: MemoryRouter });

    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/Login');
    expect(screen.queryByRole('button', { name: 'Logout' })).not.toBeInTheDocument();

  });

  it('shows a Logout button when a user is logged in', () => {
    mockedUseAuth.mockReturnValue({ user: { user_id: '1' }, logoutUser: vi.fn() });
    render(<Footer />, { wrapper: MemoryRouter });

    expect(screen.getByRole('button', { name: 'Logout' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument();

  });

  it('calls logoutUser and navigates to /Login when Logout is clicked', async () => {
    const logoutUser = vi.fn();
    mockedUseAuth.mockReturnValue({ user: { user_id: '1' }, logoutUser });
    render(<Footer />, { wrapper: MemoryRouter });

    await userEvent.click(screen.getByRole('button', { name: 'Logout' }));

    expect(logoutUser).toHaveBeenCalledTimes(1);
    expect(navigateMock).toHaveBeenCalledWith('/Login');

  });

  it('renders the Deezer logo image', () => {
    mockedUseAuth.mockReturnValue({ user: null, logoutUser: vi.fn() });
    render(<Footer />, { wrapper: MemoryRouter });

    expect(screen.getByAltText('Deezer Logo')).toBeInTheDocument();
    
  });
});