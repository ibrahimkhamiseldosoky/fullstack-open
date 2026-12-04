# Full Stack Open — exercise submissions

Solutions to the exercises of [Full Stack Open](https://fullstackopen.com/en/).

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
  bloglist/                    4.1–4.23 (backend with users, token auth and tests)
```

Exercises 0.1–0.3 are reading exercises and are not submitted.

## Running an application

Every application is a standalone project:

```bash
cd part1/courseinfo
npm install
npm run dev
```

Applications that need a backend use [json-server](https://github.com/typicode/json-server)
(part 2 phonebook) or MongoDB (part 3 phonebook, part 4 bloglist); see the
README of each application for the environment variables and the commands.

Tests and lint for the backends:

```bash
cd part3/phonebook && npm test && npm run lint
cd part4/bloglist && npm test && npm run lint
```
