"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const class_validator_1 = require("class-validator");
const create_product_dto_1 = require("../src/products/dto/create-product.dto");
describe('CreateProductDto', () => {
    it('fails for invalid yield', () => {
        const dto = Object.assign(new create_product_dto_1.CreateProductDto(), {
            name: 'x', investment_type: 'bond', tenure_months: 12, annual_yield: 150, risk_level: 'low', min_investment: 1000
        });
        const errors = (0, class_validator_1.validateSync)(dto);
        expect(errors.length).toBeGreaterThan(0);
    });
});
//# sourceMappingURL=products.dto.spec.js.map