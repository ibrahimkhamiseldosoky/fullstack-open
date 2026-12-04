# Blog list backend

Part 4 exercises 4.1–4.23.

## Running

```bash
npm install
cp .env.example .env     # add your own MongoDB Atlas URI and a SECRET
npm run dev              # node --watch index.js
```

`npm start` runs the server once. The server listens on `PORT` (default 3003).

## API

| Route | Verb | Description |
| --- | --- | --- |
| `/api/blogs` | GET | all blogs, with the creator's username and name |
| `/api/blogs` | POST | create a blog, requires `Authorization: Bearer <token>` |
| `/api/blogs/:id` | DELETE | delete a blog, only its creator may do it |
| `/api/blogs/:id` | PUT | update a blog (e.g. its likes) |
| `/api/users` | GET | all users with the blogs they created |
| `/api/users` | POST | create a user (`username`, `name`, `password`) |
| `/api/login` | POST | log in, returns `token`, `username` and `name` |

`username` must be at least 3 characters and unique, `password` at least 3
characters; only the bcrypt hash of the password is stored. `title` and `url`
are required for a blog, `likes` defaults to 0. The creator of a blog is taken
from the token, not from the request body.

## Tests

```bash
npm test
```

The tests use `supertest` and start their own in-memory MongoDB
(`mongodb-memory-server`), so no database or `.env` is needed to run them. The
unit tests for `utils/list_helper.js` need no database at all:

```bash
node --test tests/list_helper.test.js
```

## Lint

```bash
npm run lint
```
