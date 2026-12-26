import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import tmdb from './tmdb';

export const ROWS = {
  movie: [
    { id: 'now_playing', title: 'Now Playing' },
    { id: 'popular', title: 'Popular Movies' },
    { id: 'top_rated', title: 'Top Rated Movies' },
    { id: 'upcoming', title: 'Upcoming Movies' },
  ],
  tv: [
    { id: 'airing_today', title: 'Airing Today' },
    { id: 'on_the_air', title: 'On The Air' },
    { id: 'top_rated', title: 'Top Rated Shows' },
    { id: 'popular', title: 'Popular Shows' },
  ],
};

// Loads every row for 'movie' or 'tv'. One failed row is left out; the page
// only fails if they all do.
export const loadCatalog = createAsyncThunk(
  'catalog/load',
  async (kind) => {
    const results = await Promise.allSettled(
      ROWS[kind].map(({ id }) => tmdb(`/${kind}/${id}`, { region: 'GB' }))
    );
    const rows = ROWS[kind]
      .map((row, index) => ({
        ...row,
        items: (results[index].value?.results || []).filter(
          (item) => item.poster_path
        ),
      }))
      .filter((row) => row.items.length > 0);
    if (rows.length === 0) throw new Error('No rows could be loaded');
    return rows;
  },
  {
    condition: (kind, { getState }) =>
      !['loading', 'ready'].includes(getState().catalog[kind].status),
  }
);

const empty = { status: 'idle', rows: [] };

const catalogSlice = createSlice({
  name: 'catalog',
  initialState: { movie: empty, tv: empty },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadCatalog.pending, (state, { meta }) => {
        state[meta.arg] = { status: 'loading', rows: [] };
      })
      .addCase(loadCatalog.fulfilled, (state, { meta, payload }) => {
        state[meta.arg] = { status: 'ready', rows: payload };
      })
      .addCase(loadCatalog.rejected, (state, { meta }) => {
        state[meta.arg] = { status: 'error', rows: [] };
      });
  },
});

export default catalogSlice.reducer;
