import Weather from './Weather'

const Country = ({ country }) => {
  const languages = Object.values(country.languages ?? {})

  return (
    <div>
      <h2>{country.name.common}</h2>
      <p>capital {country.capital?.join(', ')}</p>
      <p>area {country.area}</p>
      <h3>languages</h3>
      <ul>
        {languages.map((language) => (
          <li key={language}>{language}</li>
        ))}
      </ul>
      <img
        src={country.flags?.svg ?? country.flags?.png}
        alt={`Flag of ${country.name.common}`}
        width="150"
      />
      <Weather capital={country.capital?.[0]} />
    </div>
  )
}

export default Country
