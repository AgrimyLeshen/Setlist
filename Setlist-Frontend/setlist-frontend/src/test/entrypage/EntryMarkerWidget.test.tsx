import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import EntryMarkerWidget from '../../EntryMarkerWidget';
import { getToken } from '../../auth/auth';

vi.mock('../../auth/auth', () => ({
  getToken: vi.fn(),
}));

vi.mock('../../EntryMarkerButton', async () => {
  const actual = await vi.importActual<typeof import('../../EntryMarkerButton')>('../../EntryMarkerButton');
  return {
    ...actual,
    default: ({
      markerType,
      isMarked,
      count,
      onChange,
    }: {
      markerType: string;
      isMarked: boolean;
      count: number;
      onChange: (next: boolean) => void;
    }) => (
      <button
        data-testid={`marker-${markerType}`}
        data-marked={isMarked}
        data-count={count}
        onClick={() => onChange(!isMarked)}
      >
        {markerType}
      </button>
    ),
  };
});

const mockedGetToken = getToken as unknown as ReturnType<typeof vi.fn>;

const makeInteraction = () => ({
  likes: { user_status: false, total: 1 },
  listened: { user_status: true, total: 2 },
  backlog: { user_status: false, total: 3 },
  ratings: { user_status: 0, total: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } },
});

describe('EntryMarkerWidget', () => {
  beforeEach(() => {
    mockedGetToken.mockReset();
    vi.restoreAllMocks();
  });

  it('renders all three markers with values taken from the interaction', () => {
    render(
      <EntryMarkerWidget interaction={makeInteraction() as any} setInteraction={vi.fn()} entryId="1" />
    );

    expect(screen.getByTestId('marker-Listened')).toHaveAttribute('data-marked', 'true');
    expect(screen.getByTestId('marker-Listened')).toHaveAttribute('data-count', '2');
    expect(screen.getByTestId('marker-Liked')).toHaveAttribute('data-marked', 'false');
    expect(screen.getByTestId('marker-Liked')).toHaveAttribute('data-count', '1');
    expect(screen.getByTestId('marker-Backlog')).toHaveAttribute('data-marked', 'false');
    expect(screen.getByTestId('marker-Backlog')).toHaveAttribute('data-count', '3');
  });

  it('falls back to unmarked / zero counts when interaction is null', () => {
    render(<EntryMarkerWidget interaction={null} setInteraction={vi.fn()} entryId="1" />);

    expect(screen.getByTestId('marker-Listened')).toHaveAttribute('data-marked', 'false');
    expect(screen.getByTestId('marker-Listened')).toHaveAttribute('data-count', '0');
  });

  it('alerts and does not call fetch when toggling without being logged in', async () => {
    mockedGetToken.mockReturnValue(null);
    const fetchSpy = vi.spyOn(global, 'fetch');
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(
      <EntryMarkerWidget interaction={makeInteraction() as any} setInteraction={vi.fn()} entryId="1" />
    );

    await userEvent.click(screen.getByTestId('marker-Liked'));

    expect(alertSpy).toHaveBeenCalledWith('You must be logged in.');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('sends a PATCH request to the "like" route when marking Liked', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true } as unknown as Response);

    render(
      <EntryMarkerWidget interaction={makeInteraction() as any} setInteraction={vi.fn()} entryId="42" />
    );

    await userEvent.click(screen.getByTestId('marker-Liked'));

    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:5000/api/entry/42/like', {
      method: 'PATCH',
      headers: { Authorization: 'Bearer token-abc' },
    });
  });

  it('sends a DELETE request to the "listen" route when unmarking Listened', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true } as unknown as Response);

    render(
      <EntryMarkerWidget interaction={makeInteraction() as any} setInteraction={vi.fn()} entryId="42" />
    );

    await userEvent.click(screen.getByTestId('marker-Listened'));

    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:5000/api/entry/42/listen', {
      method: 'DELETE',
      headers: { Authorization: 'Bearer token-abc' },
    });
  });

  it('alerts and does not update the interaction when the request fails', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    vi.spyOn(global, 'fetch').mockResolvedValue({ ok: false } as unknown as Response);
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    const setInteraction = vi.fn();

    render(
      <EntryMarkerWidget interaction={makeInteraction() as any} setInteraction={setInteraction} entryId="42" />
    );

    await userEvent.click(screen.getByTestId('marker-Liked'));

    await waitFor(() => expect(alertSpy).toHaveBeenCalledWith('Request failed'));
    expect(setInteraction).not.toHaveBeenCalled();
  });

  it('updates the interaction with the new status and total on success', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true } as unknown as Response);
    const setInteraction = vi.fn();

    render(
      <EntryMarkerWidget interaction={makeInteraction() as any} setInteraction={setInteraction} entryId="42" />
    );

    await userEvent.click(screen.getByTestId('marker-Liked'));

    await waitFor(() => expect(setInteraction).toHaveBeenCalled());
    const updater = setInteraction.mock.calls[0][0];
    const result = updater(makeInteraction());
    expect(result.likes.user_status).toBe(true);
    expect(result.likes.total).toBe(2);
  });

  it('does nothing when the interaction updater receives a null previous value', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true } as unknown as Response);
    const setInteraction = vi.fn();

    render(<EntryMarkerWidget interaction={null} setInteraction={setInteraction} entryId="42" />);

    await userEvent.click(screen.getByTestId('marker-Liked'));

    await waitFor(() => expect(setInteraction).toHaveBeenCalled());
    const updater = setInteraction.mock.calls[0][0];
    expect(updater(null)).toBeNull();
  });
});