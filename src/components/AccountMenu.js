import React, { useEffect, useRef, useState } from 'react';
import { signOut } from 'firebase/auth';
import { FaCaretDown } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { auth } from '../utils/firebase';

export const Avatar = ({ profile, className }) =>
  profile.photoURL ? (
    <img
      src={profile.photoURL}
      alt=""
      className={`rounded object-cover ${className}`}
    />
  ) : (
    <span
      aria-hidden="true"
      className={`flex items-center justify-center rounded bg-red-700 font-bold text-white ${className}`}
    >
      {(profile.displayName || profile.email || '?')[0].toUpperCase()}
    </span>
  );

const AccountMenu = ({ profile }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handlePointer = (event) => {
      if (!menuRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKey = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        className="flex min-h-[44px] items-center gap-2"
        aria-label="Account menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <Avatar profile={profile} className="h-10 w-10" />
        <FaCaretDown
          aria-hidden="true"
          className={`transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-40 rounded border border-neutral-700 bg-neutral-900 py-1">
          <Link
            to="/account"
            className="menu-item"
            onClick={() => setOpen(false)}
          >
            Account
          </Link>
          <button
            type="button"
            className="menu-item"
            onClick={() => signOut(auth)}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
};

export default AccountMenu;
