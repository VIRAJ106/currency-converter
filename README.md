# Currency Converter

A React and TypeScript learning project for building a currency conversion interface, using Vite for development and bundling.

## Getting started

Install Node.js and npm, then run from the project directory:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite in your browser.

## Project scripts

- `npm run dev` starts the development server.
- `npm run build` runs TypeScript checks and creates a production build.
- `npm run lint` checks the code with ESLint.
- `npm run preview` serves a completed production build locally.

## Project status

The app is currently a work in progress. The currency-data hook in `src/hooks/useCurrencyinfo.ts` experiments with fetching exchange rates from a public API; the conversion interface and rate handling still need to be completed.
