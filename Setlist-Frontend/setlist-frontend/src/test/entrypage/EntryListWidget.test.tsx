import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import EntryListWidget from '../../EntryListWidget';
import { getToken } from '../../auth/auth';

vi.mock('../../auth/auth', () => ({
  getToken: vi.fn(),
}));

vi.mock('../../EntryInfoReviewLikeButton', () => ({
  default: ({
    reviewId,
    likes,
    isLiked,
    onToggle,
  }: {
    reviewId: number;
    likes: number;
    isLiked: boolean;
    onToggle: (next: boolean) => void;
  }) => (
    <button
      data-testid={`like-${reviewId}`}
      data-liked={isLiked}
      data-likes={likes}
      onClick={() => onToggle(!isLiked)}
    >
      like
    </button>
  ),
}));

const mockedGetToken = getToken as unknown as ReturnType<typeof vi.fn>;

type ListItem = {
  id: number;
  name: string;
  creator: string;
  creator_pfp: string | null;
  like_count: number;
  like_status: boolean;
  preview_covers: string[];
  has_entry?: boolean;
};

const makeItems = (count: number): ListItem[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `List ${i + 1}`,
    creator: `Creator ${i + 1}`,
    creator_pfp: null,
    like_count: i,
    like_status: false,
    preview_covers: [],
  }));

describe('EntryListWidget', () => {
  const originalLocation = window.location;

  beforeEach(() => {
    mockedGetToken.mockReset();
    vi.restoreAllMocks();
  });

  afterEach(() => {

    Object.defineProperty(window, 'location', {
      configurable: true,
      value: originalLocation,
    });
  });

  it('renders the "Add to List" heading and a create-list card first', () => {
    render(<EntryListWidget items={makeItems(2)} entry_id="10" />);

    expect(screen.getByRole('heading', { name: 'Add to List' })).toBeInTheDocument();
    expect(screen.getByText('Create new list')).toBeInTheDocument();
  });

  it('shows real list items alongside the create card on the first page', () => {
    render(<EntryListWidget items={makeItems(2)} entry_id="10" />);

    expect(screen.getByText('List 1')).toBeInTheDocument();
    expect(screen.getByText('List 2')).toBeInTheDocument();
  });

  it('disables the previous button on the first page', () => {
    render(<EntryListWidget items={makeItems(5)} entry_id="10" />);

    expect(screen.getByText('<')).toBeDisabled();
  });

  it('paginates to further items when clicking next', async () => {
    render(<EntryListWidget items={makeItems(5)} entry_id="10" />);

    await userEvent.click(screen.getByText('>'));

    expect(screen.getByText('List 3')).toBeInTheDocument();
    expect(screen.queryByText('List 1')).not.toBeInTheDocument();
  });

  it('opens the create-list modal when the create card is clicked', async () => {
    render(<EntryListWidget items={makeItems(2)} entry_id="10" />);

    await userEvent.click(screen.getByText('Create new list'));

    expect(screen.getByPlaceholderText('List name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Description')).toBeInTheDocument();
  });

  it('closes the modal when Cancel is clicked', async () => {
    render(<EntryListWidget items={makeItems(2)} entry_id="10" />);

    await userEvent.click(screen.getByText('Create new list'));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByPlaceholderText('List name')).not.toBeInTheDocument();
  });

  it('alerts and does not call fetch when submitting a new list without being logged in', async () => {
    mockedGetToken.mockReturnValue(null);
    const fetchSpy = vi.spyOn(global, 'fetch');
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(<EntryListWidget items={makeItems(2)} entry_id="10" />);

    await userEvent.click(screen.getByText('Create new list'));
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));

    expect(alertSpy).toHaveBeenCalledWith('You must be logged in.');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('creates a new list and adds it to the widget on success', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    const newList = {
      id: 99,
      name: 'My New List',
      creator: 'Me',
      creator_pfp: null,
      like_count: 0,
      like_status: false,
      preview_covers: [],
    };
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ list: newList }),
    } as unknown as Response);

    render(<EntryListWidget items={makeItems(1)} entry_id="10" />);

    await userEvent.click(screen.getByText('Create new list'));
    await userEvent.type(screen.getByPlaceholderText('List name'), 'My New List');
    await userEvent.type(screen.getByPlaceholderText('Description'), 'Description text');
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));

    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:5000/api/list/create',
      expect.objectContaining({
        method: 'POST',
        headers: {
          Authorization: 'Bearer token-abc',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: 'My New List', description: 'Description text' }),
      })
    );

    await waitFor(() => {
      expect(screen.queryByPlaceholderText('List name')).not.toBeInTheDocument();
      expect(screen.getByText('My New List')).toBeInTheDocument();
    });
  });

  it('shows an alert and does not call fetch when liking without being logged in', async () => {
    mockedGetToken.mockReturnValue(null);
    const fetchSpy = vi.spyOn(global, 'fetch');
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(<EntryListWidget items={makeItems(1)} entry_id="10" />);

    await userEvent.click(screen.getByTestId('like-1'));

    expect(alertSpy).toHaveBeenCalledWith('You must be logged in.');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('likes a list with PATCH and updates the like state', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true } as unknown as Response);

    render(<EntryListWidget items={makeItems(1)} entry_id="10" />);

    await userEvent.click(screen.getByTestId('like-1'));

    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:5000/api/list/1/like', {
      method: 'PATCH',
      headers: { Authorization: 'Bearer token-abc' },
    });

    await waitFor(() => {
      expect(screen.getByTestId('like-1')).toHaveAttribute('data-liked', 'true');
    });
  });

  it('alerts and does not call fetch when adding an entry without being logged in', async () => {
    mockedGetToken.mockReturnValue(null);
    const fetchSpy = vi.spyOn(global, 'fetch');
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(<EntryListWidget items={makeItems(1)} entry_id="10" />);

    await userEvent.click(screen.getByText('List 1'));

    expect(alertSpy).toHaveBeenCalledWith('You must be logged in.');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('optimistically disables the list and reloads the page when adding an entry succeeds', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue({ ok: true } as unknown as Response);

    const reloadMock = vi.fn();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, reload: reloadMock },
    });

    render(<EntryListWidget items={makeItems(1)} entry_id="10" />);

    await userEvent.click(screen.getByText('List 1'));

    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:5000/api/list/1/entry/10', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer token-abc',
        'Content-Type': 'application/json',
      },
    });

    await waitFor(() => expect(reloadMock).toHaveBeenCalled());
  });

  it('reverts the optimistic disabled state when adding an entry throws', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    vi.spyOn(global, 'fetch').mockRejectedValue(new Error('network error'));

    render(<EntryListWidget items={makeItems(1)} entry_id="10" />);

    const listButton = screen.getByText('List 1').closest('button');
    expect(listButton).not.toBeNull();

    await userEvent.click(screen.getByText('List 1'));

    await waitFor(() => expect(listButton).not.toBeDisabled());
  });
});