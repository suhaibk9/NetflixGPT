import { createSlice } from '@reduxjs/toolkit';

const userSlice = createSlice({
  name: 'user',
  // `ready` turns true once Firebase has said whether someone is signed in.
  initialState: { ready: false, profile: null },
  reducers: {
    setUser: (state, { payload }) => {
      state.ready = true;
      state.profile = payload;
    },
  },
});

export const toProfile = (user) =>
  user && {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  };

export const { setUser } = userSlice.actions;
export default userSlice.reducer;
