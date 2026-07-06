/// <reference types="vitest/globals" />
// Mock Firebase for tests
vi.mock('../config/firebase', () => ({
  auth: {},
  db: {},
  functions: {},
  default: {},
}));

vi.mock('@sentry/react', () => ({
  default: { init: vi.fn(), browserTracingIntegration: vi.fn() },
  init: vi.fn(),
  browserTracingIntegration: vi.fn(),
  ErrorBoundary: ({ children }: { children: React.ReactNode }) => children,
}));
