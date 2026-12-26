import React from 'react';
import { Link, useRouteError } from 'react-router-dom';
import { Wordmark } from './Header';
import { Message } from './Status';

const ErrorPage = () => {
  const error = useRouteError();
  const crashed = error && error.status !== 404;

  return (
    <main className="px-4 py-6 text-center">
      <Link to="/">
        <Wordmark />
      </Link>
      <Message
        title={crashed ? 'Something went wrong' : 'Page not found'}
        action={
          <Link to="/" className="btn-primary">
            Go to home
          </Link>
        }
      >
        {crashed
          ? 'The page hit an unexpected error. Reloading may fix it.'
          : 'There is nothing at this address.'}
      </Message>
    </main>
  );
};

export default ErrorPage;
