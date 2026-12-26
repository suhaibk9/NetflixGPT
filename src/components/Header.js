import React from 'react';
import { useSelector } from 'react-redux';
import { Link, NavLink } from 'react-router-dom';
import AccountMenu from './AccountMenu';

const LINKS = [
  { to: '/browse', label: 'Movies' },
  { to: '/tvshows', label: 'TV Shows' },
  { to: '/gptsearch', label: 'Ask AI' },
];

export const Wordmark = () => (
  <span className="text-2xl font-black tracking-tight text-red-500">
    NetflixGPT
  </span>
);

const Header = () => {
  const profile = useSelector((state) => state.user.profile);

  return (
    <header className="absolute inset-x-0 top-0 z-40 bg-gradient-to-b from-black via-black/80 to-transparent pb-6">
      <div className="flex flex-wrap items-center gap-x-6 px-4 py-3 md:px-10">
        <Link
          to={profile ? '/browse' : '/'}
          className="mr-auto flex min-h-[44px] items-center md:mr-0"
        >
          <Wordmark />
        </Link>
        {profile && (
          <>
            <nav
              aria-label="Main"
              className="order-last flex w-full gap-5 md:order-none md:mr-auto md:w-auto"
            >
              {LINKS.map(({ to, label }) => (
                <NavLink key={to} to={to} className="nav-link">
                  {label}
                </NavLink>
              ))}
            </nav>
            <AccountMenu profile={profile} />
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
