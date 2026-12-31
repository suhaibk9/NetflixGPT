import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Hero from './Hero';
import MovieList from './MovieList';
import { LoadError, Spinner } from './Status';
import { loadCatalog } from '../utils/catalogSlice';
import { loadGenres } from '../utils/genresSlice';

const LABELS = { movie: 'movies', tv: 'TV shows' };

const Browse = ({ kind }) => {
  const dispatch = useDispatch();
  const { status, rows } = useSelector((state) => state.catalog[kind]);
  const load = () => dispatch(loadCatalog(kind));

  useEffect(() => {
    dispatch(loadCatalog(kind));
    dispatch(loadGenres());
  }, [dispatch, kind]);

  if (status === 'error') {
    return (
      <main className="pt-32">
        <LoadError what={LABELS[kind]} onRetry={load} />
      </main>
    );
  }
  if (status !== 'ready') {
    return (
      <main className="pt-32">
        <Spinner label={`Loading ${LABELS[kind]}`} />
      </main>
    );
  }

  const featured =
    rows[0].items.find((item) => item.backdrop_path && item.overview) ||
    rows[0].items[0];

  return (
    <main className="pb-20">
      <Hero key={`${kind}-${featured.id}`} item={featured} kind={kind} />
      {rows.map((row, index) => (
        <MovieList
          key={row.id}
          title={row.title}
          items={row.items}
          kind={kind}
          wide={index === 0}
        />
      ))}
    </main>
  );
};

export default Browse;
