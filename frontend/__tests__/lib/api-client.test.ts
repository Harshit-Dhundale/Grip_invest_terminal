import { apiCall } from '@/lib/api-client';

// Mock global fetch
global.fetch = jest.fn();

describe('apiCall', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should add x-request-id header', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: 'test' }),
    });

    await apiCall('/test', {});

    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.any(Headers),
      })
    );

    const call = (global.fetch as jest.Mock).mock.calls[0];
    const headers = call[1].headers as Headers;
    expect(headers.has('x-request-id')).toBe(true);
  });

  it('should add Idempotency-Key when requiresIdempotency is true', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: 'test' }),
    });

    await apiCall('/test', { requiresIdempotency: true });

    const call = (global.fetch as jest.Mock).mock.calls[0];
    const headers = call[1].headers as Headers;
    expect(headers.has('Idempotency-Key')).toBe(true);
  });

  it('should include credentials', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: 'test' }),
    });

    await apiCall('/test', {});

    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        credentials: 'include',
      })
    );
  });

  it('should throw error on non-ok response', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ message: 'Bad Request' }),
    });

    await expect(apiCall('/test', {})).rejects.toThrow();
  });

  it('should return parsed JSON on success', async () => {
    const mockData = { id: '123', name: 'Test' };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    });

    const result = await apiCall('/test', {});
    expect(result).toEqual(mockData);
  });
});
