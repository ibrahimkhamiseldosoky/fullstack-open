import axios from 'axios'
import { useEffect, useState } from 'react'
import Country from './components/Country'

const App = () => {
  const [countries, setCountries] = useState([])
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then((response) => setCountries(response.data))
  }, [])

  const handleQueryChange = (event) => {
    setQuery(event.target.value)
    setSelected(null)
  }

  const matches = query
    ? countries.filter((country) =>
        country.name.common.toLowerCase().includes(query.toLowerCase())
      )
    : []

  const shown = selected ? countries.find((c) => c.cca3 === selected) : null

  let content
  if (shown) {
    content = <Country country={shown} />
  } else if (query === '') {
    content = <p>Type a country name to search</p>
  } else if (matches.length > 10) {
    content = <p>Too many matches, specify another filter</p>
  } else if (matches.length > 1) {
    content = (
      <div>
        {matches.map((country) => (
          <p key={country.cca3}>
            {country.name.common}{' '}
            <button onClick={() => setSelected(country.cca3)}>show</button>
          </p>
        ))}
      </div>
    )
  } else if (matches.length === 1) {
    content = <Country country={matches[0]} />
  } else {
    content = <p>No matches</p>
  }

  return (
    <div>
      <h1>Countries</h1>
      <div>
        find countries <input value={query} onChange={handleQueryChange} />
      </div>
      {content}
    </div>
  )
}

export default App
