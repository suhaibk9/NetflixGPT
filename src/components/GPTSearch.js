import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import GPTSearchResults from './GPTSearchResults';
import { changeLanguage } from '../utils/configSlice';
import { LANGUAGES } from '../utils/constants';
import { loadGenres } from '../utils/genresSlice';
import { lang } from '../utils/languageConstants';
import { searchWithAI } from '../utils/searchSlice';

const GPTSearch = () => {
  const dispatch = useDispatch();
  const selected = useSelector((state) => state.config.lang);
  const loading = useSelector((state) => state.search.status === 'loading');
  const [query, setQuery] = useState('');
  const text = lang[selected];
  const { code, dir = 'ltr' } = LANGUAGES.find(({ id }) => id === selected);

  useEffect(() => {
    dispatch(loadGenres());
  }, [dispatch]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (query.trim() && !loading) dispatch(searchWithAI(query.trim()));
  };

  return (
    <main className="min-h-screen pb-10 pt-36">
      <div className="mx-auto max-w-3xl px-4 text-center">
        <div lang={code} dir={dir}>
          <h1 className="text-balance text-3xl font-black leading-tight sm:text-5xl">
            {text.heading}
          </h1>
          <form
            onSubmit={handleSubmit}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="text"
              value={query}
              maxLength={200}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={text.gptSearchPlaceholder}
              aria-label={text.gptSearchPlaceholder}
              className="input-field flex-1"
            />
            <button type="submit" className="btn-primary" disabled={loading}>
              {text.search}
            </button>
          </form>
        </div>
        <label className="mt-5 inline-flex items-center gap-3 text-neutral-300">
          Language
          <select
            value={selected}
            onChange={(event) => dispatch(changeLanguage(event.target.value))}
            className="min-h-[44px] rounded border border-neutral-500 bg-neutral-900 px-3 text-white"
          >
            {LANGUAGES.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <GPTSearchResults />
    </main>
  );
};

export default GPTSearch;
