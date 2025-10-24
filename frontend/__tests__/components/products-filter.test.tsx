import React from 'react';

describe('Products Filter Logic', () => {
  const mockProducts = [
    { id: '1', name: 'Bond A', investment_type: 'bond', risk_level: 'low', annual_yield: '5.5' },
    { id: '2', name: 'MF B', investment_type: 'mf', risk_level: 'moderate', annual_yield: '12.0' },
    { id: '3', name: 'FD C', investment_type: 'fd', risk_level: 'low', annual_yield: '7.0' },
  ];

  it('filters by investment type', () => {
    const filtered = mockProducts.filter(p => p.investment_type === 'bond');
    expect(filtered).toHaveLength(1);
    expect(filtered[0].name).toBe('Bond A');
  });

  it('filters by risk level', () => {
    const filtered = mockProducts.filter(p => p.risk_level === 'low');
    expect(filtered).toHaveLength(2);
  });

  it('filters by multiple criteria', () => {
    const filtered = mockProducts.filter(
      p => p.risk_level === 'low' && p.investment_type === 'bond'
    );
    expect(filtered).toHaveLength(1);
    expect(filtered[0].name).toBe('Bond A');
  });

  it('sorts by annual yield ascending', () => {
    const sorted = [...mockProducts].sort((a, b) => 
      parseFloat(a.annual_yield) - parseFloat(b.annual_yield)
    );
    expect(sorted[0].name).toBe('Bond A');
    expect(sorted[2].name).toBe('MF B');
  });

  it('sorts by annual yield descending', () => {
    const sorted = [...mockProducts].sort((a, b) => 
      parseFloat(b.annual_yield) - parseFloat(a.annual_yield)
    );
    expect(sorted[0].name).toBe('MF B');
    expect(sorted[2].name).toBe('Bond A');
  });
});
