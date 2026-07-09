import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import EntryMarkerButton, { MarkerType } from '../../EntryMarkerButton';

describe('EntryMarkerButton', () => {
  it('renders the count', () => {
    render(<EntryMarkerButton markerType={MarkerType.Liked} isMarked={false} count={12} onChange={vi.fn()} />);

    expect(screen.getByText('12')).toBeInTheDocument();
  });

  it('shows the inactive icon and border style when not marked', () => {
    render(<EntryMarkerButton markerType={MarkerType.Liked} isMarked={false} count={0} onChange={vi.fn()} />);

    expect(screen.getByAltText('Liked')).toHaveAttribute('src', '/Heart_inactive.svg');
    expect(screen.getByRole('button')).toHaveClass('bg-white', 'border-2', 'border-gray-300');
  });

  it('shows the active icon and active color for Liked when marked', () => {
    render(<EntryMarkerButton markerType={MarkerType.Liked} isMarked={true} count={0} onChange={vi.fn()} />);

    expect(screen.getByAltText('Liked')).toHaveAttribute('src', '/Heart_active.svg');
    expect(screen.getByRole('button')).toHaveClass('bg-red-500');
  });

  it('shows the active icon and active color for Listened when marked', () => {
    render(<EntryMarkerButton markerType={MarkerType.Listened} isMarked={true} count={0} onChange={vi.fn()} />);

    expect(screen.getByAltText('Listened')).toHaveAttribute('src', '/Ear_active.svg');
    expect(screen.getByRole('button')).toHaveClass('bg-green-500');
  });

  it('shows the active icon and active color for Backlog when marked', () => {
    render(<EntryMarkerButton markerType={MarkerType.Backlog} isMarked={true} count={0} onChange={vi.fn()} />);

    expect(screen.getByAltText('Backlog')).toHaveAttribute('src', '/Clock_active.svg');
    expect(screen.getByRole('button')).toHaveClass('bg-blue-700');
  });

  it('calls onChange with true when clicked while unmarked', async () => {
    const onChange = vi.fn();
    render(<EntryMarkerButton markerType={MarkerType.Liked} isMarked={false} count={0} onChange={onChange} />);

    await userEvent.click(screen.getByRole('button'));

    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('calls onChange with false when clicked while marked', async () => {
    const onChange = vi.fn();
    render(<EntryMarkerButton markerType={MarkerType.Liked} isMarked={true} count={0} onChange={onChange} />);

    await userEvent.click(screen.getByRole('button'));

    expect(onChange).toHaveBeenCalledWith(false);
  });
});