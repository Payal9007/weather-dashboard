// ── CONFIG ────────────────────────────────────────────
const API_KEY = "f978c4959778ee769405d0f523b760a9";

const EMOJI_MAP = {
  Thunderstorm: "⛈️", Drizzle: "🌦️", Rain: "🌧️", Snow: "❄️",
  Mist: "🌫️", Smoke: "🌫️", Haze: "🌫️", Dust: "🌫️",
  Fog: "🌁", Tornado: "🌪️", Clear: "☀️", Clouds: "☁️"
};

const WIND_DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const windDir = deg => WIND_DIRS[Math.round(deg / 45) % 8];

// ── WEATHER FETCH ─────────────────────────────────────
async function getWeather(override) {
  const city = override ?? document.getElementById("cityInput").value.trim();
  if (!city) { shakeBox(); return; }

  const out = document.getElementById("weatherResult");
  out.innerHTML = `<div class="loader"><div class="spinner"></div><span>${city}…</span></div>`;

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
    );
    const data = await res.json();

    if (data.cod !== 200) {
      out.innerHTML = `<div class="w-err">❌ &nbsp;"${city}" not found. Try again.</div>`;
      return;
    }

    renderWeather(data, out);
  } catch {
    out.innerHTML = `<div class="w-err">🔌 &nbsp;Network error. Check your connection.</div>`;
  }
}

// ── GEOLOCATION ───────────────────────────────────────
function getLocation() {
  const out = document.getElementById("weatherResult");
  if (navigator.geolocation) {
    out.innerHTML = `<div class="loader"><div class="spinner"></div><span>Detecting location…</span></div>`;
    navigator.geolocation.getCurrentPosition(
      (position) => {
        getWeatherByCoords(position.coords.latitude, position.coords.longitude, out);
      },
      (error) => {
        out.innerHTML = `<div class="w-err">❌ &nbsp;Location access denied or unavailable.</div>`;
      }
    );
  } else {
    out.innerHTML = `<div class="w-err">❌ &nbsp;Geolocation not supported by this browser.</div>`;
  }
}

async function getWeatherByCoords(lat, lon, out) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    const data = await res.json();

    if (data.cod !== 200) {
      out.innerHTML = `<div class="w-err">❌ &nbsp;Location not found. Try again.</div>`;
      return;
    }

    // Update input to show detected city
    document.getElementById("cityInput").value = data.name;
    renderWeather(data, out);
  } catch {
    out.innerHTML = `<div class="w-err">🔌 &nbsp;Network error. Check your connection.</div>`;
  }
}

// ── RENDER WEATHER ────────────────────────────────────
function renderWeather(data, out) {
  const emoji = EMOJI_MAP[data.weather[0].main] ?? "🌡️";
  const temp = Math.round(data.main.temp);
  const feels = Math.round(data.main.feels_like);
  const wind = Math.round(data.wind.speed * 3.6);
  const wdir = windDir(data.wind.deg ?? 0);
  const hum = data.main.humidity;
  const vis = data.visibility ? (data.visibility / 1000).toFixed(1) + " km" : "—";
  const date = new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  out.innerHTML = `
    <div class="w-card">
      <div class="w-top">
        <div>
          <div class="w-city">📍 ${data.name}, ${data.sys.country}</div>
          <div class="w-date">${date}</div>
        </div>
        <div class="w-emoji">${emoji}</div>
      </div>

      <div class="w-temp">${temp}<sup>°C</sup></div>
      <div class="w-desc">${data.weather[0].description}</div>
      <div class="w-feels">Feels like ${feels}°C</div>

      <div class="w-divider"></div>

      <div class="w-stats">
        <div class="w-stat">
          <div class="w-stat-icon">💧</div>
          <div class="w-stat-val">${hum}%</div>
          <div class="w-stat-label">Humidity</div>
        </div>
        <div class="w-stat">
          <div class="w-stat-icon">💨</div>
          <div class="w-stat-val">${wind}<small> km/h</small></div>
          <div class="w-stat-label">Wind ${wdir}</div>
        </div>
        <div class="w-stat">
          <div class="w-stat-icon">👁️</div>
          <div class="w-stat-val">${vis}</div>
          <div class="w-stat-label">Visibility</div>
        </div>
      </div>
    </div>`;
}

// ── QUICK SEARCH ──────────────────────────────────────
function quickSearch(city) {
  document.getElementById("cityInput").value = city;
  getWeather(city);
}

// ── SHAKE ON EMPTY ────────────────────────────────────
function shakeBox() {
  const box = document.getElementById("searchBox");
  box.style.animation = "none";
  void box.offsetWidth;
  box.style.animation = "shake .4s ease";
  if (!document.getElementById("__shake")) {
    const s = document.createElement("style");
    s.id = "__shake";
    s.textContent = `@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}`;
    document.head.appendChild(s);
  }
  document.getElementById("cityInput").focus();
}

// ── THEME TOGGLE ──────────────────────────────────────
const html = document.documentElement;
const btn = document.getElementById("themeToggle");

// restore saved theme
html.setAttribute("data-theme", localStorage.getItem("sc-theme") || "dark");

btn.addEventListener("click", () => {
  const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
  html.setAttribute("data-theme", next);
  localStorage.setItem("sc-theme", next);
});

// ── LIVE CLOCK ────────────────────────────────────────
function tick() {
  const now = new Date();
  let h = now.getHours(), m = String(now.getMinutes()).padStart(2, "0");
  const ap = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  document.getElementById("navTime").textContent = `${h}:${m} ${ap}`;
}
tick();
setInterval(tick, 1000);