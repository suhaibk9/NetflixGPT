import React from 'react';
import { FaPlay } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import useMediaDetails from '../hooks/useMediaDetails';
import { Backdrop } from '../motion';
import { imageUrl } from '../utils/constants';

// Skips the background video for people who asked for less motion, and on
// phones, where it would use a lot of data for a cropped picture.
const canPlayVideo = () =>
  Boolean(
    window.matchMedia?.(
      '(min-width: 768px) and (prefers-reduced-motion: no-preference)'
    ).matches
  );

const Hero = ({ item, kind }) => {
  const { trailer } = useMediaDetails(kind, item.id);
  const title = item.title || item.name;

  return (
    <section className="relative flex min-h-[88svh] items-end overflow-hidden">
      <Backdrop>
        <img
          src={imageUrl(item.backdrop_path, 'w1280')}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        {trailer && canPlayVideo() && (
          <iframe
            className="pointer-events-none absolute left-1/2 top-1/2 h-[max(100%,56.25vw)] w-[max(100%,157vh)] -translate-x-1/2 -translate-y-1/2 scale-125"
            src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&mute=1&controls=0&loop=1&rel=0&playsinline=1&disablekb=1&playlist=${trailer.key}`}
            title={`${title} background trailer`}
            tabIndex={-1}
            aria-hidden="true"
            allow="autoplay; encrypted-media"
          />
        )}
      </Backdrop>
      <div className="absolute inset-0 bg-gradient-to-t from-house via-house/60 to-house/30" />
      <div className="gutter relative grid w-full items-end gap-x-16 gap-y-6 pb-10 pt-40 lg:grid-cols-[minmax(0,1.6fr)_minmax(20rem,1fr)] lg:pb-14">
        <h1 className="marquee">{title}</h1>
        <div>
          <p className="line-clamp-4 max-w-prose text-lg leading-relaxed">
            {item.overview}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {trailer && (
              <a
                href={`https://www.youtube.com/watch?v=${trailer.key}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <FaPlay aria-hidden="true" className="text-sm" />
                Play trailer
              </a>
            )}
            <Link to={`/${kind}/${item.id}`} className="btn-dark">
              More info
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
