# OfflineTasks

A task manager built with TypeScript and Vite. Tasks are saved in the browser, and the app includes a light/dark toggle switch, a quote loaded from an API, task search, accessibility features, and a service worker that caches the app files.

I built it to practice core front-end concepts: TypeScript, async code, DOM handling, browser storage, caching and accessibility.

<!-- Live demo: add the link here after deployment -->

## Features

- Add, complete and delete tasks
- Search tasks (debounced, so the list updates after you pause typing)
- Tasks are saved in **IndexedDB** and are still there after a page refresh
- Light/dark **toggle switch**; the choice is saved in **localStorage**
- A quote loaded from the [DummyJSON](https://dummyjson.com) API, with a loading message and an error message if the request fails
- A **service worker** that caches the app's HTML, JavaScript, CSS, manifest and icons using a cache-first strategy
- A web app manifest with two icons

## Tech stack

| Tool | Used for |
|---|---|
| HTML5 | Page structure |
| CSS3 | CSS variables for theming, Flexbox, Grid, keyframe animation |
| TypeScript | Typed task data and DOM code |
| Vite | Development server and production build |
| IndexedDB (via `idb-keyval`) | Saving tasks in the browser |
| localStorage | Saving the theme choice |
| Fetch API with async/await | Loading the quote |
| Service Worker and Cache API | Caching the app files |
| Web App Manifest | App name, colors and icons |

## Concepts used in the code

| Concept | Where |
|---|---|
| TypeScript `interface` | `Task` describes each task (`id`, `text`, `done`) |
| Event delegation | One click listener on the task list handles every Delete button and checkbox |
| Closure | `debounce()` keeps its timer between key presses |
| async / await with `try/catch` | `loadQuote()` handles loading, success and failure |
| Safe DOM building | Task text is added with `textContent`, not `innerHTML` |
| CSS animation | New tasks fade in using only `transform` and `opacity` |
| Service worker lifecycle | `install` saves files, `activate` removes old caches, `fetch` serves saved copies first |

## Accessibility features implemented

- Semantic HTML (`header`, `main`, `form`, `label`, `button`)
- Labels linked to every input
- "Skip to main content" link
- Visible focus outline (`:focus-visible`)
- The theme switch uses `role="switch"` and `aria-checked`
- An ARIA live region announces "Task added" and "Task deleted"
- Each Delete button has a descriptive `aria-label`
- Animations are turned off when the user prefers reduced motion

## Run it locally

You need [Node.js](https://nodejs.org) installed.

```bash
git clone https://github.com/YOUR-USERNAME/offline-tasks.git
cd offline-tasks
npm install
npm run dev
```

Open `http://localhost:5173`.

The service worker is only registered in the production build:

```bash
npm run build
npm run preview
```

## Project structure

```
offline-tasks/
├── index.html
├── public/
│   ├── sw.js
│   ├── manifest.json
│   ├── icon-192.png
│   └── icon-512.png
└── src/
    ├── main.ts
    └── style.css
```

## Current status

- The service worker registers and activates, and the app files appear in Chrome DevTools under Cache Storage.
- Testing full offline reloads on a deployed HTTPS site is still to be done.
- Lighthouse and screen-reader testing are still to be done.

## Possible improvements

- Edit existing tasks
- Due dates and categories
- Automated tests

## Author

Devadharshini Senthilkumar
GitHub: [@YOUR-USERNAME](https://github.com/YOUR-USERNAME)
