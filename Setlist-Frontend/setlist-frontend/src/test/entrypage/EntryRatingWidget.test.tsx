import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import EntryRatingWidget from '../../EntryRatingWidget';
import { getToken } from '../../auth/auth';

vi.mock('../../auth/auth', () => ({
  getToken: vi.fn(),
}));

vi.mock('../../EntryMarkerWidget', () => ({
  default: () => <div data-testid="entry-marker-widget" />,
}));

const mockedGetToken = getToken as unknown as ReturnType<typeof vi.fn>;

const makeInteraction = (overrides: Record<string, unknown> = {}) => ({
  ratings: {
    user_status: 0,
    total: 10,
    distribution: { 1: 1, 2: 1, 3: 2, 4: 2, 5: 4 },
  },
  likes: { user_status: false, total: 0 },
  listened: { user_status: false, total: 0 },
  backlog: { user_status: false, total: 0 },
  ...overrides,
});

describe('EntryRatingWidget', () => {
  beforeEach(() => {
    mockedGetToken.mockReset();
    vi.restoreAllMocks();
  });

  it('renders the child EntryMarkerWidget', () => {
    mockedGetToken.mockReturnValue(null);
    render(
      <EntryRatingWidget entryId="1" interaction={makeInteraction() as any} setInteraction={vi.fn()} threshold={0.5} />
    );

    expect(screen.getByTestId('entry-marker-widget')).toBeInTheDocument();
  });

  it('renders 5 rating stars', () => {
    mockedGetToken.mockReturnValue(null);
    render(
      <EntryRatingWidget entryId="1" interaction={makeInteraction() as any} setInteraction={vi.fn()} threshold={0.5} />
    );

    expect(screen.getByRole('button', { name: 'Rate 1 star' })).toBeInTheDocument();
    for (let i = 2; i <= 5; i += 1) {
      expect(screen.getByRole('button', { name: `Rate ${i} stars` })).toBeInTheDocument();
    }
  });

  it('shows the computed average rating when nothing has been selected', () => {
    mockedGetToken.mockReturnValue(null);
    render(
      <EntryRatingWidget entryId="1" interaction={makeInteraction() as any} setInteraction={vi.fn()} threshold={0.5} />
    );

    expect(screen.getByText('Average rating 3.7 out of 5')).toBeInTheDocument();
  });

  it('shows an average of 0 when there is no interaction data', () => {
    mockedGetToken.mockReturnValue(null);
    render(<EntryRatingWidget entryId="1" interaction={null} setInteraction={vi.fn()} threshold={0.5} />);

    expect(screen.getByText('Average rating 0.0 out of 5')).toBeInTheDocument();
  });

  it('preselects the rating from interaction.ratings.user_status', () => {
    mockedGetToken.mockReturnValue(null);
    render(
      <EntryRatingWidget
        entryId="1"
        interaction={
          makeInteraction({
            ratings: { user_status: 4, total: 10, distribution: { 1: 1, 2: 1, 3: 2, 4: 2, 5: 4 } },
          }) as any
        }
        setInteraction={vi.fn()}
        threshold={0.5}
      />
    );

    expect(screen.getByText('You selected 4 stars')).toBeInTheDocument();
  });

  it('alerts and does not call fetch when rating without being logged in', async () => {
    mockedGetToken.mockReturnValue(null);
    const fetchSpy = vi.spyOn(global, 'fetch');
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(
      <EntryRatingWidget entryId="1" interaction={makeInteraction() as any} setInteraction={vi.fn()} threshold={0.5} />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Rate 4 stars' }));

    expect(alertSpy).toHaveBeenCalledWith('You must be logged in to rate');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('submits the rating and refreshes the interaction when logged in', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    const updatedInteraction = makeInteraction({
      ratings: { user_status: 4, total: 11, distribution: { 1: 1, 2: 1, 3: 2, 4: 3, 5: 4 } },
    });
    const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation((url: any) => {
      if (String(url).endsWith('/rate')) {
        return Promise.resolve({ ok: true } as unknown as Response);
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(updatedInteraction),
      } as unknown as Response);
    });
    const setInteraction = vi.fn();

    render(
      <EntryRatingWidget
        entryId="1"
        interaction={makeInteraction() as any}
        setInteraction={setInteraction}
        threshold={0.5}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Rate 4 stars' }));

    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:5000/api/entry/1/rate',
      expect.objectContaining({
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer token-abc',
        },
        body: JSON.stringify({ rating: 4 }),
      })
    );

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith('http://localhost:5000/api/entry/1/statistics', {
        headers: { Authorization: 'Bearer token-abc' },
      });
      expect(setInteraction).toHaveBeenCalledWith(updatedInteraction);
    });
  });

  it('alerts when submitting the rating fails, but still refreshes statistics', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation((url: any) => {
      if (String(url).endsWith('/rate')) {
        return Promise.resolve({ ok: false } as unknown as Response);
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(makeInteraction()),
      } as unknown as Response);
    });

    render(
      <EntryRatingWidget entryId="1" interaction={makeInteraction() as any} setInteraction={vi.fn()} threshold={0.5} />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Rate 2 stars' }));

    await waitFor(() => expect(alertSpy).toHaveBeenCalledWith('Failed to submit rating'));
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('highlights a star on hover and resets when the mouse leaves', () => {
    mockedGetToken.mockReturnValue(null);
    const noRatings = makeInteraction({
      ratings: { user_status: 0, total: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } },
    });
    render(<EntryRatingWidget entryId="1" interaction={noRatings as any} setInteraction={vi.fn()} threshold={0.5} />);

    const starThree = screen.getByRole('button', { name: 'Rate 3 stars' });
    expect(starThree.className).not.toContain('bg-gradient-to-br');

    fireEvent.mouseEnter(starThree);
    expect(starThree.className).toContain('bg-gradient-to-br');

    fireEvent.mouseLeave(starThree);
    expect(starThree.className).not.toContain('bg-gradient-to-br');
  });
});