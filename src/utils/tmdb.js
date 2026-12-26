const BASE_URL = 'https://api.themoviedb.org/3';

const tmdb = async (path, params = {}, signal) => {
  const query = new URLSearchParams({ language: 'en-US', ...params });
  const response = await fetch(`${BASE_URL}${path}?${query}`, {
    signal,
    headers: {
      accept: 'application/json',
      Authorization: `Bearer ${process.env.REACT_APP_READ_ACCESS_TOKEN}`,
    },
  });
  if (!response.ok) {
    const error = new Error(`TMDB returned ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
};

// Trailers first, then teasers, then anything else on YouTube.
export const pickTrailer = (videos = []) => {
  const onYouTube = videos.filter((video) => video.site === 'YouTube');
  return (
    onYouTube.find((video) => video.type === 'Trailer') ||
    onYouTube.find((video) => video.type === 'Teaser') ||
    onYouTube[0] ||
    null
  );
};

export default tmdb;
