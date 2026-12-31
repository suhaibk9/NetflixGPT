import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Curtain from './Curtain';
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
    if (!query.trim() || loading) return;
    dispatch(searchWithAI(query.trim()));
    // On a touch screen, put the keyboard away so the results show.
    if (window.matchMedia?.('(pointer: coarse)').matches) {
      document.activeElement?.blur();
    }
  };

  return (
    <main className="flex min-h-screen flex-col">
      <div className="relative flex-grow">
        <Curtain />
        <div className="gutter relative pb-12 pt-40 md:pb-20 md:pt-48">
          <div lang={code} dir={dir}>
            <h1 className="max-w-[16ch] text-5xl leading-[1.02] md:text-8xl md:leading-[0.95]">
              {text.heading}
            </h1>
            <form
              onSubmit={handleSubmit}
              className="mt-10 flex max-w-4xl flex-col gap-3 sm:flex-row"
            >
              <input
                type="text"
                value={query}
                maxLength={200}
                enterKeyHint="search"
                onChange={(event) => setQuery(event.target.value)}
                placeholder={text.gptSearchPlaceholder}
                aria-label={text.gptSearchPlaceholder}
                className="input-field flex-1 !min-h-[60px] text-lg"
              />
              <button type="submit" className="btn-primary" disabled={loading}>
                {text.search}
              </button>
            </form>
          </div>
          <label className="mt-6 inline-flex items-center gap-3 font-bold">
            Language
            <select
              value={selected}
              onChange={(event) => dispatch(changeLanguage(event.target.value))}
              className="min-h-[48px] rounded-[3px] bg-house px-3 font-normal text-screen"
            >
              {LANGUAGES.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <GPTSearchResults />
    </main>
  );
};

export default GPTSearch;
