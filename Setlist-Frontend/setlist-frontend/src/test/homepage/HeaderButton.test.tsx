import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import HeaderButton from '../../HeaderButton';

describe('HeaderButton', () => {

  it('renders the given text and image with matching alt text', () => {
    render(<HeaderButton text="Music" imageSrc="/MusicNote.svg" linkTo="/MusicPage" />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByText('Music')).toBeInTheDocument();
    const img = screen.getByAltText('Music');
    expect(img).toHaveAttribute('src', '/MusicNote.svg');

  });

  it('links to the given linkTo prop', () => {
    render(<HeaderButton text="Music" imageSrc="/MusicNote.svg" linkTo="/MusicPage" />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByRole('link')).toHaveAttribute('href', '/MusicPage');

  });

  it('falls back to "/" when no linkTo is provided', () => {
    render(<HeaderButton text="Lists" imageSrc="/Notepad.svg" />, { wrapper: MemoryRouter });

    expect(screen.getByRole('link')).toHaveAttribute('href', '/');

  });
});