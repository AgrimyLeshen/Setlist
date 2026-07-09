import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import EntryInfoReviewLikeButton from '../../EntryInfoReviewLikeButton';

describe('EntryInfoReviewLikeButton', () => {

  it('renders the like count', () => {
    render(<EntryInfoReviewLikeButton reviewId={1} likes={7} isLiked={false} onToggle={vi.fn()} />);

    expect(screen.getByText('7')).toBeInTheDocument();

  });

  it('shows the inactive heart icon when not liked', () => {
    render(<EntryInfoReviewLikeButton reviewId={1} likes={7} isLiked={false} onToggle={vi.fn()} />);

    const img = screen.getByAltText('like');
    expect(img).toHaveAttribute('src', '/Heart_inactive.svg');

  });

  it('shows the active like icon when liked', () => {
    render(<EntryInfoReviewLikeButton reviewId={1} likes={7} isLiked={true} onToggle={vi.fn()} />);

    const img = screen.getByAltText('liked');
    expect(img).toHaveAttribute('src', '/Like_active.svg');

  });

  it('applies the active text color when liked', () => {
    render(<EntryInfoReviewLikeButton reviewId={1} likes={7} isLiked={true} onToggle={vi.fn()} />);

    expect(screen.getByRole('button')).toHaveClass('text-blue-600');
  });

  it('applies the inactive text color when not liked', () => {
    render(<EntryInfoReviewLikeButton reviewId={1} likes={7} isLiked={false} onToggle={vi.fn()} />);

    expect(screen.getByRole('button')).toHaveClass('text-slate-500');

  });

  it('calls onToggle with true when clicked while not liked', async () => {
    const onToggle = vi.fn();
    render(<EntryInfoReviewLikeButton reviewId={1} likes={7} isLiked={false} onToggle={onToggle} />);

    await userEvent.click(screen.getByRole('button'));

    expect(onToggle).toHaveBeenCalledWith(true);

  });

  it('calls onToggle with false when clicked while liked', async () => {
    const onToggle = vi.fn();
    render(<EntryInfoReviewLikeButton reviewId={1} likes={7} isLiked={true} onToggle={onToggle} />);

    await userEvent.click(screen.getByRole('button'));

    expect(onToggle).toHaveBeenCalledWith(false);
    
  });
});