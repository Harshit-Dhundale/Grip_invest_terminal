// test/products.dto.spec.ts
import { validateSync } from 'class-validator';
import { CreateProductDto } from '../src/products/dto/create-product.dto';

describe('CreateProductDto', () => {
  it('fails for invalid yield', () => {
    const dto = Object.assign(new CreateProductDto(), {
      name: 'x', investment_type: 'bond', tenure_months: 12, annual_yield: 150, risk_level: 'low', min_investment: 1000
    });
    const errors = validateSync(dto as any);
    expect(errors.length).toBeGreaterThan(0);
  });
});
