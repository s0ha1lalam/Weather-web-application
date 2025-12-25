const api = {
  key: "fcc8de7015bbb202209bbf0261babf4c",
  base: "https://api.openweathermap.org/data/2.5/",
};

const searchbox = document.querySelector(".search-box");
const historyListEl = document.querySelector(".history-list");
const clearHistoryBtn = document.getElementById("clear-history");

searchbox.addEventListener("keypress", setQuery);
clearHistoryBtn && clearHistoryBtn.addEventListener("click", clearHistory);

document.addEventListener("DOMContentLoaded", () => {
  fetchHistory();
});

function setQuery(evt) {
  if (evt.keyCode == 13) {
    const query = searchbox.value.trim();
    if (!query) return;
    getResults(query);
  }
}

function getResults(query) {
  fetch(
    `${api.base}weather?q=${encodeURIComponent(query)}&units=metric&APPID=${
      api.key
    }`
  )
    .then((res) => {
      if (!res.ok) throw new Error("City not found or network error");
      return res.json();
    })
    .then((weather) => {
      displayResults(weather);
      // send to server to persist
      saveToServer(weather)
        .then(() => fetchHistory())
        .catch(() => fetchHistory());
    })
    .catch((err) => {
      let city = document.querySelector(".location .city");
      city.innerText = `Error: ${err.message}`;
    });
}

function displayResults(weather) {
  let city = document.querySelector(".location .city");
  city.innerText = `${weather.name}, ${weather.sys.country}`;

  let now = new Date();
  let date = document.querySelector(".location .date");
  date.innerText = dateBuilder(now);

  let temp = document.querySelector(".current .temp");
  temp.innerHTML = `${Math.round(weather.main.temp)}<span>°c</span>`;

  let weather_el = document.querySelector(".current .weather");
  weather_el.innerText = weather.weather[0].main;

  let hilow = document.querySelector(".hi-low");
  hilow.innerText = `${Math.round(weather.main.temp_min)}°c / ${Math.round(
    weather.main.temp_max
  )}°c`;
}

function dateBuilder(d) {
  let months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  let days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  let day = days[d.getDay()];
  let date = d.getDate();
  let month = months[d.getMonth()];
  let year = d.getFullYear();

  return `${day} ${date} ${month} ${year}`;
}

/* ---------- Server-backed history helpers ---------- */

async function saveToServer(weather) {
  try {
    const res = await fetch("/api/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weather }),
    });
    if (!res.ok) throw new Error("Failed to save on server");
    return await res.json();
  } catch (e) {
    console.error("saveToServer error", e);
    throw e;
  }
}

async function fetchHistory() {
  try {
    const res = await fetch("/api/history");
    if (!res.ok) throw new Error("Failed to fetch history");
    const data = await res.json();
    renderHistory(data);
  } catch (e) {
    console.error(e);
    // show fallback message
    historyListEl.innerHTML =
      '<li style="opacity:0.85">Could not load history</li>';
  }
}

function renderHistory(entries) {
  if (!historyListEl) return;
  historyListEl.innerHTML = "";

  if (!entries || entries.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No searches saved yet.";
    li.style.opacity = "0.85";
    historyListEl.appendChild(li);
    return;
  }

  entries.forEach((entry) => {
    const li = document.createElement("li");
    li.title = `${entry.city}, ${entry.country} — ${new Date(
      entry.timestamp
    ).toLocaleString()}`;

    const spanCity = document.createElement("div");
    spanCity.className = "history-item-city";
    spanCity.textContent = `${entry.city}, ${entry.country}`;

    const spanMeta = document.createElement("div");
    spanMeta.className = "history-item-meta";
    let tempLabel = "";
    try {
      if (
        entry.payload &&
        entry.payload.main &&
        typeof entry.payload.main.temp !== "undefined"
      ) {
        tempLabel = ` — ${Math.round(entry.payload.main.temp)}°c`;
      }
    } catch (e) {}
    spanMeta.textContent = `${new Date(
      entry.timestamp
    ).toLocaleString()}${tempLabel}`;

    li.appendChild(spanCity);
    li.appendChild(spanMeta);

    li.addEventListener("click", () => {
      if (entry.payload) {
        displayResults(entry.payload);
      }
    });

    historyListEl.appendChild(li);
  });
}

function clearHistory() {
  if (!confirm("Clear server search history?")) return;
  fetch("/api/history", { method: "DELETE" })
    .then((res) => {
      if (!res.ok) throw new Error("Failed to clear history");
      return res.json();
    })
    .then(() => fetchHistory())
    .catch((e) => {
      console.error(e);
    });
}
