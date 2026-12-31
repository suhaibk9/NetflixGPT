import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { imageUrl } from '../utils/constants';

const MovieCard = ({ item, kind, wide = false }) => {
  const genres = useSelector((state) => state.genres);
  const title = item.title || item.name;
  const still = wide && item.backdrop_path;
  const names = (item.genre_ids || [])
    .map((id) => genres?.[id])
    .filter(Boolean)
    .slice(0, 2);

  return (
    <Link
      to={`/${kind}/${item.id}`}
      className={still ? 'film film-wide' : 'film'}
    >
      <div className="film-frame">
        <img
          alt={title}
          src={
            still
              ? imageUrl(item.backdrop_path, 'w780')
              : imageUrl(item.poster_path, 'w342')
          }
          loading="lazy"
        />
        {/* Extra for mouse and keyboard. The details page has it for everyone. */}
        <p className="film-about">
          <span className={still ? 'line-clamp-5' : 'line-clamp-6'}>
            {item.overview}
          </span>
        </p>
      </div>
      <p aria-hidden="true" className="mt-3 line-clamp-2 font-bold leading-snug">
        {title}
      </p>
      <p className="mt-0.5 text-sm text-dim">{names.join(', ')}</p>
    </Link>
  );
};

export default MovieCard;
