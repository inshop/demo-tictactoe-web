import { afterEach, describe, expect, it, vi } from 'vitest';

describe('settings', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('uses http://localhost:3001 when NEXT_PUBLIC_SERVER_URL is unset', async () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', undefined);

    const { settings } = await import('./settings');

    expect(settings.serverUrl).toBe('http://localhost:3001');
  });

  it('uses http://localhost:3001 when NEXT_PUBLIC_SERVER_URL is empty', async () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', '');

    const { settings } = await import('./settings');

    expect(settings.serverUrl).toBe('http://localhost:3001');
  });

  it('uses NEXT_PUBLIC_SERVER_URL when it is set', async () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'http://example.test:4000');

    const { settings } = await import('./settings');

    expect(settings.serverUrl).toBe('http://example.test:4000');
  });
});
