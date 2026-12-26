import { useCallback, useEffect, useState } from 'react';
import tmdb, { pickTrailer } from '../utils/tmdb';

const LOADING = { status: 'loading', media: null, trailer: null };

// Details and videos for one movie or show, in a single request.
const useMediaDetails = (kind, id) => {
  const [state, setState] = useState(LOADING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState(LOADING);
    tmdb(`/${kind}/${id}`, { append_to_response: 'videos' }, controller.signal)
      .then((media) => {
        if (controller.signal.aborted) return;
        setState({
          status: 'ready',
          media,
          trailer: pickTrailer(media.videos?.results),
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState({
          ...LOADING,
          status: error.status === 404 ? 'missing' : 'error',
        });
      });
    return () => controller.abort();
  }, [kind, id, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  return { ...state, retry };
};

export default useMediaDetails;
