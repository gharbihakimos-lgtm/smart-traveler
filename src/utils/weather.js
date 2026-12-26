const weatherCache = new Map();

function describeWmoCode(code) {
  if (code === 0) return 'Ensoleillé';
  if (code <= 3) return 'Partiellement nuageux';
  if (code <= 48) return 'Brume / Brouillard';
  if (code <= 67) return 'Pluie';
  if (code <= 77) return 'Neige';
  if (code <= 82) return 'Averses';
  return 'Orage';
}

export async function getWeatherSummary(lat, lng) {
  if (lat == null || lng == null) return null;
  const key = `${Number(lat).toFixed(2)},${Number(lng).toFixed(2)}`;
  if (weatherCache.has(key)) return weatherCache.get(key);

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lng)}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=3&timezone=auto`;
  const response = await fetch(url);
  if (!response.ok) return null;

  const data = await response.json();
  const temp = data?.current?.temperature_2m;
  const code = data?.current?.weather_code;
  const minArr = data?.daily?.temperature_2m_min || [];
  const maxArr = data?.daily?.temperature_2m_max || [];

  const summary = {
    temp: typeof temp === 'number' ? Math.round(temp) : null,
    label: typeof code === 'number' ? describeWmoCode(code) : null,
    minNext3: minArr.length ? Math.round(Math.min(...minArr)) : null,
    maxNext3: maxArr.length ? Math.round(Math.max(...maxArr)) : null
  };

  weatherCache.set(key, summary);
  return summary;
}
