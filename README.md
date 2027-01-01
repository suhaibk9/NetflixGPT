# Velvet Row

Velvet Row is a movie and TV browser with an AI search. You describe what you feel like watching, a language model suggests up to five films, and the app finds each one on TMDB. The repo is still called NetflixGPT, which was the project's first name.

![Velvet Row browse page with Avengers: Doomsday as the featured film](docs/screenshots/browse-desktop.webp)

The demo's address is [netflixgpt-react-front.vercel.app](https://netflixgpt-react-front.vercel.app/). It's offline at the moment, so for now you'll have to run the app locally.

## AI search

![AI search page with a query typed in and five film posters below](docs/screenshots/ai-search-desktop.webp)

The five titles in this screenshot are sample data; the posters and genres are from TMDB.

The browser sends the description to `api/recommend.js`, a Vercel function. That function checks the Firebase ID token before it spends anything on the model, limits the text to 200 characters, and asks DeepSeek for titles on one line separated by `|`. Models don't always follow the format, so `parseTitles` also strips list numbering and stray quotes.

Back in the browser, `src/utils/recommend.js` looks up all the titles at once and drops duplicates. If you search again before the first answer arrives, the app ignores the late one. If a search fails, the page says so and has a retry button.

The heading, placeholder and button on this page come in seven languages, with Urdu laid out right to left. You can type the description in any language.

## The rest of the app

![Details page for Dune: Part Three](docs/screenshots/details-desktop.webp)

![Sign-in form beside a red velvet curtain](docs/screenshots/sign-in-desktop.webp)

<p>
  <img src="docs/screenshots/sign-in-mobile.webp" width="32%" alt="Sign-in page on a phone">
  <img src="docs/screenshots/browse-mobile.webp" width="32%" alt="Browse page on a phone">
  <img src="docs/screenshots/ai-search-mobile.webp" width="32%" alt="AI search on a phone">
</p>

| Route | Page |
| --- | --- |
| `/` | Sign in or sign up |
| `/browse`, `/tvshows` | Featured title and four rows |
| `/movie/:id`, `/tv/:id` | Details and trailer |
| `/gptsearch` | AI search |
| `/account` | Account |

Everything except `/` needs an account. The guard remembers the page you wanted and sends you there after you sign in.

TMDB calls go through `api/tmdb.js` so its token never reaches the browser. The function only passes on the paths and parameters this app uses. If one row fails to load, it's left out and the rest of the page still works.

The curtain is a WebGL shader (`src/components/Curtain.js`) that stops drawing when it's off screen. On wider screens the featured title plays its trailer, muted, behind the text. Phones get a still image, and so does anyone who has asked their system for less motion.

## Stack

React 18 on Create React App, Redux Toolkit, React Router 6, Tailwind CSS 3, Framer Motion, OGL for the shader, and Firebase Authentication. Two Vercel functions hold the server-side keys. Microsoft Clarity only loads if you give it a key.

## Running it locally

You'll need Node 24, a Firebase project with email and password sign-in turned on, a TMDB read access token, and a DeepSeek API key if you want the AI search.

```bash
npm install
cp .env.sample .env
npm start
```

Fill in `.env` before starting:

```bash
REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your_project_id
REACT_APP_FIREBASE_STORAGE_BUCKET=your_storage_bucket
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id

TMDB_ACCESS_TOKEN=your_tmdb_read_access_token
DEEPSEEK_API_KEY=your_deepseek_key
```

`.env.sample` lists a few optional ones too. Don't rename the last two to start with `REACT_APP_`: Create React App builds anything with that prefix into the public JavaScript.

`npm start` runs the functions in `api/` as well, through `src/setupProxy.js`, so you don't need the Vercel CLI. Use `npm test` for the tests and `npm run build` for a production build.

---

Made by Suhaib Khan: [portfolio](https://suhaibk9.in), [LinkedIn](https://www.linkedin.com/in/suhaibk9/), [suhaib0900@gmail.com](mailto:suhaib0900@gmail.com)
