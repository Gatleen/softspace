import { useCallback, useEffect, useState } from "react";
import { MapPin, Wind } from "lucide-react";
import PixelIcon from "./ui/PixelIcon";
import SoftButton from "./ui/SoftButton";
import "./widgets.css";

interface WeatherState { temp: number; condition: string; code: number; isDay: boolean; windspeed: number }

const getCondition = (code: number) => {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Misty & foggy";
  if (code <= 55) return "Light drizzle";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 82) return "Showers";
  if (code >= 95) return "Thunderstorm";
  return "Mixed";
};

const getIcon = (code: number, isDay: boolean) => {
  const p = "/weather";
  if (!isDay && code <= 3) return `${p}/Night.png`;
  if (code === 0) return `${p}/Sunny.png`;
  if (code <= 3) return `${p}/Cloudy.png`;
  if (code <= 48) return `${p}/Windy.png`;
  if (code <= 55) return `${p}/LightShowers.png`;
  if (code <= 67) return `${p}/HeavyRain.png`;
  if (code >= 95) return `${p}/Thunderstorm.png`;
  return `${p}/Sunny.png`;
};

/** Pastel "window" washes instead of saturated gradients. */
const getSky = (code: number, isDay: boolean) => {
  if (!isDay) return "linear-gradient(180deg,#D9CFF3,#EDE6FB)";
  if (code === 0) return "linear-gradient(180deg,#BFE3FA,#E6F5FE)";
  if (code <= 3) return "linear-gradient(180deg,#CBE5F5,#EDF7FD)";
  if (code <= 48) return "linear-gradient(180deg,#DCE3E8,#F1F4F6)";
  if (code <= 67) return "linear-gradient(180deg,#C5D3DF,#E6EDF3)";
  if (code <= 77) return "linear-gradient(180deg,#E3ECF7,#F7FAFE)";
  if (code >= 95) return "linear-gradient(180deg,#C9C4DA,#E7E4F0)";
  return "linear-gradient(180deg,#BFE3FA,#E6F5FE)";
};

const WeatherWidget = () => {
  const [weather, setWeather] = useState<WeatherState | null>(null);
  const [locationName, setLocationName] = useState("Locating…");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchWeatherData = useCallback(async (lat: number, lon: number) => {
    try {
      const [weatherRes, geoRes] = await Promise.all([
        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`),
        fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`),
      ]);
      const weatherData = await weatherRes.json();
      const geoData = await geoRes.json().catch(() => ({}));
      const cw = weatherData.current_weather;
      setWeather({
        temp: Math.round(cw.temperature),
        code: cw.weathercode,
        isDay: !!cw.is_day,
        condition: getCondition(cw.weathercode),
        windspeed: Math.round(cw.windspeed),
      });
      setLocationName(geoData.city || geoData.locality || "Somewhere cozy");
      setError("");
    } catch {
      setError("Couldn't reach the weather service.");
    } finally {
      setLoading(false);
    }
  }, []);

  const locate = useCallback(() => {
    setLoading(true);
    setError("");
    if (!navigator.geolocation) {
      setError("Your browser can't share a location.");
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchWeatherData(pos.coords.latitude, pos.coords.longitude),
      () => { setError("Allow location access to see your weather."); setLoading(false); },
      { timeout: 12000, maximumAge: 10 * 60 * 1000 },
    );
  }, [fetchWeatherData]);

  useEffect(() => { locate(); }, [locate]);

  return (
    <section className="ss-card ss-weather">
      <div className="ss-weather__sky" style={{ background: weather ? getSky(weather.code, weather.isDay) : "var(--ss-blue-50)" }}>
        <div className="ss-weather__kicker"><PixelIcon name="ui_weather" size={24} /> Weather</div>
        {loading ? (
          <div className="ss-skel" style={{ width: 120, height: 56, marginTop: 10 }} aria-label="Loading weather" />
        ) : error ? (
          <div style={{ marginTop: 8 }}>
            <p style={{ margin: "0 0 10px", fontWeight: 700, color: "var(--ss-ink-2)", fontSize: 14 }}>{error}</p>
            <SoftButton size="sm" variant="secondary" onClick={locate}>Try again</SoftButton>
          </div>
        ) : weather && (
          <div className="ss-weather__now">
            <div>
              <div className="ss-weather__temp">{weather.temp}°</div>
              <div className="ss-weather__cond">{weather.condition}</div>
            </div>
            <img src={getIcon(weather.code, weather.isDay)} alt="" className="ss-weather__icon" />
          </div>
        )}
      </div>
      {!loading && !error && weather && (
        <div className="ss-weather__strip">
          <span><MapPin size={14} aria-hidden /> {locationName}</span>
          <span><Wind size={14} aria-hidden /> {weather.windspeed} km/h</span>
          <span className="ss-chip" style={weather.isDay
            ? { ["--chip-bg" as string]: "var(--ss-yellow-50)", ["--chip-fg" as string]: "var(--ss-yellow-ink)" }
            : { ["--chip-bg" as string]: "var(--ss-lavender-50)", ["--chip-fg" as string]: "var(--ss-lavender-ink)" }}>
            <PixelIcon name={weather.isDay ? "ui_weather" : "crescent_moon"} size={16} /> {weather.isDay ? "Daytime" : "Night"}
          </span>
        </div>
      )}
    </section>
  );
};

export default WeatherWidget;
