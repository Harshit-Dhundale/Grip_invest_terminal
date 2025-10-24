import '@testing-library/jest-dom'

// Mock crypto.randomUUID for tests
if (typeof crypto === 'undefined') {
  global.crypto = {
    randomUUID: () => '00000000-0000-0000-0000-000000000000',
  }
}
