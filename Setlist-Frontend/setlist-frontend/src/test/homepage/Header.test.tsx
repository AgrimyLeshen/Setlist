import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Header from '../../Header';
import { useAuth } from '../../auth/AuthContext';

vi.mock('../../auth/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../HeaderButton', () => ({
  default: ({ text, linkTo }: { text: string; linkTo?: string }) => (
    <div data-testid="header-button">{text}-{linkTo}</div>
  ),
}));

vi.mock('../../HeaderProfile', () => ({
  default: ({ imgSrc, linkTo }: { imgSrc?: string; linkTo?: string }) => (
    <div data-testid="header-profile" data-img={imgSrc} data-link={linkTo} />
  ),
}));

vi.mock('../../HeaderSearchbar', () => ({
  default: () => <div data-testid="header-searchbar" />,
}));

const mockedUseAuth = useAuth as unknown as ReturnType<typeof vi.fn>;

const DEFAULT_PICTURE =
  'https://preview.redd.it/chibi-and-memes-v0-663xcnz6rivf1.jpeg?width=640&crop=smart&auto=webp&s=3906b7e7b2517e00ff7f56ea170ef34e990e1d37';

describe('Header', () => {

  beforeEach(() => {
    mockedUseAuth.mockReset();
  });

  it('renders the logo linking to home', () => {
    mockedUseAuth.mockReturnValue({ user: null });
    render(<Header />, { wrapper: MemoryRouter });

    const logo = screen.getByAltText('Logo');
    expect(logo).toBeInTheDocument();
    expect(logo.closest('a')).toHaveAttribute('href', '/');

  });

  it('renders the Music and Lists nav buttons and the searchbar', () => {
    mockedUseAuth.mockReturnValue({ user: null });
    render(<Header />, { wrapper: MemoryRouter });

    expect(screen.getByText('Music-/MusicPage')).toBeInTheDocument();
    expect(screen.getByText('Lists-/ListPage')).toBeInTheDocument();
    expect(screen.getByTestId('header-searchbar')).toBeInTheDocument();

  });

  it('points the profile to /Login and uses the default picture when no user is logged in', () => {
    mockedUseAuth.mockReturnValue({ user: null });
    render(<Header />, { wrapper: MemoryRouter });

    const profile = screen.getByTestId('header-profile');
    expect(profile).toHaveAttribute('data-link', '/Login');
    expect(profile).toHaveAttribute('data-img', DEFAULT_PICTURE);

  });

  it('points the profile to the user page and uses the user picture when logged in', () => {
    mockedUseAuth.mockReturnValue({
      user: { user_id: '42', profile_picture: 'https://example.com/avatar.png' },
    });
    render(<Header />, { wrapper: MemoryRouter });

    const profile = screen.getByTestId('header-profile');
    expect(profile).toHaveAttribute('data-link', '/UserPage/42');
    expect(profile).toHaveAttribute('data-img', 'https://example.com/avatar.png');

  });

  it('falls back to the default picture when logged in but profile_picture is missing', () => {
    mockedUseAuth.mockReturnValue({ user: { user_id: '42', profile_picture: null } });
    render(<Header />, { wrapper: MemoryRouter });

    const profile = screen.getByTestId('header-profile');
    expect(profile).toHaveAttribute('data-link', '/UserPage/42');
    expect(profile).toHaveAttribute('data-img', DEFAULT_PICTURE);
    
  });
});