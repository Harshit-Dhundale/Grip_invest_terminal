"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const http_exception_filter_1 = require("../src/common/filters/http-exception.filter");
function makeHost(req, res) {
    return {
        switchToHttp: () => ({
            getRequest: () => req,
            getResponse: () => res,
        }),
    };
}
it('joins array message and preserves code on HttpException', () => {
    const statusMock = jest.fn().mockReturnThis();
    const jsonMock = jest.fn();
    const res = { status: statusMock, json: jsonMock };
    const req = { method: 'POST', url: '/arr', headers: {} };
    const filter = new http_exception_filter_1.HttpExceptionFilter();
    const host = makeHost(req, res);
    const ex = new common_1.HttpException({ message: ['a', 'b'], code: 'X_BAD' }, common_1.HttpStatus.UNPROCESSABLE_ENTITY);
    filter.catch(ex, host);
    expect(statusMock).toHaveBeenCalledWith(422);
    const payload = jsonMock.mock.calls[0][0];
    expect(payload).toMatchObject({
        status: 422,
        message: 'a, b',
        code: 'X_BAD',
        path: '/arr',
    });
});
//# sourceMappingURL=http-exception.filter.arraymsg.spec.js.map