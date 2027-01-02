# Currency Converter

A React and TypeScript currency conversion interface, built with Vite.

## Getting started

Use Node.js 24 and npm. From the project directory:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite in your browser.

## Project scripts

- `npm run dev` starts the development server.
- `npm run build` runs TypeScript checks and creates a production build.
- `npm run lint` checks the code with ESLint.
- `npm test` runs the currency conversion and rate-response unit tests.
- `npm run preview` serves a completed production build locally.

## How it works

The app requests one USD-based daily exchange-rate snapshot from the [open ExchangeRate-API endpoint](https://www.exchangerate-api.com/docs/free). It converts between any available currencies by dividing their USD rates, so selecting a different currency does not need another API request. No API key is required.

The displayed update date comes from the provider. Rates are indicative, not live transaction quotes. The interface includes currency swapping, invalid-input handling, loading feedback, a ten-second request timeout, an in-place retry button and manual refresh. If a refresh fails, the last successfully loaded snapshot remains available and is clearly identified as previous reference rates.

## Preview a static project-site build

To check the production layout that a GitHub Pages project site would use:

```sh
npm run build:pages
npm run preview:pages
```

Open the printed preview URL at the `/currency-converter/` path. This builds the assets with the correct project path without changing the normal local development or root-site production build. It does not publish a site or require credentials.
