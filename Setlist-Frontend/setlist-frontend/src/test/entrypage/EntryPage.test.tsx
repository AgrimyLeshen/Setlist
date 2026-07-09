import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import EntryPage from '../../EntryPage';
import { getToken } from '../../auth/auth';
import { useParams } from 'react-router-dom';

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useParams: vi.fn(),
  };
});

vi.mock('../../auth/auth', () => ({
  getToken: vi.fn(),
}));

vi.mock('../../Header', () => ({ default: () => <div data-testid="header" /> }));
vi.mock('../../HeaderSpacer', () => ({ default: () => <div data-testid="header-spacer" /> }));
vi.mock('../../Footer', () => ({ default: () => <div data-testid="footer" /> }));

vi.mock('../../EntryHeadline', () => ({
  default: ({ entry }: { entry: any }) => <div data-testid="entry-headline" data-title={entry?.title} />,
}));

vi.mock('../../EntryInfo', () => ({
  default: ({ entry }: { entry: any }) => <div data-testid="entry-info" data-title={entry?.title} />,
}));

vi.mock('../../EntryRatingWidget', () => ({
  default: ({
    entryId,
    entryType,
    interaction,
  }: {
    entryId: string;
    entryType?: string;
    interaction: unknown;
  }) => (
    <div
      data-testid="entry-rating-widget"
      data-entry-id={entryId}
      data-entry-type={entryType}
      data-has-interaction={interaction ? 'true' : 'false'}
    />
  ),
}));

vi.mock('../../EntryListWidget', () => ({
  default: ({ entry_id, items }: { entry_id: string; items: unknown[] }) => (
    <div data-testid="entry-list-widget" data-entry-id={entry_id} data-items={JSON.stringify(items)} />
  ),
}));

const mockedUseParams = useParams as unknown as ReturnType<typeof vi.fn>;
const mockedGetToken = getToken as unknown as ReturnType<typeof vi.fn>;

const jsonResponse = (data: unknown) => ({ ok: true, json: () => Promise.resolve(data) }) as unknown as Response;

const entryData = { id: 1, title: 'My Song', type: 'track', cover_medium: 'cover.jpg', genre: 'Pop' };

describe('EntryPage', () => {
  beforeEach(() => {
    mockedUseParams.mockReset();
    mockedGetToken.mockReset();
    vi.restoreAllMocks();
  });

  it('shows a "does not exist" message when there is no id', () => {
    mockedUseParams.mockReturnValue({ id: undefined, type: undefined });
    mockedGetToken.mockReturnValue(null);

    render(<EntryPage />);

    expect(screen.getByText('This entry does not exist.')).toBeInTheDocument();
    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('header-spacer')).toBeInTheDocument();
  });

  it('shows a loading state while the entry has not been fetched yet', () => {
    mockedUseParams.mockReturnValue({ id: '1', type: 'track' });
    mockedGetToken.mockReturnValue(null);
    vi.spyOn(global, 'fetch').mockImplementation(() => new Promise(() => {}));

    render(<EntryPage />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('stays in the loading state when the id is present but the type is missing', () => {
    mockedUseParams.mockReturnValue({ id: '1', type: undefined });
    mockedGetToken.mockReturnValue(null);
    const fetchSpy = vi.spyOn(global, 'fetch');

    render(<EntryPage />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('fetches the entry, statistics and lists once id and type are available', async () => {
    mockedUseParams.mockReturnValue({ id: '1', type: 'track' });
    mockedGetToken.mockReturnValue('token-abc');
    const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation((url: any) => {
      if (String(url).includes('/statistics')) return Promise.resolve(jsonResponse({ ratings: { total: 0 } }));
      if (String(url).includes('/lists')) return Promise.resolve(jsonResponse([{ id: 1, name: 'List 1' }]));
      return Promise.resolve(jsonResponse(entryData));
    });

    render(<EntryPage />);

    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(3));
    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:5000/api/entry/track/1');
    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:5000/api/entry/1/statistics', {
      headers: { Authorization: 'Bearer token-abc' },
    });
    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:5000/api/user/me/lists', {
      headers: { Authorization: 'Bearer token-abc' },
    });
  });

  it('omits the Authorization header for the lists request when there is no token', async () => {
    mockedUseParams.mockReturnValue({ id: '1', type: 'track' });
    mockedGetToken.mockReturnValue(null);
    const fetchSpy = vi.spyOn(global, 'fetch').mockImplementation((url: any) => {
      if (String(url).includes('/statistics')) return Promise.resolve(jsonResponse(null));
      if (String(url).includes('/lists')) return Promise.resolve(jsonResponse([]));
      return Promise.resolve(jsonResponse(entryData));
    });

    render(<EntryPage />);

    await waitFor(() =>
      expect(fetchSpy).toHaveBeenCalledWith('http://localhost:5000/api/user/me/lists', { headers: {} })
    );
  });

  it('renders the entry sub-components once the entry has loaded', async () => {
    mockedUseParams.mockReturnValue({ id: '1', type: 'track' });
    mockedGetToken.mockReturnValue('token-abc');
    vi.spyOn(global, 'fetch').mockImplementation((url: any) => {
      if (String(url).includes('/statistics')) return Promise.resolve(jsonResponse({ ratings: { total: 5 } }));
      if (String(url).includes('/lists')) return Promise.resolve(jsonResponse([{ id: 1, name: 'List 1' }]));
      return Promise.resolve(jsonResponse(entryData));
    });

    render(<EntryPage />);

    await waitFor(() => expect(screen.getByTestId('entry-headline')).toHaveAttribute('data-title', 'My Song'));

    expect(screen.getByTestId('entry-info')).toHaveAttribute('data-title', 'My Song');
    expect(screen.getByTestId('entry-rating-widget')).toHaveAttribute('data-entry-id', '1');
    expect(screen.getByTestId('entry-rating-widget')).toHaveAttribute('data-entry-type', 'track');
    expect(screen.getByTestId('entry-list-widget')).toHaveAttribute('data-entry-id', '1');
    expect(screen.getByTestId('footer')).toBeInTheDocument();
  });
});