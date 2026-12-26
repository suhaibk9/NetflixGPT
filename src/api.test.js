/** @jest-environment node */
const handler = require('../api/recommend');

const call = async (req) => {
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
  await handler({ method: 'POST', headers: {}, ...req }, res);
  return res;
};

const signedIn = { authorization: 'Bearer user-token' };
const reply = (content) => ({
  ok: true,
  json: async () => ({ choices: [{ message: { content } }] }),
});

beforeEach(() => {
  process.env.DEEPSEEK_API_KEY = 'secret';
  process.env.REACT_APP_FIREBASE_API_KEY = 'firebase';
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

test('keeps hyphens, numbers and titles that look like speech', () => {
  expect(
    handler.parseTitles('Spider-Man | I Am Legend | 12 Angry Men | 1917')
  ).toEqual(['Spider-Man', 'I Am Legend', '12 Angry Men', '1917']);
  expect(handler.parseTitles('1. Up\n2. "Heat"\n- Jaws')).toEqual([
    'Up',
    'Heat',
    'Jaws',
  ]);
  expect(handler.parseTitles('')).toEqual([]);
});

test('rejects bad requests before calling anything', async () => {
  global.fetch = jest.fn();
  expect((await call({ method: 'GET' })).code).toBe(405);
  expect((await call({ body: { query: ' ' } })).code).toBe(400);
  expect((await call({ body: { query: 'x'.repeat(201) } })).code).toBe(400);
  expect((await call({ body: { query: 'space' } })).code).toBe(401);
  delete process.env.DEEPSEEK_API_KEY;
  expect((await call({ body: { query: 'space' } })).code).toBe(503);
  expect(global.fetch).not.toHaveBeenCalled();
});

test('returns titles to a signed-in user', async () => {
  global.fetch = jest
    .fn()
    .mockResolvedValueOnce({ ok: true })
    .mockResolvedValueOnce(reply('Alien | Moon'));
  const res = await call({ headers: signedIn, body: { query: 'space' } });
  expect(res.code).toBe(200);
  expect(res.body).toEqual({ titles: ['Alien', 'Moon'] });

  const [url, options] = global.fetch.mock.calls[1];
  expect(url).toBe('https://api.deepseek.com/chat/completions');
  expect(options.headers.Authorization).toBe('Bearer secret');
  expect(JSON.parse(options.body)).toMatchObject({
    model: 'deepseek-flash',
    thinking: { type: 'disabled' },
  });
});

test('does not call the AI for an invalid token, and hides upstream errors', async () => {
  global.fetch = jest.fn().mockResolvedValueOnce({ ok: false });
  expect(
    (await call({ headers: signedIn, body: { query: 'space' } })).code
  ).toBe(401);
  expect(global.fetch).toHaveBeenCalledTimes(1);

  global.fetch = jest
    .fn()
    .mockResolvedValueOnce({ ok: true })
    .mockResolvedValueOnce({ ok: false, status: 429 });
  const res = await call({ headers: signedIn, body: { query: 'space' } });
  expect(res.code).toBe(502);
  expect(JSON.stringify(res.body)).not.toMatch(/429|secret/);
});
