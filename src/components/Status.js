import React from 'react';

export const Spinner = ({ label }) => (
  <div role="status" className="flex min-h-[50svh] items-center justify-center">
    <span className="h-12 w-12 animate-spin rounded-full border-4 border-seat border-t-screen" />
    <span className="sr-only">{label}</span>
  </div>
);

export const Message = ({ title, children, action, alert }) => (
  <div
    role={alert ? 'alert' : undefined}
    className="gutter py-20"
  >
    <h2 className="row-title">{title}</h2>
    {children && <p className="mt-4 max-w-prose text-lg text-dim">{children}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export const LoadError = ({ what, onRetry }) => (
  <Message
    alert
    title={`Could not load ${what}`}
    action={
      <button type="button" className="btn-primary" onClick={onRetry}>
        Try again
      </button>
    }
  >
    The movie database did not respond properly.
  </Message>
);
