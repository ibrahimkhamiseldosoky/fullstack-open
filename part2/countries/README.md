# Countries

Part 2 exercises 2.18–2.20.

Country data is fetched from <https://studies.cs.helsinki.fi/restcountries/>.
The weather for the capital uses [OpenWeatherMap](https://openweathermap.org/),
which needs an API key. Put it in an environment variable (never in the source):

```bash
export VITE_SOME_KEY=your-own-key   # Linux/macOS
set "VITE_SOME_KEY=your-own-key" && npm run dev   # Windows cmd
```

Then:

```bash
npm install
npm run dev
```
