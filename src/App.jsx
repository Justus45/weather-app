import { useState, useEffect } from 'react'
import './App.css'


function App() {
  // Hakutaulukko yhdistää apin sääkoodit kuvaaviin nimiin. Tämän avulla käyttäjä näkee nimen eikä suoraan apista otettua numerosarjaa.
  const weatherMap = {
  0: { text: 'Selkeä taivas' },
  1: { text: 'Pääosin selkeä' },
  2: { text: 'Puolipilvinen' },
  3: { text: 'Pilvistä' },
  45: { text: 'Sumua' },
  48: { text: 'Huurresumua' },
  51: { text: 'Kevyttä tihkusadetta' },
  53: { text: 'Tihkusadetta' },
  55: { text: 'Runsasta tihkusadetta' },
  61: { text: 'Kevyttä vesisadetta' },
  63: { text: 'Vesisadetta' },
  65: { text: 'Kovaa vesisadetta' },
  71: { text: 'Kevyttä lumisadetta' },
  73: { text: 'Lumisadetta' },
  75: { text: 'Runsasta lumisadetta' },
  95: { text: 'Ukkosta' },
};
const getWeatherinfo = (code) => {
    return weatherMap[code] || { text: 'Vaihteleva sää' };
  };

  const [city, setCity] = useState(''); //Käyttäjän syöttämä kaupunki
  const [weatherData, setWeatherData] = useState(null); //Tällä haetaan säätiedot apista.
  const [error, setError] = useState(null); //Vrihe ilmoitus jos kaupunkia tai apia ei löydy.
  const [loading, setLoading] = useState(false); //Kertoo tilan: onko haku käynnissa vai ei.
// Funktio hakee säätiedot käyttäjän syöttämän kaupungin perusteella
  const fetchWeather = async (targetCity) => { 
    if (!targetCity.trim()) return;
    setCity(targetCity);
    setLoading(true);
    setError(null);
  
    //virheen käsittely ja apin haku
    try {
      // Hakee kaupungin koordinaatit käyttäen open-meteo apia
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(targetCity)}&count=1&language=fi&format=json`
      );
      const geoData = await geoRes.json(); //data jsoniksi

      if (!geoRes.ok || !geoData.results?.length) { 
        throw new Error('Kaupunkia ei löytynyt.'); //Jos kaupunkia ei löydy, annetaan virhe
      }

      const { latitude, longitude, name, country } = geoData.results[0]; //Hakee koordinaatit ja kaupungin nimen
      // Hakee säätiedot käyttäen open-meteo apia
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`
      );
      const weatherJson = await weatherRes.json(); //data jsoniksi

      // Tarkistaa, onko haku onnistunut
      if (!weatherRes.ok) {
        throw new Error(weatherJson.error || 'Sään hakeminen epäonnistui.'); //Jos haku epäonnistuu, antaa virheilmoitusta.
      }
      // Päivittää säätiedot tilaan
      setWeatherData({
        name: `${name}, ${country}`,
        current: weatherJson.current_weather,
        daily: weatherJson.daily,
      });
    
    } catch (err) {
      setError(err.message || 'An error occurred while fetching the weather data.'); 
      setWeatherData(null);
    } finally { //lopettaa lataustilan, riippumatta onnistuiko se vai ei.
      setLoading(false);
    }
  };
  // Käynnistää haun heti kun sivu latautuu, oletuskaupunkina Helsinki
  useEffect(() => {
    fetchWeather('Helsinki');
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    fetchWeather(city);
  };
  return (
    <div className="weather-container">
      <h1>Sääennuste</h1>
      <form onSubmit={handleSearch} className="search-box">
        <input
          type="text"
          placeholder="Syötä kaupunki (esim. Helsinki)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="search-input"
        />
        <button type="submit" className="weather-button">Hae</button>
      </form>
      {!weatherData && !loading && (
        <div className="quick-search">
          <p className="quick-search-label">Voit myös hakea säätietoja nopeasti näistä kaupungeista:</p>
          <div className="quick-search-buttons">
            <button type="button" onClick={() => fetchWeather('Helsinki')} className="quick-btn">Helsinki</button>
            <button type="button" onClick={() => fetchWeather('Kuopio')} className="quick-btn">Kuopio</button>
            <button type="button" onClick={() => fetchWeather('Oulu')} className="quick-btn">Oulu</button>
            <button type="button" onClick={() => fetchWeather('Joensuu')} className="quick-btn">Joensuu</button>
            </div>
          </div>


      )}
      {loading && <p className="loading-text">Haetaan säätietoja...</p>}
      {error && <p className="error-text">{error}</p>}

      {weatherData && (
        <div className="weather-results">
          <div className="current-weather">
            <h2>{weatherData.name}</h2>
            <div className="temp-display">{weatherData.current.temperature}°C</div>
            <p>Tuulen nopeus: {weatherData.current.windspeed} m/s</p>
            <p>Tuulen suunta: {weatherData.current.winddirection}°</p>
            <p>Säätila: {getWeatherinfo(weatherData.current.weathercode).text}</p>
          </div>

          <div className="forecast-grid">
            {weatherData.daily.time.slice(0, 3).map((date, index) => (
              <div key={date} className="forecast-card">
                <p className="forecast-date">{date}</p>
                <p>Max: {weatherData.daily.temperature_2m_max[index]}°C</p>
                <p>Min: {weatherData.daily.temperature_2m_min[index]}°C</p>
                <p>Säätila: {getWeatherinfo(weatherData.daily.weathercode[index]).text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
  