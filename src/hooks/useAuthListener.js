import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { useDispatch } from 'react-redux';
import { auth } from '../utils/firebase';
import { clearSearch } from '../utils/searchSlice';
import { setUser, toProfile } from '../utils/userSlice';

const useAuthListener = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    if (!auth) {
      dispatch(setUser(null));
      return undefined;
    }
    return onAuthStateChanged(auth, (user) => {
      dispatch(setUser(toProfile(user)));
      if (!user) dispatch(clearSearch());
    });
  }, [dispatch]);
};

export default useAuthListener;
