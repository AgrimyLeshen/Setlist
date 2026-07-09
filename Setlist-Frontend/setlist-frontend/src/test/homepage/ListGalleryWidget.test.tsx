import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import userEvent from '@testing-library/user-event';
import ListGalleryWidget from '../../ListGalleryWidget';
import { getToken } from '../../auth/auth';

vi.mock('../../auth/auth', () => ({
  getToken: vi.fn(),
}));

vi.mock('../../EntryInfoReviewLikeButton', () => ({
  default: ({
    likes,
    isLiked,
    onToggle,
  }: {
    likes: number;
    isLiked: boolean;
    onToggle: (next: boolean) => void;
  }) => (
    <button
      data-testid="like-button"
      data-liked={isLiked}
      data-likes={likes}
      onClick={() => onToggle(!isLiked)}
    >
      like
    </button>
  ),
}));

const mockedGetToken = getToken as unknown as ReturnType<typeof vi.fn>;

const DEFAULT_PFP =
  'https://preview.redd.it/chibi-and-memes-v0-663xcnz6rivf1.jpeg?width=640&crop=smart&auto=webp&s=3906b7e7b2517e00ff7f56ea170ef34e990e1d37';

type ListItem = {
  id: number;
  name: string;
  creator: string;
  creator_pfp: string | null;
  like_count: number;
  like_status: boolean;
  preview_covers: string[];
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

describe('ListGalleryWidget', () => {

  beforeEach(() => {
    mockedGetToken.mockReset();
    vi.restoreAllMocks();
  });

  it('renders the title', () => {
    render(<ListGalleryWidget title="Popular lists" items={[]} />, { wrapper: MemoryRouter });

    expect(screen.getByRole('heading', { name: 'Popular lists' })).toBeInTheDocument();

  });

  it('renders up to itemsPerPage (3) items on the first page', () => {
    render(<ListGalleryWidget title="Popular lists" items={makeItems(5)} />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getAllByTestId('like-button')).toHaveLength(3);
    expect(screen.getByText('List 1')).toBeInTheDocument();
    expect(screen.getByText('List 3')).toBeInTheDocument();
    expect(screen.queryByText('List 4')).not.toBeInTheDocument();

  });

  it('renders nothing when items is empty', () => {
    render(<ListGalleryWidget title="Popular lists" items={[]} />, { wrapper: MemoryRouter });

    expect(screen.queryAllByTestId('like-button')).toHaveLength(0);

  });

  it('disables the previous button on the first page', () => {
    render(<ListGalleryWidget title="Popular lists" items={makeItems(5)} />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByText('<')).toBeDisabled();

  });

  it('disables the next button when all items fit on the current page', () => {
    render(<ListGalleryWidget title="Popular lists" items={makeItems(3)} />, {
      wrapper: MemoryRouter,
    });

    expect(screen.getByText('>')).toBeDisabled();

  });

  it('shows the next page of items when the next button is clicked', async () => {
    render(<ListGalleryWidget title="Popular lists" items={makeItems(5)} />, {
      wrapper: MemoryRouter,
    });

    await userEvent.click(screen.getByText('>'));

    expect(screen.getByText('List 4')).toBeInTheDocument();
    expect(screen.getByText('List 5')).toBeInTheDocument();
    expect(screen.queryByText('List 1')).not.toBeInTheDocument();

  });

  it('goes back to the previous page when the previous button is clicked', async () => {
    render(<ListGalleryWidget title="Popular lists" items={makeItems(5)} />, {
      wrapper: MemoryRouter,
    });

    await userEvent.click(screen.getByText('>'));
    await userEvent.click(screen.getByText('<'));

    expect(screen.getByText('List 1')).toBeInTheDocument();

  });

  it('links each list to its ListContentPage using the id', () => {
    render(<ListGalleryWidget title="Popular lists" items={makeItems(2)} />, {
      wrapper: MemoryRouter,
    });

    const links = screen.getAllByRole('link');
    expect(links[0]).toHaveAttribute('href', '/ListContentPage/1');
    expect(links[1]).toHaveAttribute('href', '/ListContentPage/2');

  });

  it('renders up to 3 preview covers plus the creator picture', () => {
    const items: ListItem[] = [
      {
        id: 1,
        name: 'List 1',
        creator: 'Creator 1',
        creator_pfp: null,
        like_count: 0,
        like_status: false,
        preview_covers: ['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg'],
      },
    ];
    render(<ListGalleryWidget title="Popular lists" items={items} />, { wrapper: MemoryRouter });

    
    expect(screen.getAllByRole('img')).toHaveLength(4);

  });

  it('renders placeholder boxes instead of images when there are no preview covers', () => {
    const items: ListItem[] = [
      {
        id: 1,
        name: 'List 1',
        creator: 'Creator 1',
        creator_pfp: null,
        like_count: 0,
        like_status: false,
        preview_covers: [],
      },
    ];
    render(<ListGalleryWidget title="Popular lists" items={items} />, { wrapper: MemoryRouter });

    
    expect(screen.getAllByRole('img')).toHaveLength(1);

  });

  it('uses the default profile picture when creator_pfp is missing', () => {
    const items: ListItem[] = [
      {
        id: 1,
        name: 'List 1',
        creator: 'Creator 1',
        creator_pfp: null,
        like_count: 0,
        like_status: false,
        preview_covers: [],
      },
    ];
    render(<ListGalleryWidget title="Popular lists" items={items} />, { wrapper: MemoryRouter });

    expect(screen.getAllByRole('img')[0]).toHaveAttribute('src', DEFAULT_PFP);

  });

  it('shows an alert and does not call fetch when liking without being logged in', async () => {
    mockedGetToken.mockReturnValue(null);
    const fetchSpy = vi.spyOn(global, 'fetch');
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    render(<ListGalleryWidget title="Popular lists" items={makeItems(1)} />, {
      wrapper: MemoryRouter,
    });
    await userEvent.click(screen.getByTestId('like-button'));

    expect(alertSpy).toHaveBeenCalledWith('You must be logged in.');
    expect(fetchSpy).not.toHaveBeenCalled();

  });

  it('likes a list with PATCH and increments the like count when logged in', async () => {
    mockedGetToken.mockReturnValue('token-123');
    const fetchSpy = vi
      .spyOn(global, 'fetch')
      .mockResolvedValue({ ok: true } as unknown as Response);

    const items: ListItem[] = [
      {
        id: 1,
        name: 'List 1',
        creator: 'Creator 1',
        creator_pfp: null,
        like_count: 4,
        like_status: false,
        preview_covers: [],
      },
    ];
    render(<ListGalleryWidget title="Popular lists" items={items} />, { wrapper: MemoryRouter });

    await userEvent.click(screen.getByTestId('like-button'));

    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:5000/api/list/1/like', {
      method: 'PATCH',
      headers: { Authorization: 'Bearer token-123' },
    });

    await waitFor(() => {
      expect(screen.getByTestId('like-button')).toHaveAttribute('data-liked', 'true');
      expect(screen.getByTestId('like-button')).toHaveAttribute('data-likes', '5');
    });
    
  });

  it('unlikes a list with DELETE and decrements the like count', async () => {
    mockedGetToken.mockReturnValue('token-123');
    const fetchSpy = vi
      .spyOn(global, 'fetch')
      .mockResolvedValue({ ok: true } as unknown as Response);

    const items: ListItem[] = [
      {
        id: 1,
        name: 'List 1',
        creator: 'Creator 1',
        creator_pfp: null,
        like_count: 4,
        like_status: true,
        preview_covers: [],
      },
    ];
    render(<ListGalleryWidget title="Popular lists" items={items} />, { wrapper: MemoryRouter });

    await userEvent.click(screen.getByTestId('like-button'));

    expect(fetchSpy).toHaveBeenCalledWith(
      'http://localhost:5000/api/list/1/like',
      expect.objectContaining({ method: 'DELETE' })
    );

    await waitFor(() => {
      expect(screen.getByTestId('like-button')).toHaveAttribute('data-liked', 'false');
      expect(screen.getByTestId('like-button')).toHaveAttribute('data-likes', '3');
    });

  });

  it('does not update the like state when the request fails', async () => {
    mockedGetToken.mockReturnValue('token-123');
    vi.spyOn(global, 'fetch').mockResolvedValue({ ok: false } as unknown as Response);

    const items: ListItem[] = [
      {
        id: 1,
        name: 'List 1',
        creator: 'Creator 1',
        creator_pfp: null,
        like_count: 4,
        like_status: false,
        preview_covers: [],
      },
    ];
    render(<ListGalleryWidget title="Popular lists" items={items} />, { wrapper: MemoryRouter });

    await userEvent.click(screen.getByTestId('like-button'));

    await waitFor(() => {
      expect(screen.getByTestId('like-button')).toHaveAttribute('data-liked', 'false');
      expect(screen.getByTestId('like-button')).toHaveAttribute('data-likes', '4');
    });

  });
});