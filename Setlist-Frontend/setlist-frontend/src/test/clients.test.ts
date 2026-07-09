import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiFetch } from '../api/clients';
import { getToken } from '../auth/auth';

vi.mock('../auth/auth', () => ({
  getToken: vi.fn(),
}));

const mockedGetToken = getToken as unknown as ReturnType<typeof vi.fn>;

const jsonResponse = (data: unknown, ok = true) =>
  ({
    ok,
    json: () => Promise.resolve(data),
  }) as unknown as Response;

describe('apiFetch', () => {
  beforeEach(() => {
    mockedGetToken.mockReset();
    vi.restoreAllMocks();
  });

  it('calls fetch with the full URL and a JSON content type header', async () => {
    mockedGetToken.mockReturnValue(null);
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(jsonResponse({ hello: 'world' }));

    await apiFetch('/api/user/me');

    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:5000/api/user/me', {
      headers: { 'Content-Type': 'application/json' },
    });
  });

  it('adds an Authorization header when a token is present', async () => {
    mockedGetToken.mockReturnValue('token-abc');
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(jsonResponse({}));

    await apiFetch('/api/user/me');

    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:5000/api/user/me', {
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer token-abc',
      },
    });
  });

  it('omits the Authorization header when there is no token', async () => {
    mockedGetToken.mockReturnValue(null);
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(jsonResponse({}));

    await apiFetch('/api/user/me');

    const [, init] = fetchSpy.mock.calls[0];
    expect(init?.headers).not.toHaveProperty('Authorization');
  });

  it('merges custom options like method and body with the headers', async () => {
    mockedGetToken.mockReturnValue(null);
    const fetchSpy = vi.spyOn(global, 'fetch').mockResolvedValue(jsonResponse({}));

    await apiFetch('/api/list/1/like', { method: 'PATCH' });

    expect(fetchSpy).toHaveBeenCalledWith('http://localhost:5000/api/list/1/like', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
    });
  });

  it('resolves with the parsed JSON body on success', async () => {
    mockedGetToken.mockReturnValue(null);
    vi.spyOn(global, 'fetch').mockResolvedValue(jsonResponse({ user_id: 1 }));

    const result = await apiFetch('/api/user/me');

    expect(result).toEqual({ user_id: 1 });
  });

  it('throws the error message from the response body when the request fails', async () => {
    mockedGetToken.mockReturnValue(null);
    vi.spyOn(global, 'fetch').mockResolvedValue(jsonResponse({ message: 'Not authorized' }, false));

    await expect(apiFetch('/api/user/me')).rejects.toThrow('Not authorized');
  });

  it('throws a default error message when the response body has no message', async () => {
    mockedGetToken.mockReturnValue(null);
    vi.spyOn(global, 'fetch').mockResolvedValue(jsonResponse({}, false));

    await expect(apiFetch('/api/user/me')).rejects.toThrow('API Error');
  });
});