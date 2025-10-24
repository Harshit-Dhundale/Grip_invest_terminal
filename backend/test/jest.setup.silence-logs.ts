// test/jest.setup.silence-logs.ts
// Silence noisy console & Nest Logger output in tests exercising error paths
import { Logger, ConsoleLogger } from '@nestjs/common';

const noop = () => undefined;

let OLD_ENV: NodeJS.ProcessEnv;

beforeEach(() => {
  // snapshot and isolate environment for each test
  jest.resetModules();
  OLD_ENV = process.env;
  process.env = { ...OLD_ENV };
});

afterEach(() => {
  // restore environment after each test to prevent bleed-over
  process.env = OLD_ENV;
});

// Silence loggers before all tests
beforeAll(() => {
  // Console
  jest.spyOn(console, 'error').mockImplementation(noop as any);
  jest.spyOn(console, 'warn').mockImplementation(noop as any);
  jest.spyOn(console, 'log').mockImplementation(noop as any); // now enabled

  // Static Nest Logger methods
  jest.spyOn(Logger, 'error').mockImplementation(noop as any);
  jest.spyOn(Logger, 'warn').mockImplementation(noop as any);
  jest.spyOn(Logger, 'log').mockImplementation(noop as any);
  jest.spyOn(Logger, 'verbose').mockImplementation(noop as any);
  jest.spyOn(Logger, 'debug').mockImplementation(noop as any);

  // Instance Logger methods (catches new Logger('name').error(...))
  jest.spyOn(Logger.prototype as any, 'error').mockImplementation(noop);
  jest.spyOn(Logger.prototype as any, 'warn').mockImplementation(noop);
  jest.spyOn(Logger.prototype as any, 'log').mockImplementation(noop);
  jest.spyOn(Logger.prototype as any, 'verbose').mockImplementation(noop);
  jest.spyOn(Logger.prototype as any, 'debug').mockImplementation(noop);

  // Instance ConsoleLogger methods used internally by Nest
  jest.spyOn(ConsoleLogger.prototype as any, 'error').mockImplementation(noop);
  jest.spyOn(ConsoleLogger.prototype as any, 'warn').mockImplementation(noop);
  jest.spyOn(ConsoleLogger.prototype as any, 'log').mockImplementation(noop);
  jest.spyOn(ConsoleLogger.prototype as any, 'verbose').mockImplementation(noop);
  jest.spyOn(ConsoleLogger.prototype as any, 'debug').mockImplementation(noop);
});

// Optionally restore after all tests (not strictly necessary in Jest)
afterAll(() => {
  jest.restoreAllMocks();
});
