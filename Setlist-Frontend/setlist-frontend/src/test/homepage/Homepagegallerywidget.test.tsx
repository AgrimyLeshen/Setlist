import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import userEvent from '@testing-library/user-event';
import HomepageGalleryWidget from '../../HomepageGalleryWidget';

const makeItems = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    title: `Item ${i + 1}`,
    type: 'track',
    cover_medium: `https://example.com/${i + 1}.jpg`,
    genre: 'Pop',
  }));

describe('HomepageGalleryWidget', () => {

  it('renders the title', () => {
    render(<HomepageGalleryWidget title="Top Charts" items={makeItems(3)} />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByRole('heading', { name: 'Top Charts' })).toBeInTheDocument();

  });

  it('renders up to itemsPerPage (5) items on the first page', () => {
    render(<HomepageGalleryWidget title="Top Charts" items={makeItems(8)} />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getAllByRole('img')).toHaveLength(5);
    expect(screen.getByAltText('Item 1')).toBeInTheDocument();
    expect(screen.getByAltText('Item 5')).toBeInTheDocument();
    expect(screen.queryByAltText('Item 6')).not.toBeInTheDocument();

  });

  it('renders fewer than itemsPerPage items when there are fewer items than the page size', () => {
    render(<HomepageGalleryWidget title="Top Charts" items={makeItems(3)} />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getAllByRole('img')).toHaveLength(3);

  });

  it('renders no item images when the items array is empty', () => {
    render(<HomepageGalleryWidget title="Top Charts" items={[]} />, {
      wrapper: MemoryRouter,
    });

    expect(screen.queryAllByRole('img')).toHaveLength(0);

  });

  it('disables the previous button on the first page', () => {
    render(<HomepageGalleryWidget title="Top Charts" items={makeItems(8)} />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByText('<')).toBeDisabled();

  });

  it('enables the next button when there are more items to show', () => {
    render(<HomepageGalleryWidget title="Top Charts" items={makeItems(8)} />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByText('>')).toBeEnabled();

  });

  it('disables the next button when all items fit on the current page', () => {
    render(<HomepageGalleryWidget title="Top Charts" items={makeItems(5)} />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByText('>')).toBeDisabled();

  });

  it('shows the next page of items when the next button is clicked', async () => {
    render(<HomepageGalleryWidget title="Top Charts" items={makeItems(8)} />, {
      wrapper: MemoryRouter,
    });

    await userEvent.click(screen.getByText('>'));

    expect(screen.getByAltText('Item 6')).toBeInTheDocument();
    expect(screen.getByAltText('Item 8')).toBeInTheDocument();
    expect(screen.queryByAltText('Item 1')).not.toBeInTheDocument();
    expect(screen.getByText('>')).toBeDisabled();
    expect(screen.getByText('<')).toBeEnabled();

  });

  it('goes back to the previous page when the previous button is clicked', async () => {
    render(<HomepageGalleryWidget title="Top Charts" items={makeItems(8)} />, {
      wrapper: MemoryRouter,
    });

    await userEvent.click(screen.getByText('>'));
    await userEvent.click(screen.getByText('<'));

    expect(screen.getByAltText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('<')).toBeDisabled();

  });

  it('never lets the previous index go below 0', () => {
    render(<HomepageGalleryWidget title="Top Charts" items={makeItems(3)} />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByText('<')).toBeDisabled();

  });

  it('links each item to its EntryPage using type and id', () => {
    render(<HomepageGalleryWidget title="Top Charts" items={makeItems(2)} />, {
      wrapper: MemoryRouter,
    });

    const links = screen.getAllByRole('link');
    expect(links[0]).toHaveAttribute('href', '/EntryPage/track/1');
    expect(links[1]).toHaveAttribute('href', '/EntryPage/track/2');
    
  });
});