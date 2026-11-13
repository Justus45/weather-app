import { useState, useEffect } from 'react'
import logoImg from './assets/logo1.png'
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

  // Käyttäjän syöttämän kaupungin haku
  const handleSearch = async (e) => {
    e.preventDefault();
    fetchWeather(city);
  };
  return (
    <div className="app-container">
      <header className="navbar">
        <div className="logo-container">
        <img src={logoImg} alt="Logo" className="logo" />
        <h3 className="app-title">Sääsovellus</h3>
        </div>
        <form onSubmit={handleSearch} className="nav-search-box">
          <input
            type="text"
            placeholder="Hae kaupunkia..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="weather-button">Hae</button>
        </form>
      </header>
      <main className="main-content">
        <div className="quick-search">
          <span className="quick-label">Pikahaku:</span>
          <div className="quick-search-buttons">
            <button type="button" onClick={() => fetchWeather('Helsinki')} className="quick-btn">Helsinki</button>
            <button type="button" onClick={() => fetchWeather('Kuopio')} className="quick-btn">Kuopio</button>
            <button type="button" onClick={() => fetchWeather('Oulu')} className="quick-btn">Oulu</button>
            <button type="button" onClick={() => fetchWeather('Joensuu')} className="quick-btn">Joensuu</button>
          </div>
        </div>

        {loading && <p className="loading-text">Haetaan säätietoja...</p>}
        {error && <p className="error-text">{error}</p>}

        {weatherData && !loading && (
          <div className="weather-dashboard">
            <div className="current-weather">
              <h2>{weatherData.name}</h2>
              <div className="temp-display">{weatherData.current.temperature}°C</div>
              
              <div className="weather-details-grid">
                <div className="detail-item">
                  <span>Tuulen nopeus</span>
                  <strong>{weatherData.current.windspeed} m/s</strong>
                </div>
                <div className="detail-item">
                  <span>Tuulen suunta</span>
                  <strong>{weatherData.current.winddirection}°</strong>
                </div>
                <div className="detail-item" style={{ gridColumn: 'span 2' }}>
                  <span>Säätila</span>
                  <strong>{getWeatherinfo(weatherData.current.weathercode).text}</strong>
                </div>
              </div>
            </div>

            <div className="forecast-section">
              <h3 className="forecast-title">3 päivän ennuste</h3>
              <div className="forecast-grid">
                {weatherData.daily.time.slice(0, 3).map((date, index) => (
                  <div key={date} className="forecast-card">
                    <p className="forecast-date">{date}</p>
                    <div className="forecast-temps">
                      <span className="max">Max: {weatherData.daily.temperature_2m_max[index]}°C</span>
                      <span className="min">Min: {weatherData.daily.temperature_2m_min[index]}°C</span>
                    </div>
                    <p className="forecast-text">{getWeatherinfo(weatherData.daily.weathercode[index]).text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
  