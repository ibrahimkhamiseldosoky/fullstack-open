# Blog list frontend

Part 5 exercises 5.1–5.31.

## Running

The application needs the [part 4 backend](../../part4/bloglist) (default port
3003); Vite proxies `/api` requests to it.

```bash
# terminal 1
cd ../../part4/bloglist && npm run dev

# terminal 2
npm install
npm run dev              # http://localhost:5173
```

New users are not created from the frontend; create one with HTTP POST
`/api/users` or reuse one you already have.

## Views (React Router)

| Path | View |
| --- | --- |
| `/` | all blogs, sorted by likes |
| `/blogs/:id` | a single blog with its likes and the like/delete buttons |
| `/create` | form for a new blog (logged-in users) |
| `/login` | login form |

Login is stored in the local storage as `loggedBlogappUser`, so it survives a
page reload; `logout` clears it. Notifications are shown with Material UI
`Alert` for successful and failed operations.

The like button is shown to logged-in users, the delete button only to the user
who created the blog. Creating a blog or deleting one navigates back to the list
of blogs.

## Component tests (Vitest)

```bash
npm test
```

`src/components/Blog.test.jsx` covers the single blog view (information and
likes for an unauthenticated user, like button only for other users, delete
button for the creator, and two clicks on like calling the handler twice), and
`src/components/BlogForm.test.jsx` covers the creation form.

## Lint

```bash
npm run lint
```

## End-to-end tests

The Playwright tests live in [../e2e-tests](../e2e-tests).
