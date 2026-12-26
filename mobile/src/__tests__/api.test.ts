import { ApiError, setSignedOutHandler, setToken } from '@/api/client';
import { api } from '@/api/endpoints';
import { SAMPLE_LOGIN } from '@/sample/server';

afterEach(() => {
  setToken(null);
  setSignedOutHandler(() => {});
});

test('products can be filtered by category', async () => {
  const tree = await api.categoryTree();
  expect(tree).toHaveLength(14);
  const page = await api.products({ category: tree[0].slug }, 1);
  expect(page.count).toBeGreaterThan(0);
  expect(page.results.length).toBeLessThanOrEqual(page.count);
});

test('a wrong password is refused with a message', async () => {
  await expect(api.login(SAMPLE_LOGIN.email, 'nope')).rejects.toMatchObject({
    message: 'Incorrect email or password.',
  });
});

test('signing in opens the account, and an old token signs the customer out', async () => {
  const session = await api.login(SAMPLE_LOGIN.email, SAMPLE_LOGIN.password);
  setToken(session.token);
  expect((await api.me()).email).toBe(SAMPLE_LOGIN.email);

  const signedOut = jest.fn();
  setSignedOutHandler(signedOut);
  setToken('expired');
  await expect(api.me()).rejects.toBeInstanceOf(ApiError);
  expect(signedOut).toHaveBeenCalledTimes(1);
});
