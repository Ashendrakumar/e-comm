type Client = typeof import('@/api/client');
const realFetch = globalThis.fetch;

function liveClient(): Client {
  process.env.EXPO_PUBLIC_API_URL = 'https://shop.example.com/';
  let client!: Client;
  jest.isolateModules(() => {
    client = require('@/api/client'); // eslint-disable-line @typescript-eslint/no-require-imports -- read the address again
  });
  return client;
}

afterEach(() => {
  delete process.env.EXPO_PUBLIC_API_URL;
  globalThis.fetch = realFetch;
  jest.useRealTimers();
});

test('the store address works with or without the API path', () => {
  const { apiBase } = liveClient();
  expect(apiBase('https://shop.example.com/')).toBe('https://shop.example.com/api/v1');
  expect(apiBase('https://shop.example.com/api/v1/')).toBe('https://shop.example.com/api/v1');
  expect(apiBase('')).toBe('');
});

test('requests go to the store, and its field messages come back', async () => {
  const client = liveClient();
  const fetch = jest.fn(async () => ({ ok: false, status: 400, text: async () => '{"email":["Taken."]}' }));
  globalThis.fetch = fetch as never;
  await expect(client.call('POST auth/register/', { body: {} })).rejects.toMatchObject({
    status: 400,
    fields: { email: ['Taken.'] },
  });
  expect(fetch).toHaveBeenCalledWith('https://shop.example.com/api/v1/auth/register/', expect.anything());
});

test('the first request waits for a sleeping server, then gives up after a minute', async () => {
  jest.useFakeTimers();
  const client = liveClient();
  globalThis.fetch = ((_: string, { signal }: RequestInit) =>
    new Promise((_ok, no) => signal!.addEventListener('abort', () => no(new Error('aborted'))))) as never;
  const failed = jest.fn();
  client.call('GET config/').catch(failed);
  await jest.advanceTimersByTimeAsync(45000);
  expect(failed).not.toHaveBeenCalled();
  await jest.advanceTimersByTimeAsync(16000);
  expect(failed.mock.calls[0][0].message).toMatch(/too long/);
});
