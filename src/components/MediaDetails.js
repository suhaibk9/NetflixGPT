import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { LoadError, Message, Spinner } from './Status';
import { Backdrop } from '../motion';
import useMediaDetails from '../hooks/useMediaDetails';
import { imageUrl } from '../utils/constants';

const formatRuntime = (minutes) => {
  if (!minutes) return null;
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
};

const formatMillions = (amount) =>
  amount > 0 ? `$${Math.max(1, Math.round(amount / 1e6)).toLocaleString()}M` : null;

const MediaDetails = ({ kind }) => {
  const { id } = useParams();
  const { status, media, trailer, retry } = useMediaDetails(kind, id);
  const isMovie = kind === 'movie';
  const listLink = isMovie ? '/browse' : '/tvshows';
  const listLabel = isMovie ? 'All movies' : 'All TV shows';

  if (status !== 'ready') {
    return (
      <main className="pt-32">
        {status === 'loading' && <Spinner label="Loading details" />}
        {status === 'error' && <LoadError what="this title" onRetry={retry} />}
        {status === 'missing' && (
          <Message
            title="Title not found"
            action={
              <Link to={listLink} className="btn-primary">
                {listLabel}
              </Link>
            }
          />
        )}
      </main>
    );
  }

  const title = media.title || media.name;
  const poster = imageUrl(media.poster_path, 'w500');
  const backdrop = imageUrl(media.backdrop_path, 'w1280');
  const year = (media.release_date || media.first_air_date || '').slice(0, 4);
  const meta = [
    media.vote_count > 0 &&
      `★ ${media.vote_average.toFixed(1)} (${media.vote_count.toLocaleString()} votes)`,
    year,
    formatRuntime(media.runtime || media.episode_run_time?.[0]),
    media.genres?.map((genre) => genre.name).join(', '),
  ].filter(Boolean);
  const facts = [
    ['Status', media.status],
    ['Original language', media.original_language?.toUpperCase()],
    ['Budget', formatMillions(media.budget)],
    ['Revenue', formatMillions(media.revenue)],
    ['Seasons', media.number_of_seasons],
    ['Episodes', media.number_of_episodes],
    [
      'Production',
      media.production_companies
        ?.slice(0, 4)
        .map((company) => company.name)
        .join(', '),
    ],
  ].filter(([, value]) => value);

  return (
    <main className="relative pb-16">
      {backdrop && (
        <div className="absolute inset-x-0 top-0 h-[80svh] overflow-hidden">
          <Backdrop>
            <img src={backdrop} alt="" className="h-full w-full object-cover" />
          </Backdrop>
          <div className="absolute inset-0 bg-gradient-to-t from-house via-house/75 to-house/45" />
        </div>
      )}
      <div className="relative gutter pt-36 md:pt-32">
        <Link
          to={listLink}
          className="text-link"
        >
          ← {listLabel}
        </Link>
        <div className="mt-4 flex flex-col gap-8 md:flex-row md:gap-16">
          {poster && (
            <img
              src={poster}
              alt={`Poster for ${title}`}
              className="w-44 flex-shrink-0 self-start rounded-[3px] bg-seat md:w-72 xl:w-96"
            />
          )}
          <div className="min-w-0">
            <h1 className="marquee">
              {title}
            </h1>
            <p className="mt-4 font-semibold">
              {meta.join(' · ')}
            </p>
            {media.tagline && (
              <p className="mt-5 text-xl font-semibold">
                {media.tagline}
              </p>
            )}
            <p className="mt-5 max-w-prose text-lg leading-relaxed">
              {media.overview || 'There is no description for this title yet.'}
            </p>
            <dl className="mt-8 grid max-w-xl grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t border-screen/25 pt-5">
              {facts.map(([label, value]) => (
                <React.Fragment key={label}>
                  <dt className="text-dim">{label}</dt>
                  <dd>{value}</dd>
                </React.Fragment>
              ))}
            </dl>
          </div>
        </div>
        {trailer && (
          <section className="mt-14">
            <h2 className="row-title rise mb-6">Trailer</h2>
            <iframe
              className="aspect-video w-full max-w-6xl rounded-[3px] bg-seat"
              src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
              title={`${title} trailer`}
              loading="lazy"
              allow="encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
            />
          </section>
        )}
      </div>
    </main>
  );
};

export default MediaDetails;
