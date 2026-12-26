# NetflixGPT

A React app for browsing movies and TV shows, watching trailers, and getting movie suggestions from an AI model. It is a demo project and is not affiliated with Netflix.

## Features

- Movie and TV rows from TMDB, with details and trailers for each title
- AI search: describe what you want to watch and get up to five matching movies
- Email sign-up and sign-in with Firebase
- AI search page in seven languages

## Tech

React 18, React Router, Redux Toolkit, Tailwind CSS, Firebase Authentication, the TMDB API, and OpenRouter through a Vercel serverless function.

## Running locally

```bash
npm install
cp .env.sample .env   # then fill in the keys
npm start             # the app, without AI search
npx vercel dev        # the app and the AI function
npm test
```

`api/recommend.js` calls OpenRouter so that `OPENROUTER_API_KEY` stays on the server. Never give that key a `REACT_APP_` name, because those values are built into the public JavaScript.

## Screenshots

These show an earlier version of the design.

### Sign In Page
<img width="1434" alt="Sign In Page" src="https://github.com/suhaibk9/NetflixGPT/assets/19365397/961eeabd-364d-4592-ab78-0d36b12e973b">

### Movies (Home) Page
<img width="1440" alt="Movies (Home) Page" src="https://github.com/suhaibk9/NetflixGPT/assets/19365397/f2b5fe06-df24-4f8a-9586-c88477838e54">

<img width="1440" alt="Movies (Home) Page" src="https://github.com/suhaibk9/NetflixGPT/assets/19365397/c9cac757-e539-4fce-bdd1-08c1158f577e">

### TV Shows Page
<img width="1437" alt="TV Shows Page" src="https://github.com/suhaibk9/NetflixGPT/assets/19365397/c8769ea7-a480-4b5b-a241-927d568baa3e">

<img width="1440" alt="TV Shows Page" src="https://github.com/suhaibk9/NetflixGPT/assets/19365397/0c90d9b6-671c-4532-b046-0d9a0aaa1a0c">

### GPT Search Page
<img width="1440" alt="GPT Search Page" src="https://github.com/suhaibk9/NetflixGPT/assets/19365397/d5fc6089-2cc7-4136-ae64-214d2e6b8258">

<img width="1434" alt="GPT Search Page" src="https://github.com/suhaibk9/NetflixGPT/assets/19365397/a377dc2d-7163-47ef-843a-0207e0fccde2">

### GPT Search Page with Language Chosen as German
<img width="1440" alt="GPT Search Page with Language Chosen as German" src="https://github.com/suhaibk9/NetflixGPT/assets/19365397/d3c60023-e55d-4fec-821e-8dfd08f6f9d3">

## Routing

- `/` - Login and signup
- `/browse` - Home page and movies section
- `/tvshows` - TV shows section
- `/account` - Account section
- `/gptsearch` - GPT search section
- `/movie/:tmdbidofmovie` - Movie details page
- `/tv/:tmdbidoftv` - TV show details page

## Links

- **Live URL**: [NetflixGPT](https://netflixgpt-react-front.vercel.app/)
- **LinkedIn**: [Suhaib Khan](https://www.linkedin.com/in/suhaibk9/)
- **Email**: [suhaib0900@gmail.com](mailto:suhaib0900@gmail.com)

Enjoy your NetflixGPT experience!
