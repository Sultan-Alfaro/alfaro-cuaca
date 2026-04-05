// src/lib/weather.ts

export async function getCoordsByCity(city: string) {
  try {
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`);
    const data = await res.json();
    if (!data.results) return null;
    return {
      name: data.results[0].name,
      latitude: data.results[0].latitude,
      longitude: data.results[0].longitude,
      timezone: data.results[0].timezone,
    };
  } catch (error) { return null; }
}

export async function getWeatherData(lat: number, lon: number, timezone: string) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m&hourly=temperature_2m,weather_code,visibility,uv_index&timezone=${encodeURIComponent(timezone)}&forecast_days=1`;
    const res = await fetch(url);
    const data = await res.json();
    const currentHour = new Date().getHours();

    // Mengambil prakiraan untuk 3 jam ke depan
    const nextHours = [];
    for (let i = 1; i <= 3; i++) {
        const hourIndex = currentHour + i;
        if (hourIndex < 24) {
            nextHours.push({
                timeLabel: `${String(hourIndex).padStart(2, '0')}:00`,
                temp: data.hourly.temperature_2m[hourIndex],
                weatherCode: data.hourly.weather_code[hourIndex],
            });
        }
    }

    return {
      temp: data.current.temperature_2m,
      humidity: data.current.relative_humidity_2m,
      wind: data.current.wind_speed_10m,
      isDay: data.current.is_day,
      weatherCode: data.current.weather_code,
      visibility: (data.hourly.visibility[currentHour] / 1000).toFixed(1),
      uv: data.hourly.uv_index[currentHour],
      timezone: timezone,
      hourlyForecast: nextHours, // Menambahkan data baru ini
    };
  } catch (error) { return null; }
}