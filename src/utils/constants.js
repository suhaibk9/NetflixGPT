export const PROFILE_AVATAR =
  'https://plus.unsplash.com/premium_photo-1664533227571-cb18551cac82?q=80&w=200&auto=format&fit=crop';

export const LANGUAGES = [
  { id: 'en', name: 'English', code: 'en' },
  { id: 'esp', name: 'Español', code: 'es' },
  { id: 'fr', name: 'Français', code: 'fr' },
  { id: 'de', name: 'Deutsch', code: 'de' },
  { id: 'hi', name: 'हिन्दी', code: 'hi' },
  { id: 'ch', name: '中文', code: 'zh' },
  { id: 'ur', name: 'اردو', code: 'ur', dir: 'rtl' },
];

export const imageUrl = (path, size) =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
