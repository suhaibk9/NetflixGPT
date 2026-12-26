// Goes through api/tmdb.js, which holds the TMDB token.
const tmdb = async (path, params = {}, signal) => {
  const query = new URLSearchParams({ language: 'en-US', ...params });
  const response = await fetch(`/api/tmdb?path=${path}&${query}`, { signal });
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
