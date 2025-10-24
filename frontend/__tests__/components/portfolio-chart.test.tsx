import React from 'react';

describe('Portfolio Chart Data Processing', () => {
  const mockInvestments = [
    { id: '1', amount: '10000.00', product: { risk_level: 'low' } },
    { id: '2', amount: '15000.00', product: { risk_level: 'moderate' } },
    { id: '3', amount: '5000.00', product: { risk_level: 'low' } },
  ];

  it('calculates total invested amount', () => {
    const total = mockInvestments.reduce(
      (sum, inv) => sum + parseFloat(inv.amount),
      0
    );
    expect(total).toBe(30000);
  });

  it('groups by risk level', () => {
    const grouped = mockInvestments.reduce((acc, inv) => {
      const risk = inv.product.risk_level;
      acc[risk] = (acc[risk] || 0) + parseFloat(inv.amount);
      return acc;
    }, {} as Record<string, number>);

    expect(grouped.low).toBe(15000);
    expect(grouped.moderate).toBe(15000);
  });

  it('calculates risk distribution percentages', () => {
    const total = mockInvestments.reduce(
      (sum, inv) => sum + parseFloat(inv.amount),
      0
    );

    const grouped = mockInvestments.reduce((acc, inv) => {
      const risk = inv.product.risk_level;
      acc[risk] = (acc[risk] || 0) + parseFloat(inv.amount);
      return acc;
    }, {} as Record<string, number>);

    const percentages = Object.entries(grouped).map(([risk, amount]) => ({
      risk,
      percentage: (amount / total) * 100,
    }));

    expect(percentages.find(p => p.risk === 'low')?.percentage).toBe(50);
    expect(percentages.find(p => p.risk === 'moderate')?.percentage).toBe(50);
  });
});
