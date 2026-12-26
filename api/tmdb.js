// Vercel serverless function. It keeps the TMDB token on the server and only
// passes on the lookups the app makes.
const TMDB_URL = 'https://api.themoviedb.org/3';
const TIMEOUT_MS = 10000;
const PATHS =
  /^\/(genre\/(movie|tv)\/list|search\/movie|movie\/(now_playing|popular|top_rated|upcoming|\d{1,10})|tv\/(airing_today|on_the_air|top_rated|popular|\d{1,10}))$/;
const PARAMS = [
  'language',
  'region',
  'query',
  'include_adult',
  'append_to_response',
];

const handler = async (req, res) => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Use GET.' });
  }
  const { path } = req.query;
  if (typeof path !== 'string' || !PATHS.test(path)) {
    return res.status(400).json({ error: 'Unknown lookup.' });
  }
  // The second name is the one already set in Vercel.
  const token =
    process.env.TMDB_ACCESS_TOKEN || process.env.REACT_APP_READ_ACCESS_TOKEN;
  if (!token) {
    return res.status(503).json({ error: 'Movie data is not set up.' });
  }

  const params = new URLSearchParams();
  PARAMS.forEach((name) => {
    const value = req.query[name];
    if (typeof value === 'string') params.set(name, value.slice(0, 200));
  });

  try {
    const response = await fetch(`${TMDB_URL}${path}?${params}`, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status === 404) {
      return res.status(404).json({ error: 'Not found.' });
    }
    if (!response.ok) throw new Error(`TMDB returned ${response.status}`);
    const data = await response.json();
    res.setHeader('Cache-Control', 'public, s-maxage=3600');
    return res.status(200).json(data);
  } catch (error) {
    console.error('TMDB lookup failed:', error.message);
    return res.status(502).json({ error: 'TMDB did not answer.' });
  }
};

module.exports = handler;
