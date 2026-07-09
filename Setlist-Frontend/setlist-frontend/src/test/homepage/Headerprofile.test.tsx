import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import HeaderProfile from '../../HeaderProfile';

describe('HeaderProfile', () => {

  it('renders the given image source', () => {
    render(<HeaderProfile imgSrc="https://example.com/avatar.png" linkTo="/UserPage/1" />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByAltText('Profile')).toHaveAttribute(
      'src',
      'https://example.com/avatar.png'
    );

  });

  it('falls back to the default profile icon when imgSrc is not provided', () => {
    render(<HeaderProfile />, { wrapper: MemoryRouter });

    expect(screen.getByAltText('Profile')).toHaveAttribute('src', '/UserCircle.svg');

  });

  it('links to the given linkTo prop', () => {
    render(<HeaderProfile linkTo="/UserPage/1" />, { wrapper: MemoryRouter });

    expect(screen.getByRole('link')).toHaveAttribute('href', '/UserPage/1');
    
  });

  it('falls back to "/" when no linkTo is provided', () => {
    render(<HeaderProfile />, { wrapper: MemoryRouter });

    expect(screen.getByRole('link')).toHaveAttribute('href', '/');

  });
});