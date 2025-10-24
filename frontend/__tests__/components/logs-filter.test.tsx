import React from 'react';

describe('Logs Filter Logic', () => {
  const mockLogs = [
    { id: 1, endpoint: '/api/products', http_method: 'GET', status_code: 200 },
    { id: 2, endpoint: '/api/investments', http_method: 'POST', status_code: 201 },
    { id: 3, endpoint: '/api/products', http_method: 'GET', status_code: 500 },
    { id: 4, endpoint: '/api/wallet/topup', http_method: 'POST', status_code: 400 },
  ];

  it('filters successful requests (2xx)', () => {
    const filtered = mockLogs.filter(log => log.status_code >= 200 && log.status_code < 300);
    expect(filtered).toHaveLength(2);
  });

  it('filters error requests (4xx, 5xx)', () => {
    const filtered = mockLogs.filter(log => log.status_code >= 400);
    expect(filtered).toHaveLength(2);
  });

  it('filters by HTTP method', () => {
    const filtered = mockLogs.filter(log => log.http_method === 'POST');
    expect(filtered).toHaveLength(2);
  });

  it('filters by endpoint', () => {
    const filtered = mockLogs.filter(log => log.endpoint.includes('/api/products'));
    expect(filtered).toHaveLength(2);
  });

  it('combines multiple filters', () => {
    const filtered = mockLogs.filter(
      log => log.http_method === 'GET' && log.status_code === 200
    );
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe(1);
  });
});
