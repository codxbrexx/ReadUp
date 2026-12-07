import { ApiError, apiRequest } from './api-client';

jest.mock('./firebase', () => ({
  getClientAuth: () => ({ currentUser: null }),
}));

function mockResponse(init: {
  ok: boolean;
  status: number;
  contentType?: string | null;
  json?: () => Promise<unknown>;
}) {
  return {
    ok: init.ok,
    status: init.status,
    headers: {
      get: (name: string) => (name.toLowerCase() === 'content-type' ? (init.contentType ?? null) : null),
    },
    json: init.json ?? (async () => ({})),
  } as unknown as Response;
}

describe('apiRequest', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('returns parsed JSON for successful JSON responses', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      mockResponse({
        ok: true,
        status: 200,
        contentType: 'application/json; charset=utf-8',
        json: async () => ({ items: [], total: 0 }),
      }),
    );

    await expect(apiRequest<{ items: unknown[]; total: number }>('/passages')).resolves.toEqual({
      items: [],
      total: 0,
    });
  });

  it('returns undefined for 204 No Content', async () => {
    global.fetch = jest.fn().mockResolvedValue(mockResponse({ ok: true, status: 204 }));
    await expect(apiRequest<void>('/vocabulary/saved/1', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('throws ApiError instead of returning null when a 200 response serves HTML', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      mockResponse({
        ok: true,
        status: 200,
        contentType: 'text/html; charset=utf-8',
        json: async () => {
          throw new SyntaxError('Unexpected token < in JSON');
        },
      }),
    );

    await expect(apiRequest('/passages')).rejects.toThrow(ApiError);
  });

  it('throws ApiError when a 200 response has invalid JSON or null body', async () => {
    global.fetch = jest.fn().mockResolvedValueOnce(
      mockResponse({
        ok: true,
        status: 200,
        contentType: 'application/json',
        json: async () => {
          throw new SyntaxError('Unexpected end of JSON input');
        },
      }),
    );

    await expect(apiRequest('/passages')).rejects.toThrow(ApiError);

    (global.fetch as jest.Mock).mockResolvedValueOnce(
      mockResponse({
        ok: true,
        status: 200,
        contentType: 'application/json',
        json: async () => null,
      }),
    );

    await expect(apiRequest('/passages')).rejects.toThrow(ApiError);
  });

  it('throws ApiError with server message on non-OK JSON responses', async () => {
    global.fetch = jest.fn().mockResolvedValue(
      mockResponse({
        ok: false,
        status: 400,
        contentType: 'application/json',
        json: async () => ({ message: ['Invalid query'] }),
      }),
    );

    await expect(apiRequest('/passages')).rejects.toMatchObject({
      status: 400,
      message: 'Invalid query',
    });
  });
});

