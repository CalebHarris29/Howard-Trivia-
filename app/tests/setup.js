import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

// Unit tests must never touch the network.
globalThis.fetch = () => {
  throw new Error('Network access in tests is not allowed; stub fetch instead.');
};
