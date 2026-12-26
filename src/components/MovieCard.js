import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { imageUrl } from '../utils/constants';

const MovieCard = ({ item, kind }) => {
  const genres = useSelector((state) => state.genres);
  const title = item.title || item.name;
  const names = (item.genre_ids || [])
    .map((id) => genres?.[id])
    .filter(Boolean)
    .slice(0, 3);

  return (
    <Link
      to={`/${kind}/${item.id}`}
      className="group relative block aspect-[2/3] w-36 flex-shrink-0 overflow-hidden rounded bg-neutral-800 sm:w-44"
    >
      <img
        alt={title}
        src={imageUrl(item.poster_path, 'w342')}
        loading="lazy"
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 flex flex-col justify-end bg-black/80 p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
        <p aria-hidden="true" className="font-bold leading-snug">
          {title}
        </p>
        <p className="mt-1 line-clamp-4 text-xs text-neutral-300">
          {item.overview}
        </p>
        <p className="mt-2 text-xs text-neutral-300">{names.join(' • ')}</p>
      </div>
    </Link>
  );
};

export default MovieCard;
