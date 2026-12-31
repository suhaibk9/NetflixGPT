import React from 'react';
import { signOut } from 'firebase/auth';
import { useSelector } from 'react-redux';
import { Avatar } from './AccountMenu';
import { auth } from '../utils/firebase';

const Account = () => {
  const profile = useSelector((state) => state.user.profile);

  return (
    <main className="gutter min-h-[80svh] pb-20 pt-40">
      <h1 className="marquee">Account</h1>
      <div className="mt-10 flex items-center gap-5">
        <Avatar profile={profile} className="h-20 w-20 flex-shrink-0 text-2xl" />
        <dl className="min-w-0">
          <dt className="sr-only">Name</dt>
          <dd className="text-xl font-bold">{profile.displayName || 'No name'}</dd>
          <dt className="sr-only">Email</dt>
          <dd className="break-words text-dim">{profile.email}</dd>
        </dl>
      </div>
      <button
        type="button"
        className="btn-dark mt-10"
        onClick={() => signOut(auth)}
      >
        Sign out
      </button>
    </main>
  );
};

export default Account;
