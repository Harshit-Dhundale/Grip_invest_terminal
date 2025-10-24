import jwt from 'jsonwebtoken';

describe('JWT configuration', () => {
  it('issues tokens with short TTL and iss/aud', () => {
    const token = jwt.sign({ sub: 'u1' }, 's3cr3t', {
      expiresIn: '60m',
      issuer: 'gripinvest',
      audience: 'gripinvest-clients',
    });
    const decoded: any = jwt.decode(token);
    expect(decoded.iss).toBe('gripinvest');
    expect(decoded.aud).toBe('gripinvest-clients');
    // exp - iat should be ~3600s
    expect(decoded.exp - decoded.iat).toBeGreaterThanOrEqual(3500);
    expect(decoded.exp - decoded.iat).toBeLessThanOrEqual(3700);
  });
});
