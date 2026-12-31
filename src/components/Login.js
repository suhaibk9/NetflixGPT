import React, { useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { useDispatch } from 'react-redux';
import Curtain from './Curtain';
import { ScrollWords } from '../motion';
import { auth } from '../utils/firebase';
import { PROFILE_AVATAR } from '../utils/constants';
import { setUser, toProfile } from '../utils/userSlice';
import { getAuthMessage, validate } from '../utils/validate';

const EMPTY = { name: '', email: '', password: '' };

const Field = ({ id, label, error, ...props }) => (
  <div className="mb-4">
    <label htmlFor={id} className="mb-2 block font-bold">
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
      <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-alarm">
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
          values.password,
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
    <main>
      <div className="login">
        <div className="login-stage">
          <Curtain />
          <div className="relative">
            <h1 className="marquee">Not sure what to watch?</h1>
            <p className="mt-6 max-w-[38ch] text-xl leading-snug">
              Describe what you are in the mood for and let AI suggest five
              movies.
            </p>
          </div>
        </div>
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          noValidate
          className="login-form"
        >
          <h2 className="row-title mb-8">
            {isSignIn ? 'Sign in to NetflixGPT' : 'Create a NetflixGPT account'}
          </h2>
          {!auth && (
            <p role="alert" className="mb-5 font-semibold text-alarm">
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
              <p role="alert" className="mb-4 font-semibold text-alarm">
                {formError}
              </p>
            )}
            <button type="submit" className="btn-primary mt-2 w-full">
              {submitting ? 'Please wait…' : action}
            </button>
          </fieldset>
          <p className="mt-5 text-dim">
            {isSignIn ? 'No account yet?' : 'Already have an account?'}{' '}
            <button
              type="button"
              className="text-link text-screen"
              onClick={handleToggle}
            >
              {isSignIn ? 'Sign up' : 'Sign in'}
            </button>
          </p>
          <p className="mt-2 text-dim">
            This is a demo, not Netflix. Do not use your Netflix password.
          </p>
        </form>
      </div>
      <div className="statement">
        <ScrollWords>
          Browse movies and TV shows, watch trailers and pick something for
          tonight.
        </ScrollWords>
      </div>
    </main>
  );
};

export default Login;
