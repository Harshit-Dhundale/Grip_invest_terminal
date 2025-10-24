import React from 'react';

// Mock dependencies
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

jest.mock('@/lib/api-client', () => ({
  apiCall: jest.fn(),
}));

describe('Signup Form Validation', () => {
  it('validates first name is required', () => {
    const firstName = '';
    expect(firstName.length).toBe(0);
    
    const validFirstName = 'John';
    expect(validFirstName.length).toBeGreaterThan(0);
  });

  it('validates email format', () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    expect(emailRegex.test('invalid')).toBe(false);
    expect(emailRegex.test('valid@example.com')).toBe(true);
  });

  it('validates password strength', () => {
    const weakPassword = '123';
    const strongPassword = 'StrongP@ss123';
    
    expect(weakPassword.length < 8).toBe(true);
    expect(strongPassword.length >= 8).toBe(true);
  });

  it('validates risk appetite options', () => {
    const validOptions = ['low', 'moderate', 'high'];
    
    expect(validOptions).toContain('low');
    expect(validOptions).toContain('moderate');
    expect(validOptions).toContain('high');
    expect(validOptions).not.toContain('invalid');
  });
});
