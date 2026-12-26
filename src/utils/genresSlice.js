import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import tmdb from './tmdb';

const SHORT_NAMES = { 'Science Fiction': 'Sci-Fi' };

// Movies and TV shows use different genre lists, so both are merged by id.
// If this fails, cards simply show no genres.
export const loadGenres = createAsyncThunk(
  'genres/load',
  async () => {
    const lists = await Promise.all([
      tmdb('/genre/movie/list'),
      tmdb('/genre/tv/list'),
    ]);
    return Object.fromEntries(
      lists
        .flatMap(({ genres }) => genres)
        .map(({ id, name }) => [id, SHORT_NAMES[name] || name])
    );
  },
  { condition: (_, { getState }) => !getState().genres }
);

const genresSlice = createSlice({
  name: 'genres',
  initialState: null,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(loadGenres.fulfilled, (state, { payload }) => payload);
  },
});

export default genresSlice.reducer;
