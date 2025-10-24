"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const noop = () => undefined;
let OLD_ENV;
beforeEach(() => {
    jest.resetModules();
    OLD_ENV = process.env;
    process.env = { ...OLD_ENV };
});
afterEach(() => {
    process.env = OLD_ENV;
});
beforeAll(() => {
    jest.spyOn(console, 'error').mockImplementation(noop);
    jest.spyOn(console, 'warn').mockImplementation(noop);
    jest.spyOn(console, 'log').mockImplementation(noop);
    jest.spyOn(common_1.Logger, 'error').mockImplementation(noop);
    jest.spyOn(common_1.Logger, 'warn').mockImplementation(noop);
    jest.spyOn(common_1.Logger, 'log').mockImplementation(noop);
    jest.spyOn(common_1.Logger, 'verbose').mockImplementation(noop);
    jest.spyOn(common_1.Logger, 'debug').mockImplementation(noop);
    jest.spyOn(common_1.Logger.prototype, 'error').mockImplementation(noop);
    jest.spyOn(common_1.Logger.prototype, 'warn').mockImplementation(noop);
    jest.spyOn(common_1.Logger.prototype, 'log').mockImplementation(noop);
    jest.spyOn(common_1.Logger.prototype, 'verbose').mockImplementation(noop);
    jest.spyOn(common_1.Logger.prototype, 'debug').mockImplementation(noop);
    jest.spyOn(common_1.ConsoleLogger.prototype, 'error').mockImplementation(noop);
    jest.spyOn(common_1.ConsoleLogger.prototype, 'warn').mockImplementation(noop);
    jest.spyOn(common_1.ConsoleLogger.prototype, 'log').mockImplementation(noop);
    jest.spyOn(common_1.ConsoleLogger.prototype, 'verbose').mockImplementation(noop);
    jest.spyOn(common_1.ConsoleLogger.prototype, 'debug').mockImplementation(noop);
});
afterAll(() => {
    jest.restoreAllMocks();
});
//# sourceMappingURL=jest.setup.silence-logs.js.map