import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import MovieCard from './MovieCard';
import { Message, Spinner } from './Status';
import { searchWithAI } from '../utils/searchSlice';

const GPTSearchResults = () => {
  const dispatch = useDispatch();
  const { status, query, movies } = useSelector((state) => state.search);

  if (status === 'idle') return null;
  if (status === 'loading') {
    return (
      <>
        <Spinner label="Finding movies" />
        <p className="-mt-24 px-4 text-center text-dim">
          Finding movies for “{query}”
        </p>
      </>
    );
  }
  if (status === 'error') {
    return (
      <Message
        alert
        title="AI search is not working right now"
        action={
          <button
            type="button"
            className="btn-primary"
            onClick={() => dispatch(searchWithAI(query))}
          >
            Try again
          </button>
        }
      >
        No suggestions came back for “{query}”.
      </Message>
    );
  }
  if (movies.length === 0) {
    return (
      <Message title="No matching movies">
        Try describing it another way, such as a mood, genre or actor.
      </Message>
    );
  }

  return (
    <section className="gutter pb-20 pt-14">
      <h2 className="row-title mb-6">
        AI suggestions for “{query}”
      </h2>
      <div className="ai-results">
        {movies.map((movie) => (
          <MovieCard key={movie.id} item={movie} kind="movie" />
        ))}
      </div>
    </section>
  );
};

export default GPTSearchResults;
