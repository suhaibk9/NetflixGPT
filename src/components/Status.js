import React from 'react';

export const Spinner = ({ label }) => (
  <div role="status" className="flex min-h-[50vh] items-center justify-center">
    <span className="h-12 w-12 animate-spin rounded-full border-4 border-neutral-700 border-t-red-600" />
    <span className="sr-only">{label}</span>
  </div>
);

export const Message = ({ title, children, action, alert }) => (
  <div
    role={alert ? 'alert' : undefined}
    className="mx-auto max-w-lg px-4 py-20 text-center"
  >
    <h2 className="text-2xl font-bold">{title}</h2>
    {children && <p className="mt-3 text-neutral-300">{children}</p>}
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
