import { auth } from './firebase';
import tmdb from './tmdb';

const findMovie = async (title, signal) => {
  const { results = [] } = await tmdb(
    '/search/movie',
    { query: title, include_adult: 'false' },
    signal
  );
  const withPoster = results.filter((movie) => movie.poster_path);
  return (
    withPoster.find(
      (movie) => movie.title.toLowerCase() === title.toLowerCase()
    ) || withPoster[0]
  );
};

// Asks the AI for titles, then looks each one up. Throws if either step fails
// so the page can say so.
const recommend = async (query, signal) => {
  const idToken = await auth.currentUser?.getIdToken();
  const response = await fetch('/api/recommend', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ query }),
  });
  if (!response.ok) throw new Error(`Recommend API: ${response.status}`);
  const { titles } = await response.json();

  const lookups = await Promise.allSettled(
    titles.map((title) => findMovie(title, signal))
  );
  if (lookups.every(({ status }) => status === 'rejected')) {
    throw lookups[0].reason;
  }
  const movies = lookups.map(({ value }) => value).filter(Boolean);
  return [...new Map(movies.map((movie) => [movie.id, movie])).values()];
};

export default recommend;
