# Blog list end-to-end tests

Part 5 exercises 5.17–5.23 and 5.28, written with
[Playwright](https://playwright.dev/).

## Setup

The tests need a backend running with a test database and the test-only reset
route, and the frontend dev server:

```bash
# once: the browsers Playwright drives
npm install
npx playwright install chromium

# terminal 1: backend with NODE_ENV=test, which mounts /api/testing/reset
cd ../../part4/bloglist
cp .env.example .env      # set TEST_MONGODB_URI to a database meant for tests
npm run dev:test

# terminal 2: frontend on http://localhost:5173
cd ../bloglist-frontend
npm run dev
```

Then run the tests:

```bash
npm test
```

## Notes

`tests/helper.js` has three helpers: `resetDatabase` calls the backend's
`POST /api/testing/reset` (registered only when `NODE_ENV` is `test`),
`loginWith` fills the login form and `createBlog` creates a blog and waits for it
to appear in the list. Each test empties the database and creates the user
`mluukkai` / `salainen` first.

The tests run against the frontend dev server, so the backend is reached through
the Vite proxy.
