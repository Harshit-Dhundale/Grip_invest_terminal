import {
  formatCurrency,
  parseDecimal,
  isAdmin,
  decodeJwt,
  isJwtExpired,
  LoginDtoSchema,
  SignupDtoSchema,
  InvestDtoSchema,
  TopupDtoSchema,
} from '@/lib/validators';

describe('Utility Functions', () => {
  describe('formatCurrency', () => {
    it('should format number as INR currency', () => {
      expect(formatCurrency(1234.56)).toBe('₹1,234.56');
      expect(formatCurrency('1234.56')).toBe('₹1,234.56');
    });

    it('should handle large numbers', () => {
      expect(formatCurrency(1234567.89)).toBe('₹12,34,567.89');
    });
  });

  describe('parseDecimal', () => {
    it('should parse decimal strings', () => {
      expect(parseDecimal('123.45')).toBe(123.45);
      expect(parseDecimal('0.99')).toBe(0.99);
    });

    it('should return default value for invalid input', () => {
      expect(parseDecimal(null)).toBe(0);
      expect(parseDecimal(undefined)).toBe(0);
      expect(parseDecimal(null, 100)).toBe(100);
    });
  });

  describe('isAdmin', () => {
    it('should return true for admin role', () => {
      expect(isAdmin(['admin'])).toBe(true);
      expect(isAdmin(['user', 'admin'])).toBe(true);
    });

    it('should return false for non-admin roles', () => {
      expect(isAdmin(['user'])).toBe(false);
      expect(isAdmin([])).toBe(false);
    });
  });

  describe('JWT helpers', () => {
    const validToken =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3OC0xMjM0LTEyMzQtMTIzNC0xMjM0NTY3ODkwMTIiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJyb2xlcyI6WyJ1c2VyIl0sImlhdCI6MTUxNjIzOTAyMiwiZXhwIjo5OTk5OTk5OTk5LCJpc3MiOiJncmlwaW52ZXN0IiwiYXVkIjoiZ3JpcGludmVzdC1jbGllbnRzIn0.X';

    it('should decode valid JWT', () => {
      const decoded = decodeJwt(validToken);
      expect(decoded).toBeTruthy();
      expect(decoded?.email).toBe('test@example.com');
    });

    it('should return null for invalid JWT', () => {
      expect(decodeJwt('invalid')).toBeNull();
    });

    it('should check JWT expiration', () => {
      const expiredToken =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3OC0xMjM0LTEyMzQtMTIzNC0xMjM0NTY3ODkwMTIiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJyb2xlcyI6WyJ1c2VyIl0sImlhdCI6MTUxNjIzOTAyMiwiZXhwIjoxNTE2MjM5MDIyLCJpc3MiOiJncmlwaW52ZXN0IiwiYXVkIjoiZ3JpcGludmVzdC1jbGllbnRzIn0.X';
      expect(isJwtExpired(expiredToken)).toBe(true);
      expect(isJwtExpired(validToken)).toBe(false);
    });
  });
});

describe('Validation Schemas', () => {
  describe('LoginDtoSchema', () => {
    it('should validate correct login data', () => {
      const valid = {
        email: 'test@example.com',
        password: 'password123',
      };
      expect(() => LoginDtoSchema.parse(valid)).not.toThrow();
    });

    it('should reject invalid email', () => {
      const invalid = {
        email: 'not-an-email',
        password: 'password123',
      };
      expect(() => LoginDtoSchema.parse(invalid)).toThrow();
    });

    it('should reject empty password', () => {
      const invalid = {
        email: 'test@example.com',
        password: '',
      };
      expect(() => LoginDtoSchema.parse(invalid)).toThrow();
    });
  });

  describe('SignupDtoSchema', () => {
    it('should validate correct signup data', () => {
      const valid = {
        first_name: 'John',
        last_name: 'Doe',
        email: 'john@example.com',
        password: 'StrongP@ss123',
        risk_appetite: 'moderate' as const,
      };
      expect(() => SignupDtoSchema.parse(valid)).not.toThrow();
    });

    it('should reject short password', () => {
      const invalid = {
        first_name: 'John',
        email: 'john@example.com',
        password: 'short',
      };
      expect(() => SignupDtoSchema.parse(invalid)).toThrow();
    });

    it('should default risk_appetite to moderate', () => {
      const data = {
        first_name: 'John',
        email: 'john@example.com',
        password: 'password123',
      };
      const parsed = SignupDtoSchema.parse(data);
      expect(parsed.risk_appetite).toBe('moderate');
    });
  });

  describe('InvestDtoSchema', () => {
    it('should validate correct investment data', () => {
      const valid = {
        product_id: 'prod-123',
        amount: 5000,
      };
      expect(() => InvestDtoSchema.parse(valid)).not.toThrow();
    });

    it('should reject negative amount', () => {
      const invalid = {
        product_id: 'prod-123',
        amount: -100,
      };
      expect(() => InvestDtoSchema.parse(invalid)).toThrow();
    });

    it('should reject zero amount', () => {
      const invalid = {
        product_id: 'prod-123',
        amount: 0,
      };
      expect(() => InvestDtoSchema.parse(invalid)).toThrow();
    });
  });

  describe('TopupDtoSchema', () => {
    it('should validate correct topup data', () => {
      const valid = { amount: 1000 };
      expect(() => TopupDtoSchema.parse(valid)).not.toThrow();
    });

    it('should reject negative amount', () => {
      const invalid = { amount: -500 };
      expect(() => TopupDtoSchema.parse(invalid)).toThrow();
    });
  });
});
