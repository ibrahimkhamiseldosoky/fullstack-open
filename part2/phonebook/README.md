# Phonebook

Part 2 exercises 2.6–2.17.

The persons are stored in `db.json` and served by
[json-server](https://github.com/typicode/json-server). Start it in one terminal:

```bash
npm install
npm run server      # json-server -p 3001 db.json
```

and the application in another:

```bash
npm run dev
```

Vite proxies `/api/*` requests to json-server on port 3001, see `vite.config.js`.
