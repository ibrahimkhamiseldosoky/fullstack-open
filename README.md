# Full Stack Open — exercise submissions

Solutions to the exercises of [Full Stack Open](https://fullstackopen.com/en/),
parts 0–5 (the core course).

## Structure

```
part0/  answers.md             0.1–0.6 (sequence diagrams in Mermaid)
part1/
  courseinfo/                  1.1–1.5
  unicafe/                     1.6–1.11
  anecdotes/                   1.12–1.14
part2/
  courseinfo/                  2.1–2.5
  phonebook/                   2.6–2.17
  countries/                   2.18–2.20
part3/
  phonebook/                   3.1–3.22 (Express + MongoDB backend, tests, ESLint)
part4/
  bloglist/                    4.1–4.23 (backend: users, token auth, tests)
part5/
  bloglist-frontend/           5.1–5.31 (React frontend: routing, MUI, Vitest)
  e2e-tests/                   5.17–5.23, 5.28 (Playwright)
```

Exercises 0.1–0.3 are reading exercises and are not submitted. Parts 6–13 have
moved to the new mooc.fi course pages and are not in this repository.

## Running an application

Every application is a standalone project:

```bash
cd part1/courseinfo
npm install
npm run dev
```

The part 5 frontend needs the part 4 backend (port 3003); the part 2 phonebook
uses [json-server](https://github.com/typicode/json-server), the part 3 and 4
backends use MongoDB. See the README of each application for its environment
variables.

## Tests and lint

```bash
cd part3/phonebook       && npm test && npm run lint
cd part4/bloglist        && npm test && npm run lint
cd part5/bloglist-frontend && npm test && npm run lint
cd part5/e2e-tests       && npm test          # needs a running backend
```
