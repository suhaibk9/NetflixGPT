import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import MovieCard from './MovieCard';

const ARROWS = [
  { direction: 'left', Icon: FaChevronLeft },
  { direction: 'right', Icon: FaChevronRight },
];

const MovieList = ({ title, items, kind, wide }) => {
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
      behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  };

  return (
    <section className="pt-14 md:pt-20" aria-label={title}>
      <div className="gutter rise mb-5 flex min-h-[48px] items-end justify-between gap-4">
        <h2 className="row-title">{title}</h2>
        {(canScroll.left || canScroll.right) && (
          <div className="flex gap-2">
            {ARROWS.map(({ direction, Icon }) => (
              <button
                key={direction}
                type="button"
                className="row-arrow"
                onClick={() => scroll(direction)}
                disabled={!canScroll[direction]}
                aria-label={`Scroll ${title} ${direction}`}
              >
                <Icon aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div
        ref={scrollerRef}
        onScroll={update}
        className="no-scrollbar gutter flex snap-x gap-3 overflow-x-auto overscroll-x-contain py-2 md:gap-5"
      >
        {items.map((item) => (
          <MovieCard key={item.id} item={item} kind={kind} wide={wide} />
        ))}
      </div>
    </section>
  );
};

export default MovieList;
