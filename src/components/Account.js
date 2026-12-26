import React from 'react';
import { signOut } from 'firebase/auth';
import { useSelector } from 'react-redux';
import { Avatar } from './AccountMenu';
import { auth } from '../utils/firebase';

const Account = () => {
  const profile = useSelector((state) => state.user.profile);

  return (
    <main className="mx-auto min-h-[80vh] max-w-lg px-4 pt-36">
      <h1 className="text-3xl font-black">Account</h1>
      <div className="mt-6 flex items-center gap-5 rounded-lg border border-neutral-800 bg-neutral-900 p-6">
        <Avatar profile={profile} className="h-16 w-16 flex-shrink-0 text-2xl" />
        <dl className="min-w-0">
          <dt className="sr-only">Name</dt>
          <dd className="text-lg font-bold">{profile.displayName || 'No name'}</dd>
          <dt className="sr-only">Email</dt>
          <dd className="break-words text-neutral-300">{profile.email}</dd>
        </dl>
      </div>
      <button
        type="button"
        className="btn-dark mt-6"
        onClick={() => signOut(auth)}
      >
        Sign out
      </button>
    </main>
  );
};

export default Account;
