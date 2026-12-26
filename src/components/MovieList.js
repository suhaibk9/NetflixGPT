import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import MovieCard from './MovieCard';

const ARROWS = {
  left: {
    Icon: FaChevronLeft,
    className: 'left-0 bg-gradient-to-r',
  },
  right: {
    Icon: FaChevronRight,
    className: 'right-0 bg-gradient-to-l',
  },
};

const MovieList = ({ title, items, kind }) => {
  const scrollerRef = useRef(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  const update = useCallback(() => {
    const { scrollLeft, scrollWidth, clientWidth } = scrollerRef.current;
    const left = scrollLeft > 10;
    const right = scrollLeft < scrollWidth - clientWidth - 10;
    setCanScroll((current) =>
      current.left === left && current.right === right
        ? current
        : { left, right }
    );
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update, items]);

  const scroll = (direction) => {
    const { clientWidth } = scrollerRef.current;
    scrollerRef.current.scrollBy({
      left: (direction === 'left' ? -0.8 : 0.8) * clientWidth,
      behavior: 'smooth',
    });
  };

  return (
    <section className="py-4" aria-label={title}>
      <h2 className="mb-3 px-4 text-xl font-bold md:px-10 md:text-2xl">
        {title}
      </h2>
      <div className="relative">
        <div
          ref={scrollerRef}
          onScroll={update}
          className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-1 md:px-10"
        >
          {items.map((item) => (
            <MovieCard key={item.id} item={item} kind={kind} />
          ))}
        </div>
        {Object.entries(ARROWS).map(
          ([direction, { Icon, className }]) =>
            canScroll[direction] && (
              <button
                key={direction}
                type="button"
                onClick={() => scroll(direction)}
                aria-label={`Scroll ${title} ${direction}`}
                className={`absolute inset-y-0 z-10 hidden w-12 items-center justify-center from-black to-transparent md:flex ${className}`}
              >
                <Icon aria-hidden="true" className="h-6 w-6" />
              </button>
            )
        )}
      </div>
    </section>
  );
};

export default MovieList;
