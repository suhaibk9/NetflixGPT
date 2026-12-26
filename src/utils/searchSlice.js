import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import recommend from './recommend';

export const searchWithAI = createAsyncThunk(
  'search/withAI',
  (query, { signal }) => recommend(query, signal)
);

const initialState = { status: 'idle', query: '', movies: [], requestId: null };

const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    clearSearch: () => initialState,
  },
  extraReducers: (builder) => {
    // Only the latest search may change the page.
    const isLatest = (state, { meta }) => state.requestId === meta.requestId;
    builder
      .addCase(searchWithAI.pending, (state, { meta }) => ({
        ...initialState,
        status: 'loading',
        query: meta.arg,
        requestId: meta.requestId,
      }))
      .addCase(searchWithAI.fulfilled, (state, action) => {
        if (!isLatest(state, action)) return;
        state.status = 'ready';
        state.movies = action.payload;
      })
      .addCase(searchWithAI.rejected, (state, action) => {
        if (isLatest(state, action)) state.status = 'error';
      });
  },
});

export const { clearSearch } = searchSlice.actions;
export default searchSlice.reducer;
