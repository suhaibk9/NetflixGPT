import { configureStore } from '@reduxjs/toolkit';
import catalogReducer from './catalogSlice';
import configReducer from './configSlice';
import genresReducer from './genresSlice';
import searchReducer from './searchSlice';
import userReducer from './userSlice';

export const createStore = () =>
  configureStore({
    reducer: {
      user: userReducer,
      catalog: catalogReducer,
      genres: genresReducer,
      search: searchReducer,
      config: configReducer,
    },
  });

export default createStore();
