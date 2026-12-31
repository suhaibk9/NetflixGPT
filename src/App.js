import React from 'react';
import { useSelector } from 'react-redux';
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  ScrollRestoration,
  useLocation,
} from 'react-router-dom';
import Account from './components/Account';
import Browse from './components/Browse';
import ErrorPage from './components/ErrorPage';
import Footer from './components/Footer';
import GPTSearch from './components/GPTSearch';
import Header from './components/Header';
import Login from './components/Login';
import MediaDetails from './components/MediaDetails';
import { Spinner } from './components/Status';
import { MotionProvider } from './motion';
import useAuthListener from './hooks/useAuthListener';

// The demo notice only shows here.
const FOOTER_PATHS = ['/', '/account'];

const Layout = () => {
  useAuthListener();
  const { pathname } = useLocation();
  const ready = useSelector((state) => state.user.ready);

  return (
    <MotionProvider>
      <Header />
      {ready ? <Outlet /> : <Spinner label="Loading" />}
      {FOOTER_PATHS.includes(pathname.replace(/(.)\/$/, '$1')) && <Footer />}
      <ScrollRestoration />
    </MotionProvider>
  );
};

const RequireUser = () => {
  const profile = useSelector((state) => state.user.profile);
  const { pathname } = useLocation();
  return profile ? (
    <Outlet />
  ) : (
    <Navigate to="/" replace state={{ from: pathname }} />
  );
};

const Home = () => {
  const profile = useSelector((state) => state.user.profile);
  const { state } = useLocation();
  return profile ? <Navigate to={state?.from || '/browse'} replace /> : <Login />;
};

export const routes = [
  {
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { path: '/', element: <Home /> },
      {
        element: <RequireUser />,
        children: [
          { path: '/browse', element: <Browse kind="movie" /> },
          { path: '/tvshows', element: <Browse kind="tv" /> },
          { path: '/gptsearch', element: <GPTSearch /> },
          { path: '/movie/:id', element: <MediaDetails kind="movie" /> },
          { path: '/tv/:id', element: <MediaDetails kind="tv" /> },
          { path: '/account', element: <Account /> },
        ],
      },
    ],
  },
  { path: '*', element: <ErrorPage /> },
];

const appRouter = createBrowserRouter(routes);

const App = () => <RouterProvider router={appRouter} />;

export default App;
