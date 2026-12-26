// Returns an error message for each invalid field, or an empty object.
export const validate = ({ email, password, name }, isSignIn) => {
  const errors = {};
  if (!isSignIn && !name.trim()) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = 'Enter an email address like name@example.com.';
  }
  if (isSignIn && !password) errors.password = 'Enter your password.';
  if (!isSignIn && !/^(?=.*\d)(?=.*[a-zA-Z]).{6,}$/.test(password)) {
    errors.password = 'Use at least 6 characters, with a letter and a number.';
  }
  return errors;
};

const AUTH_MESSAGES = {
  'auth/email-already-in-use':
    'An account with this email already exists. Try signing in.',
  'auth/invalid-credential': 'The email or password is not right.',
  'auth/user-not-found': 'The email or password is not right.',
  'auth/wrong-password': 'The email or password is not right.',
  'auth/weak-password': 'Choose a stronger password.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
  'auth/network-request-failed':
    'Could not reach the sign-in service. Check your connection.',
};

export const getAuthMessage = (error) =>
  AUTH_MESSAGES[error.code] || 'Something went wrong. Please try again.';
