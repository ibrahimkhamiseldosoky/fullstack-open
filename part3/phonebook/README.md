# Phonebook backend

Part 3 exercises 3.1–3.22.

## Running

```bash
npm install
cp .env.example .env     # then put your own MongoDB Atlas connection string in .env
npm run dev              # node --watch index.js, restarts on changes
```

`npm start` runs the server without watching files. The server listens on
`PORT` (default 3001).

## API

| Route | Verb | Description |
| --- | --- | --- |
| `/info` | GET | request time and the number of entries |
| `/api/persons` | GET | all entries |
| `/api/persons/:id` | GET | one entry, 404 if it does not exist |
| `/api/persons` | POST | create an entry, 400 when invalid or the name is taken |
| `/api/persons/:id` | PUT | replace an entry, 404 if it does not exist |
| `/api/persons/:id` | DELETE | delete an entry, 204 in every case |

Validation rules (Mongoose): the name must be at least 3 characters and unique,
the number must be at least 8 characters and in the form `09-1234556` or
`040-22334455`.

## Command-line database tool (3.12)

```bash
node mongo.js yourPassword                        # list all entries
node mongo.js yourPassword "Arto Vihavainen" 045-1232456   # add an entry
```

The password is given on the command line and is never stored in the repository.

## Lint (3.22)

```bash
npm run lint
```

## Serving the frontend from the backend

```bash
npm run build:ui
```

Builds the part 2 phonebook frontend and copies its production build into this
directory, so the whole application is served from the backend at
<http://localhost:3001/>.
