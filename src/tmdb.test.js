/** @jest-environment node */
const handler = require('../api/tmdb');

const call = async (query, method = 'GET') => {
  const res = {
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.code = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  await handler({ method, query }, res);
  return res;
};

beforeEach(() => {
  process.env.TMDB_ACCESS_TOKEN = 'secret';
  delete process.env.REACT_APP_READ_ACCESS_TOKEN;
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

test('refuses anything but the lookups the app makes', async () => {
  global.fetch = jest.fn();
  for (const path of [
    undefined,
    '/account',
    '/movie/../account',
    '/movie/1/rating',
    '//evil.com',
    ['/movie/1'],
  ]) {
    expect((await call({ path })).code).toBe(400);
  }
  expect((await call({ path: '/movie/1' }, 'POST')).code).toBe(405);
  delete process.env.TMDB_ACCESS_TOKEN;
  expect((await call({ path: '/movie/1' })).code).toBe(503);
  expect(global.fetch).not.toHaveBeenCalled();
});

test('adds the token on the server and drops unknown parameters', async () => {
  global.fetch = jest.fn(async () => ({
    ok: true,
    status: 200,
    json: async () => ({ id: 1 }),
  }));
  const res = await call({ path: '/movie/1', language: 'en-US', api_key: 'x' });
  expect(res.code).toBe(200);
  expect(res.body).toEqual({ id: 1 });
  const [url, options] = global.fetch.mock.calls[0];
  expect(url).toBe('https://api.themoviedb.org/3/movie/1?language=en-US');
  expect(options.headers.Authorization).toBe('Bearer secret');
  expect(JSON.stringify(res)).not.toMatch(/secret/);
});

test('falls back to the older token name', async () => {
  delete process.env.TMDB_ACCESS_TOKEN;
  process.env.REACT_APP_READ_ACCESS_TOKEN = 'older';
  global.fetch = jest.fn(async () => ({
    ok: true,
    status: 200,
    json: async () => ({}),
  }));
  expect((await call({ path: '/movie/1' })).code).toBe(200);
  expect(global.fetch.mock.calls[0][1].headers.Authorization).toBe(
    'Bearer older'
  );
});

test('passes on 404 and hides other errors', async () => {
  global.fetch = jest.fn(async () => ({ ok: false, status: 404 }));
  expect((await call({ path: '/movie/1' })).code).toBe(404);
  global.fetch = jest.fn(async () => ({ ok: false, status: 401 }));
  const res = await call({ path: '/movie/1' });
  expect(res.code).toBe(502);
  expect(JSON.stringify(res)).not.toMatch(/401|secret/);
});
