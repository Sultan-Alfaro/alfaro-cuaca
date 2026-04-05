"use client";

import { useState, useEffect } from "react";
import { getCoordsByCity, getWeatherData } from "@/lib/weather";

const weatherMap: { [key: number]: { label: string, iconDay: string, iconNight: string } } = {
  0: { label: "Cerah", iconDay: "wb_sunny", iconNight: "nights_stay" },
  1: { label: "Sebagian Cerah", iconDay: "partly_cloudy_day", iconNight: "partly_cloudy_night" },
  2: { label: "Sebagian Berawan", iconDay: "partly_cloudy_day", iconNight: "partly_cloudy_night" },
  3: { label: "Berawan", iconDay: "cloud", iconNight: "cloud" },
  45: { label: "Berkabut", iconDay: "foggy", iconNight: "foggy" },
  51: { label: "Gerimis Enteng", iconDay: "rainy", iconNight: "rainy" },
  61: { label: "Hujan", iconDay: "rainy", iconNight: "rainy" },
};

function getWeatherInfo(code: number, isDay: number) {
  const info = weatherMap[code] || { label: "Cloudy", iconDay: "cloud", iconNight: "cloud" };
  return { label: info.label, icon: isDay ? info.iconDay : info.iconNight };
}

export default function DashboardPage() {
  const [city, setCity] = useState("Surabaya");
  const [search, setSearch] = useState("");
  const [weather, setWeather] = useState<any>(null);
  const [localTime, setLocalTime] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      if (weather?.timezone) {
        setLocalTime(new Intl.DateTimeFormat("en-GB", { timeZone: weather.timezone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date()));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [weather]);

  const fetchWeather = async (cityName: string) => {
    setLoading(true);
    const coords = await getCoordsByCity(cityName);
    if (coords) {
      const data = await getWeatherData(coords.latitude, coords.longitude, coords.timezone);
      setWeather(data);
      setCity(coords.name);
    }
    setLoading(false);
  };

  useEffect(() => { fetchWeather("Surabaya"); }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search) fetchWeather(search);
  };

  if (loading && !weather) return <div className="flex h-screen items-center justify-center font-headline animate-pulse text-slate-400 text-2xl">Syncing with satellites...</div>;

  const data = weather || { temp: 0, humidity: 0, wind: 0, visibility: 0, uv: 0, weatherCode: 0, isDay: 1, hourlyForecast: [] };
  const currentStatus = getWeatherInfo(data.weatherCode, data.isDay);

  // Gambar background dinamis: Siang vs Malam
  const bgImage = data.isDay 
    ? "https://images.unsplash.com/photo-1534088568595-a066f410cbda?q=80&w=1000&auto=format&fit=crop" 
    : "https://images.unsplash.com/photo-1507400492013-162706c8c05e?q=80&w=1000&auto=format&fit=crop";

  return (
    <>
      <header className="w-full top-0 sticky z-50 bg-[#f3f4f5]/90 backdrop-blur-md tonal-shift-only shadow-sm border-b border-slate-100">
        <div className="flex justify-between items-center px-8 py-4 max-w-[1440px] mx-auto">
          <span className="text-3xl font-extrabold text-blue-700 font-headline tracking-tighter">alfaro-cuaca</span>
          <form onSubmit={handleSearch} className="flex items-center gap-4">
            <div className="flex bg-slate-200/50 border border-slate-200 rounded-full px-4 py-2 items-center gap-2 group focus-within:border-blue-300 focus-within:bg-white transition-all">
              <span className="material-symbols-outlined text-on-surface-variant text-sm group-focus-within:text-blue-600 transition-colors">search</span>
              <input className="bg-transparent border-none outline-none text-sm w-56 p-0 placeholder:text-slate-400" placeholder="Cari Kota atau Negara..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <button type="submit" className="bg-primary text-white px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest hover:bg-blue-800 transition-colors">Update</button>
          </form>
        </div>
      </header>

      <div className="flex min-h-screen max-w-[1440px] mx-auto">
        <aside className="hidden lg:flex flex-col h-screen w-72 p-8 bg-gradient-to-b from-[#f8f9fa] to-[#f3f4f5] font-body">
          <div className="mb-10 flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${data.isDay ? 'bg-orange-100' : 'bg-slate-800'}`}>
              <span className={`material-symbols-outlined text-4xl ${data.isDay ? 'text-orange-500' : 'text-blue-200'}`} style={{ fontVariationSettings: "'FILL' 1" }}>{currentStatus.icon}</span>
            </div>
            <div>
              <h3 className="font-bold text-slate-950 leading-tight text-xl">{city}</h3>
              <p className="text-[11px] uppercase font-black tracking-widest text-on-surface-variant mt-1">Live Location</p>
              <p className="text-blue-600 font-mono font-black text-xs">{localTime}</p>
            </div>
          </div>
          <nav className="space-y-3">
             <div className="p-4 bg-white/70 backdrop-blur-md rounded-xl border border-slate-100 shadow-sm">
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Timezone</p>
                <p className="text-sm font-bold text-slate-700 mt-1">{weather?.timezone}</p>
             </div>
          </nav>
        </aside>

        <main className="flex-grow p-8 bg-surface-container-low min-h-screen">
          <div className="max-w-5xl mx-auto space-y-10">
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* HERO KARTU DENGAN GAMBAR BACKGROUND */}
              <div className="lg:col-span-8 bg-white rounded-[2.5rem] p-12 relative overflow-hidden shadow-sm border border-slate-100">
                
                {/* Layer 1: Gambar Pemandangan & Gradient Overlay */}
                <div className="absolute inset-0 z-0">
                  <img src={bgImage} alt="Weather Mood" className="w-full h-full object-cover opacity-25 mix-blend-multiply" />
                  {/* Gradien dari putih pekat di kiri, memudar transparan ke kanan */}
                  <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/10"></div>
                </div>

                <div className="relative z-10 grid grid-cols-12 gap-4 h-full">
                  <div className="col-span-8 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h1 className="text-5xl font-extrabold font-headline tracking-tighter text-slate-900">{city}</h1>
                          <div className="mt-2 flex items-center gap-2">
                             <span className="material-symbols-outlined text-slate-400 text-sm">schedule</span>
                             <p className="text-slate-500 font-bold font-mono">{localTime}</p>
                          </div>
                        </div>
                        <div className={`px-4 py-2 rounded-full border flex items-center gap-2 shadow-inner bg-white/80 backdrop-blur-sm ${data.isDay ? 'border-orange-200' : 'border-slate-300 text-slate-900'}`}>
                          <span className={`w-2 h-2 rounded-full animate-pulse ${data.isDay ? 'bg-orange-500' : 'bg-blue-600'}`}></span>
                          <span className="text-[11px] font-black uppercase tracking-widest">{data.isDay ? 'Daytime' : 'Nighttime'}</span>
                        </div>
                      </div>

                      <div className="mt-12 flex items-baseline gap-2">
                        <span className="text-[140px] font-black font-headline leading-none tracking-tighter text-slate-950">{data.temp}°</span>
                        <span className="text-4xl font-bold text-slate-400">C</span>
                      </div>
                      
                      <div className="mt-6 flex items-center gap-4">
                        <span className={`material-symbols-outlined text-6xl ${data.isDay ? 'text-secondary' : 'text-blue-600'}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                          {currentStatus.icon}
                        </span>
                        <p className="text-3xl font-bold text-slate-800">{currentStatus.label}</p>
                      </div>
                    </div>
                  </div>

                  {/* Kanan: Data Jam Selanjutnya dengan efek kaca transparan (Glassmorphism) */}
                  <div className="col-span-4 border-l border-white/40 pl-8 flex flex-col justify-center gap-8 bg-white/40 backdrop-blur-md rounded-r-[2.5rem] -mr-12 -my-12 py-12 pr-12">
                     <p className="text-[11px] font-black uppercase tracking-widest text-slate-500 mb-2 drop-shadow-sm">Next Hours</p>
                     
                     {data.hourlyForecast.map((hour: any, index: number) => {
                        const hourInfo = getWeatherInfo(hour.weatherCode, data.isDay);
                        return (
                           <div key={index} className="flex justify-between items-center bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-white shadow-sm group hover:scale-105 transition-transform cursor-default">
                              <div>
                                 <p className="text-sm font-bold text-slate-800 font-mono">{hour.timeLabel}</p>
                                 <p className="text-[10px] text-slate-500 font-medium mt-0.5">{hourInfo.label}</p>
                              </div>
                              <div className="flex items-center gap-3">
                                 <span className={`material-symbols-outlined text-2xl ${data.isDay ? 'text-orange-400' : 'text-blue-500'}`} style={{ fontVariationSettings: "'FILL' 0" }}>{hourInfo.icon}</span>
                                 <p className="text-xl font-black text-slate-900">{hour.temp}°</p>
                              </div>
                           </div>
                        );
                     })}
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-3 gap-8 mt-16 pt-10 border-t border-slate-200/60">
                  <div><p className="text-[11px] font-black uppercase text-slate-500 tracking-widest mb-2">Humidity</p><p className="text-2xl font-black text-slate-800">{data.humidity}%</p></div>
                  <div><p className="text-[11px] font-black uppercase text-slate-500 tracking-widest mb-2">Wind Speed</p><p className="text-2xl font-black text-slate-800">{data.wind} <span className="text-xs font-bold text-slate-400">km/h</span></p></div>
                  <div><p className="text-[11px] font-black uppercase text-slate-500 tracking-widest mb-2">Visibility</p><p className="text-2xl font-black text-slate-800">{data.visibility} <span className="text-xs font-bold text-slate-400">km</span></p></div>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-8">
                <div className={`${data.isDay ? 'bg-primary' : 'bg-slate-950'} text-white rounded-[2.5rem] p-10 h-[220px] flex flex-col justify-between shadow-2xl shadow-primary/10 transition-colors duration-500`}>
                  <div className="flex justify-between items-center">
                    <p className="text-[11px] font-black uppercase tracking-widest opacity-70">Solar UV Index</p>
                    <span className="material-symbols-outlined opacity-70">wb_sunny</span>
                  </div>
                  <h4 className="text-5xl font-black tracking-tight">UV {data.uv.toFixed(1)}</h4>
                  <p className="text-xs font-bold bg-white/10 py-2.5 px-4 rounded-xl w-fit">
                    {data.uv > 5 ? "⚠️ High — Use Protection" : "✅ Safe Exposure"}
                  </p>
                </div>
                
                <div className="bg-white rounded-[2.5rem] p-10 h-[220px] flex flex-col justify-between shadow-sm border border-slate-100">
                   <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">Air Quality</p>
                   <h4 className="text-5xl font-black tracking-tight text-slate-800">42</h4>
                   <span className="px-4 py-1.5 bg-green-100 text-green-800 text-[10px] font-black rounded-lg w-fit uppercase tracking-tighter shadow-inner">Healthy / Good</span>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </>
  );
}