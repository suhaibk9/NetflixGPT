import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { routes } from './App';
import { createStore } from './utils/appStore';
import { pickTrailer } from './utils/tmdb';
import { validate } from './utils/validate';

const mockUser = { uid: '1', email: 'a@b.com', displayName: 'Sam', photoURL: null };
let mockSignedIn = true;
jest.mock('./utils/firebase', () => ({
  auth: { currentUser: { getIdToken: async () => 'token' } },
}));
jest.mock('firebase/auth', () => ({
  onAuthStateChanged: (auth, callback) => {
    callback(mockSignedIn ? mockUser : null);
    return () => {};
  },
}));

const movie = (id, title) => ({
  id,
  title,
  overview: `About ${title}`,
  poster_path: '/p.jpg',
  backdrop_path: '/b.jpg',
  genre_ids: [878],
});

// Answers each request from the first matching [pattern, body] pair. A number
// is an error status.
const respond = (...pairs) => {
  global.fetch = jest.fn(async (url) => {
    const [, body] = pairs.find(([pattern]) => pattern.test(url)) || [];
    return typeof body === 'number' || body === undefined
      ? { ok: false, status: body || 404 }
      : { ok: true, json: async () => body };
  });
};

const renderAt = (path) => {
  window.scrollTo = () => {};
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Provider store={createStore()}>
      <RouterProvider router={router} />
    </Provider>
  );
  return router;
};

const askAI = async (text) => {
  fireEvent.change(await screen.findByRole('textbox'), {
    target: { value: text },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Explore' }));
};

beforeEach(() => {
  mockSignedIn = true;
});

test('validates the sign-up form', () => {
  const values = { name: 'Zoë', email: 'zoe+tv@example.com', password: 'abc123' };
  expect(validate(values, false)).toEqual({});
  expect(
    Object.keys(validate({ name: '', email: 'x', password: 'abc' }, false))
  ).toEqual(['name', 'email', 'password']);
});

test('prefers a trailer on YouTube', () => {
  const teaser = { type: 'Teaser', site: 'YouTube', key: 't' };
  const trailer = { type: 'Trailer', site: 'YouTube', key: 'r' };
  const vimeo = { type: 'Trailer', site: 'Vimeo', key: 'v' };
  expect(pickTrailer([vimeo, teaser, trailer])).toBe(trailer);
  expect(pickTrailer([vimeo, teaser])).toBe(teaser);
  expect(pickTrailer([vimeo])).toBeNull();
});

test('sends signed-out visitors to the sign-in page', async () => {
  mockSignedIn = false;
  const router = renderAt('/browse');
  expect(
    await screen.findByRole('heading', { name: 'Sign in to Velvet Row' })
  ).toBeInTheDocument();
  expect(router.state.location.pathname).toBe('/');
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(screen.getByLabelText('Email')).toHaveFocus();
});

test('shows the rows that loaded when one fails', async () => {
  respond(
    [/genre/, { genres: [{ id: 878, name: 'Science Fiction' }] }],
    [/movie\/popular/, 500],
    [/movie\/(now_playing|top_rated|upcoming)/, { results: [movie(1, 'Alien')] }],
    [/movie\/1&/, { ...movie(1, 'Alien'), videos: { results: [] } }]
  );
  renderAt('/browse');
  expect(await screen.findByRole('region', { name: 'Now Playing' })).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: 'Popular Movies' })).not.toBeInTheDocument();
  await waitFor(() => expect(screen.getAllByText('Sci-Fi').length).toBe(3));
});

test('offers a retry when the database is down', async () => {
  respond();
  renderAt('/tvshows');
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load TV shows');
  respond([/tv\/popular/, { results: [{ ...movie(2), title: undefined, name: 'Dark' }] }]);
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('region', { name: 'Popular Shows' })).toBeInTheDocument();
});

test('shows AI suggestions as movie cards', async () => {
  respond(
    [/api\/recommend/, { titles: ['Alien', 'Unknown Film'] }],
    [/query=Alien/, { results: [movie(5, 'Aliens'), movie(1, 'Alien')] }],
    [/query=Unknown/, { results: [] }]
  );
  renderAt('/gptsearch');
  await askAI('space');
  expect(await screen.findByRole('link', { name: /^Alien/ })).toHaveAttribute('href', '/movie/1');
  expect(screen.getByText('AI suggestions for “space”')).toBeInTheDocument();
});

test('says so when the AI fails, and shows no made-up suggestions', async () => {
  respond([/api\/recommend/, 502], [/search/, { results: [movie(9, 'Inception')] }]);
  renderAt('/gptsearch');
  await askAI('space');
  expect(await screen.findByRole('alert')).toHaveTextContent('AI search is not working');
  expect(screen.queryByText('Inception')).not.toBeInTheDocument();
});

test('shows details, and a clear message for a missing title', async () => {
  respond([
    /movie\/1&/,
    {
      ...movie(1, 'Alien'),
      release_date: '1979-05-25',
      runtime: 117,
      vote_average: 8.1,
      vote_count: 100,
      videos: { results: [{ type: 'Trailer', site: 'YouTube', key: 'abc' }] },
    },
  ]);
  const router = renderAt('/movie/1');
  expect(await screen.findByRole('heading', { name: 'Alien' })).toBeInTheDocument();
  expect(screen.getByText(/1979 · 1h 57m/)).toBeInTheDocument();
  expect(screen.getByTitle('Alien trailer')).toBeInTheDocument();
  router.navigate('/movie/404');
  expect(await screen.findByText('Title not found')).toBeInTheDocument();
});

test.each([
  ['/browse', false],
  ['/tvshows', false],
  ['/gptsearch', false],
  ['/movie/1', false],
  ['/tv/1', false],
  ['/account', true],
  ['/', true],
])('shows the demo notice only where it belongs: %s', async (path, shown) => {
  mockSignedIn = path !== '/';
  respond([/movie%2F1|tv%2F1|\/movie\/1|\/tv\/1/, movie(1, 'Dune')], [/./, { results: [movie(1, 'Dune')], genres: [] }]);
  renderAt(path);
  await screen.findAllByRole('main');
  expect(screen.queryAllByText(/demo project/i)).toHaveLength(shown ? 1 : 0);
});
