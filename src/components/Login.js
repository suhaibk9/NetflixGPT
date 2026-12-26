import React, { useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { useDispatch } from 'react-redux';
import { auth } from '../utils/firebase';
import { PROFILE_AVATAR } from '../utils/constants';
import { setUser, toProfile } from '../utils/userSlice';
import { getAuthMessage, validate } from '../utils/validate';

const EMPTY = { name: '', email: '', password: '' };

const Field = ({ id, label, error, ...props }) => (
  <div className="mb-4">
    <label htmlFor={id} className="mb-1.5 block font-semibold">
      {label}
    </label>
    <input
      id={id}
      name={id}
      className="input-field"
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : undefined}
      {...props}
    />
    {error && (
      <p id={`${id}-error`} className="mt-1.5 text-sm text-red-300">
        {error}
      </p>
    )}
  </div>
);

const Login = () => {
  const dispatch = useDispatch();
  const formRef = useRef(null);
  const [isSignIn, setIsSignIn] = useState(true);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = ({ target }) => {
    setValues((current) => ({ ...current, [target.name]: target.value }));
    setErrors((current) => ({ ...current, [target.name]: undefined }));
  };

  const handleToggle = () => {
    setIsSignIn((current) => !current);
    setErrors({});
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    const found = validate(values, isSignIn);
    setErrors(found);
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      formRef.current.elements[firstInvalid].focus();
      return;
    }

    const email = values.email.trim();
    setSubmitting(true);
    // Once Firebase accepts the sign-in, the route guard opens the next page.
    try {
      if (isSignIn) {
        await signInWithEmailAndPassword(auth, email, values.password);
      } else {
        const { user } = await createUserWithEmailAndPassword(
          auth,
          email,
          values.password
        );
        const extra = {
          displayName: values.name.trim(),
          photoURL: PROFILE_AVATAR,
        };
        // The account exists by now, so a failure here must not block entry.
        await updateProfile(user, extra).catch(() => {});
        dispatch(setUser({ ...toProfile(user), ...extra }));
      }
    } catch (error) {
      setFormError(getAuthMessage(error));
      setSubmitting(false);
    }
  };

  const action = isSignIn ? 'Sign in' : 'Sign up';
  const field = (id) => ({
    id,
    value: values[id],
    error: errors[id],
    onChange: handleChange,
  });

  return (
    <main className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 pb-12 pt-24 md:grid-cols-2 md:gap-16 md:px-10">
      <div>
        <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-6xl">
          Not sure what to watch?
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-neutral-300">
          Browse movies and TV shows, watch trailers, or describe what you are
          in the mood for and let AI suggest five movies.
        </p>
      </div>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="rounded-lg border border-neutral-800 bg-neutral-900 p-6 sm:p-8"
      >
        <h2 className="mb-6 text-2xl font-bold">
          {isSignIn ? 'Sign in to NetflixGPT' : 'Create a NetflixGPT account'}
        </h2>
        {!auth && (
          <p role="alert" className="mb-5 text-red-300">
            Sign-in is not set up. Add the Firebase keys from .env.sample.
          </p>
        )}
        <fieldset disabled={submitting || !auth}>
          {!isSignIn && (
            <Field {...field('name')} label="Name" autoComplete="name" />
          )}
          <Field
            {...field('email')}
            label="Email"
            type="email"
            autoComplete="email"
          />
          <Field
            {...field('password')}
            label="Password"
            type="password"
            autoComplete={isSignIn ? 'current-password' : 'new-password'}
          />
          {formError && (
            <p role="alert" className="mb-4 text-red-300">
              {formError}
            </p>
          )}
          <button type="submit" className="btn-primary mt-2 w-full">
            {submitting ? 'Please wait…' : action}
          </button>
        </fieldset>
        <p className="mt-5 text-neutral-300">
          {isSignIn ? 'No account yet?' : 'Already have an account?'}{' '}
          <button
            type="button"
            className="min-h-[44px] font-semibold text-white underline underline-offset-4"
            onClick={handleToggle}
          >
            {isSignIn ? 'Sign up' : 'Sign in'}
          </button>
        </p>
        <p className="mt-2 text-sm text-neutral-400">
          This is a demo, not Netflix. Do not use your Netflix password.
        </p>
      </form>
    </main>
  );
};

export default Login;
