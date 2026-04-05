const axios = require('axios');
const logger = require('../utils/logger');

const THRESHOLDS = {
  rain:    { param: 'rain_1h', value: 35 },   // mm/hr
  heat:    { param: 'temp',    value: 316 },   // Kelvin (43°C = 316.15K)
  aqi:     { param: 'aqi',     value: 300 },
  cyclone: { param: 'wind',    value: 89 },    // km/h (Category 1+)
  hail:    { param: 'hail',    value: 1 },
};

// Map city names to coordinates for OpenWeatherMap
const CITY_COORDS = {
  Delhi:     { lat: 28.6139, lon: 77.2090 },
  Mumbai:    { lat: 19.0760, lon: 72.8777 },
  Chennai:   { lat: 13.0827, lon: 80.2707 },
  Bangalore: { lat: 12.9716, lon: 77.5946 },
  Hyderabad: { lat: 17.3850, lon: 78.4867 },
  Kolkata:   { lat: 22.5726, lon: 88.3639 },
  Ahmedabad: { lat: 23.0225, lon: 72.5714 },
};

/**
 * Fetch real weather data from OpenWeatherMap API
 */
exports.fetchWeather = async (city) => {
  const coords = CITY_COORDS[city];
  if (!coords) throw new Error(`Unknown city: ${city}`);

  try {
    const res = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: {
        lat:   coords.lat,
        lon:   coords.lon,
        appid: process.env.OPENWEATHER_API_KEY,
        units: 'metric',
      },
      timeout: 8000,
    });

    const d = res.data;
    return {
      city,
      temp:        d.main.temp,
      feelsLike:   d.main.feels_like,
      humidity:    d.main.humidity,
      windSpeed:   d.wind.speed * 3.6, // m/s → km/h
      rainfall_1h: d.rain?.['1h'] || 0,
      rainfall_3h: d.rain?.['3h'] || 0,
      weather:     d.weather[0].description,
      timestamp:   new Date(),
    };
  } catch (err) {
    logger.error(`Weather API error for ${city}: ${err.message}`);
    throw err;
  }
};

/**
 * Fetch real AQI from WAQI API
 */
exports.fetchAQI = async (city) => {
  try {
    const res = await axios.get(`https://api.waqi.info/feed/${city}/`, {
      params: { token: process.env.WAQI_API_KEY },
      timeout: 8000,
    });

    if (res.data.status !== 'ok') throw new Error('AQI API error: ' + res.data.status);

    const d = res.data.data;
    return {
      city,
      aqi:      d.aqi,
      pm25:     d.iaqi?.pm25?.v || null,
      pm10:     d.iaqi?.pm10?.v || null,
      no2:      d.iaqi?.no2?.v  || null,
      category: categorizeAQI(d.aqi),
      timestamp: new Date(),
    };
  } catch (err) {
    logger.error(`AQI API error for ${city}: ${err.message}`);
    throw err;
  }
};

function categorizeAQI(aqi) {
  if (aqi <= 50)  return 'Good';
  if (aqi <= 100) return 'Satisfactory';
  if (aqi <= 200) return 'Moderate';
  if (aqi <= 300) return 'Poor';
  if (aqi <= 400) return 'Very Poor';
  return 'Severe/Hazardous';
}

/**
 * Evaluate all thresholds and return triggered disruptions
 */
exports.evaluateDisruptions = async (city) => {
  const triggered = [];

  try {
    const [weather, aqi] = await Promise.allSettled([
      exports.fetchWeather(city),
      exports.fetchAQI(city),
    ]);

    if (weather.status === 'fulfilled') {
      const w = weather.value;
      if (w.rainfall_1h >= 35)
        triggered.push({ type: 'rain',    city, value: `${w.rainfall_1h} mm/hr`, severity: w.rainfall_1h >= 60 ? 'CRITICAL' : 'HIGH',   raw: w });
      if (w.temp >= 43)
        triggered.push({ type: 'heat',    city, value: `${w.temp.toFixed(1)}°C`,  severity: w.temp >= 47 ? 'CRITICAL' : 'HIGH',          raw: w });
      if (w.windSpeed >= 89)
        triggered.push({ type: 'cyclone', city, value: `${Math.round(w.windSpeed)} km/h wind`, severity: 'CRITICAL', raw: w });
    }

    if (aqi.status === 'fulfilled') {
      const a = aqi.value;
      if (a.aqi >= 300)
        triggered.push({ type: 'aqi', city, value: `AQI ${a.aqi}`, severity: a.aqi >= 400 ? 'CRITICAL' : 'HIGH', raw: a });
    }
  } catch (err) {
    logger.error(`Disruption evaluation failed for ${city}: ${err.message}`);
  }

  return triggered;
};
