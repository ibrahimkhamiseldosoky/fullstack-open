import axios from 'axios'
import { useEffect, useState } from 'react'

const apiKey = import.meta.env.VITE_SOME_KEY

const Weather = ({ capital }) => {
  const [weather, setWeather] = useState(null)

  useEffect(() => {
    if (!capital || !apiKey) {
      return
    }

    axios
      .get(
        `https://api.openweathermap.org/data/2.5/weather?q=${capital}&units=metric&appid=${apiKey}`
      )
      .then((response) => setWeather(response.data))
      .catch((error) => {
        console.log('weather request failed', error.message)
        setWeather(null)
      })
  }, [capital])

  if (!apiKey) {
    return <p>Set the VITE_SOME_KEY environment variable to see the weather.</p>
  }

  if (!weather) {
    return null
  }

  return (
    <div>
      <h3>Weather in {capital}</h3>
      <p>temperature {weather.main.temp} Celsius</p>
      {weather.weather[0] && (
        <img
          src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
          alt={weather.weather[0].description}
        />
      )}
      <p>wind {weather.wind.speed} m/s</p>
    </div>
  )
}

export default Weather
