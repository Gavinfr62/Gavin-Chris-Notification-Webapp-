// Main location for the weather card.
const GREENSBURG = {
  name: "Greensburg, PA",
  latitude: 40.3015,
  longitude: -79.5389,
};

// Sheet category values become readable labels in the app.
const categoryLabels = {
  "performing-arts": "Performing arts",
  "visual-arts": "Visual arts",
  athletics: "Athletics",
  academic: "Academic",
  "campus-life": "Campus life",
  "student-services": "Services",
  clubs: "Clubs",
  general: "General",
};

// Weather service codes become plain language conditions.
const weatherCodeText = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  80: "Light showers",
  81: "Showers",
  82: "Heavy showers",
  95: "Thunderstorm",
};

// Backup weather lets the app show a complete demo if live weather fails.
const fallbackWeather = {
  current: {
    temperature_2m: 68,
    apparent_temperature: 67,
    weather_code: 2,
    wind_speed_10m: 8,
    precipitation: 0,
  },
  hourly: {
    time: ["2026-05-05T09:00", "2026-05-05T10:00", "2026-05-05T11:00", "2026-05-05T12:00", "2026-05-05T13:00", "2026-05-05T14:00"],
    temperature_2m: [66, 68, 70, 72, 73, 72],
    precipitation_probability: [18, 20, 24, 22, 18, 14],
    weather_code: [2, 2, 1, 1, 1, 2],
  },
  daily: {
    temperature_2m_max: [73],
    temperature_2m_min: [56],
    precipitation_probability_max: [24],
    sunrise: ["2026-05-05T06:11"],
    sunset: ["2026-05-05T20:16"],
  },
};

// These values track which announcement tab is open and what data is loaded.
let activeBoard = "daily";
let campusBoard = window.CAMPUS_BOARD || { updatedLabel: "Updated today", daily: [], weekly: [], archive: [] };

// Page elements that the script updates after weather and announcements load.
const dateLabel = document.querySelector("#dateLabel");
const heading = document.querySelector("#weather-heading");
const currentTemp = document.querySelector("#currentTemp");
const conditionLabel = document.querySelector("#conditionLabel");
const weatherNote = document.querySelector("#weatherNote");
const rainMetric = document.querySelector("#rainMetric");
const windMetric = document.querySelector("#windMetric");
const sunsetMetric = document.querySelector("#sunsetMetric");
const highLowMetric = document.querySelector("#highLowMetric");
const forecastStrip = document.querySelector("#forecastStrip");
const boardList = document.querySelector("#boardList");
const boardCount = document.querySelector("#boardCount");
const updatedLabel = document.querySelector("#updatedLabel");
const feedStatus = document.querySelector("#feedStatus");
const urgentBanner = document.querySelector("#urgentBanner");
const urgentBannerText = document.querySelector("#urgentBannerText");
const refreshButton = document.querySelector("#refreshButton");
const weatherSource = document.querySelector("#weatherSource");
const feedUrl = window.CAMPUS_CONFIG?.announcementsFeedUrl?.trim() || "";
const savedBoardKey = "campus-today-board-v1";
let lastBoardCheck = null;
let boardIsLive = false;
let lastWeatherCheck = null;
let currentWeather = null;
let urgentItems = [];
let refreshing = false;

function removeUntitledPosts(board) {
  return {
    ...board,
    ...Object.fromEntries(["daily", "weekly", "archive"].map((key) => [
      key, board[key].filter((item) => item.title.trim()),
    ])),
  };
}

function validBoard(board) {
  return board && ["daily", "weekly", "archive"].every((key) =>
    Array.isArray(board[key]) && board[key].every((item) => item && typeof item === "object" && typeof item.title === "string"));
}

try {
  const saved = JSON.parse(localStorage.getItem(savedBoardKey));
  if (feedUrl && saved?.feedUrl === feedUrl && validBoard(saved.board) && Number.isFinite(Date.parse(saved.checkedAt))) {
    campusBoard = removeUntitledPosts(saved.board);
    lastBoardCheck = saved.checkedAt;
  }
} catch {
  // A missing or unreadable saved feed must not prevent loading live updates.
}

function checkedLabel(timestamp) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  }).format(new Date(timestamp));
}

// Bound requests so a lost connection cannot leave Refresh disabled indefinitely.
async function fetchUpdate(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(url, { cache: "no-store", signal: controller.signal });
    if (!response.ok) throw new Error("Update unavailable");
    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
}


// Preferences apply to this browser and its push subscription.
const preferencesKey = "campus-today-preferences-v1";
let selectedTags = null;
try {
  const saved = JSON.parse(localStorage.getItem(preferencesKey));
  if (Array.isArray(saved)) selectedTags = saved.filter((tag) => typeof tag === "string").map(normalizeSlug);
} catch {
  // Keep the board usable when browser storage is unavailable.
}
const personalizedBoard = document.querySelector("#personalizedBoard");
personalizedBoard.checked = selectedTags !== null;
const preferencesDialog = document.querySelector("#preferencesDialog");
const eventDialog = document.querySelector("#eventDialog");

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function getItemTags(item) {
  const source = item.tags || item.category || item.tag || "general";
  const values = Array.isArray(source) ? source : String(source).split(/[,;|]/);
  const aliases = { services: "student-services" };
  const tags = values.map(normalizeSlug).filter(Boolean).map((tag) => aliases[tag] || tag);
  return [...new Set(tags.length ? tags : ["general"])];
}

function tagLabel(tag) {
  return categoryLabels[tag] || tag.replace(/-/g, " ");
}

function tagsMarkup(item) {
  return getItemTags(item).map((tag) => '<em>' + escapeHtml(tagLabel(tag)) + '</em>').join("");
}

function openPreferences() {
  const items = ["daily", "weekly", "archive"].flatMap((key) => campusBoard[key] || []);
  const tags = [...new Set([...Object.keys(categoryLabels), ...items.flatMap(getItemTags), ...(selectedTags || [])])];
  document.querySelector("#tagChoices").innerHTML = tags.map((tag) => {
    const checked = tag === "general" || (selectedTags || []).includes(tag);
    return '<label class="tag-choice"><input type="checkbox" name="tag" value="' + escapeHtml(tag) + '"' +
      (checked ? " checked" : "") + (tag === "general" ? " disabled" : "") + '> <span>' +
      escapeHtml(tagLabel(tag)) + (tag === "general" ? " · Always included" : "") + '</span></label>';
  }).join("");
  preferencesDialog.showModal();
}

function openEvent(item) {
  document.querySelector("#eventTitle").textContent = item.title || "Campus announcement";
  document.querySelector("#eventTags").innerHTML = tagsMarkup(item);
  document.querySelector("#eventDescription").textContent = item.details || item.body || "No additional description provided.";
  const metadata = [
    ["Date", item.eventDate || item.date || item.day],
    ["Time", item.eventTime || item.time],
    ["When", !item.eventDate && !item.date && !item.day && !item.eventTime && !item.time ? item.displayLabel : ""],
    ["Location", item.location],
    ["Organizer", item.organizer],
    ["Priority", isUrgent(item) ? "Urgent" : ""],
  ];
  document.querySelector("#eventMetadata").innerHTML = metadata.filter(([, value]) => value)
    .map(([label, value]) => "<dt>" + label + "</dt><dd>" + escapeHtml(value) + "</dd>").join("");
  const link = document.querySelector("#eventLink");
  link.hidden = true;
  link.removeAttribute("href");
  try {
    const url = new URL(item.url || item.link);
    if (["https:", "http:"].includes(url.protocol)) {
      link.href = url.href;
      link.hidden = false;
    }
  } catch {
    // Only show valid web links supplied by the organizer.
  }
  eventDialog.showModal();
}

document.querySelector("#preferencesButton").addEventListener("click", openPreferences);
document.querySelector("#cancelPreferences").addEventListener("click", () => preferencesDialog.close());
document.querySelector("#preferencesForm").addEventListener("submit", (event) => {
  event.preventDefault();
  selectedTags = ["general", ...new FormData(event.currentTarget).getAll("tag")];
  let message = "Preferences saved on this browser.";
  try {
    localStorage.setItem(preferencesKey, JSON.stringify(selectedTags));
  } catch {
    message = "Preferences applied for now. This browser could not save them for next time.";
  }
  personalizedBoard.checked = true;
  preferencesDialog.close();
  renderBoard();
  document.querySelector("#preferencesStatus").textContent = message;
  window.dispatchEvent(new CustomEvent("campus-preferences-changed", { detail: selectedTags }));
});
personalizedBoard.addEventListener("change", renderBoard);
boardList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-event-index]");
  if (button) openEvent(getBoardItems()[Number(button.dataset.eventIndex)]);
});

const today = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
}).format(new Date());

dateLabel.textContent = today;
heading.textContent = GREENSBURG.name;

function round(value) {
  return Math.round(Number(value));
}

function formatTime(value) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatHour(value) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
  }).format(new Date(value));
}

function describeWeather(code) {
  return weatherCodeText[code] || "Current conditions";
}

function getBoardItems() {
  const items = campusBoard[activeBoard] || [];
  if (!personalizedBoard.checked) return items;
  return items.filter((item) => getItemTags(item).some((tag) => tag === "general" || selectedTags?.includes(tag)));
}

function normalizeValue(value) {
  return String(value || "").trim().toLowerCase();
}

function normalizeSlug(value) {
  return normalizeValue(value).replace(/[_\s]+/g, "-");
}

// Accepts simple Sheet words like today, week, past, or auto.
function normalizeBoardName(value) {
  const boardName = normalizeSlug(value);
  const boardMap = {
    auto: "auto",
    today: "daily",
    daily: "daily",
    day: "daily",
    week: "weekly",
    weekly: "weekly",
    upcoming: "weekly",
    past: "archive",
    archive: "archive",
    archived: "archive",
  };

  return boardMap[boardName] || boardName;
}

// Turns a Sheet date into a local JavaScript date.
function parseEventDate(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;

  const isoMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }

  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function daysFromToday(date) {
  if (!date) return null;
  return Math.round((date.getTime() - startOfToday().getTime()) / 86400000);
}

// Decides whether auto rows belong in Today, Week, or Past.
function boardFromDate(date) {
  const offset = daysFromToday(date);
  if (offset === null) return "daily";
  if (offset < 0) return "archive";
  if (offset === 0) return "daily";
  if (offset <= 7) return "weekly";
  return "weekly";
}

function formatShortDate(date) {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(date);
}

function formatWeekdayDate(date) {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "numeric",
    day: "numeric",
  }).format(date);
}

// Only approved or published rows are shown to students.
function isVisibleStatus(value) {
  const status = normalizeSlug(value);
  if (!status) return false;
  return ["approved", "approve", "published", "publish", "live", "yes"].includes(status);
}

// Urgent rows get pinned higher and show the urgent banner.
function isUrgent(item) {
  return ["urgent", "high", "important", "alert", "closure", "closed", "cancelled", "cancellation"].includes(normalizeSlug(item.priority));
}

// Creates a short weather message based on the live forecast.
function createWeatherNote(weather) {
  const current = weather.current;
  const rain = weather.daily.precipitation_probability_max[0];
  const high = weather.daily.temperature_2m_max[0];

  if (rain >= 55) return "Rain is likely today. Keep indoor backup plans ready.";
  if (current.wind_speed_10m >= 18) return "Breezy around campus. Secure papers and signs.";
  if (high >= 82) return "Warm day ahead. Hydrate between classes.";
  if (high <= 45) return "Cold campus day. Dress in layers.";
  return "Good day for moving around campus between events.";
}

// Writes weather values into the visible weather cards.
function renderWeather(weather, isFallback = false) {
  const current = weather.current;
  const daily = weather.daily;
  const condition = describeWeather(current.weather_code);
  const high = round(daily.temperature_2m_max[0]);
  const low = round(daily.temperature_2m_min[0]);
  const rain = round(daily.precipitation_probability_max[0]);

  currentTemp.textContent = `${round(current.temperature_2m)}°`;
  conditionLabel.textContent = condition;
  weatherNote.textContent = isFallback ? "Showing saved demo weather until live data loads." : createWeatherNote(weather);
  weatherSource.textContent = isFallback ? "Backup weather" : "Live weather";
  rainMetric.textContent = `${rain}%`;
  windMetric.textContent = `${round(current.wind_speed_10m)} mph`;
  sunsetMetric.textContent = formatTime(daily.sunset[0]);
  highLowMetric.textContent = `${high}° / ${low}°`;

  // API timestamps share campus local time. Compare those strings directly so
  // a viewer in another time zone still sees the correct forecast hours.
  const currentHour = weather.current.time?.slice(0, 13);
  const firstHour = currentHour
    ? weather.hourly.time.findIndex((time) => time.slice(0, 13) >= currentHour)
    : 0;
  const forecastTimes = firstHour < 0 ? [] : weather.hourly.time.slice(firstHour, firstHour + 8);
  forecastStrip.innerHTML = forecastTimes
    .map((time, offset) => {
      const index = firstHour + offset;
      const temp = round(weather.hourly.temperature_2m[index]);
      const rainChance = round(weather.hourly.precipitation_probability[index]);
      const label = offset === 0 && currentHour === time.slice(0, 13) ? "Now" : formatHour(time);
      return `
        <article class="forecast-card">
          <span>${escapeHtml(label)}</span>
          <strong>${temp}°</strong>
          <small>${rainChance}% rain</small>
        </article>
      `;
    })
    .join("");
}

// Writes the current announcement tab into the page.
function renderBoard() {
  const items = getBoardItems();

  updatedLabel.textContent = lastBoardCheck
    ? (boardIsLive ? "Last checked " : "Saved announcements · last checked ") + checkedLabel(lastBoardCheck)
    : "Sample announcements · no live check yet";
  boardCount.textContent = items.length;
  document.querySelector("#preferencesStatus").textContent = personalizedBoard.checked
    ? "Showing your interests and General updates." : "Showing all announcements.";

  if (items.length === 0) {
    renderUrgentBanner();
    boardList.innerHTML = `
      <article class="event-card empty-card">
        <span class="event-time">--</span>
        <div>
          <strong>No announcements showing</strong>
          <p>No posts match this view. Uncheck “My interests + General” to browse all announcements.</p>
        </div>
      </article>
    `;
    return;
  }

  renderUrgentBanner();
  boardList.innerHTML = items
    .map(
      (item, index) => {
        const urgent = isUrgent(item);
        const label = item.displayLabel || item.time || item.day || item.date || "--";
        return `
        <button type="button" class="event-card ${urgent ? "urgent-card" : ""}" data-event-index="${index}" aria-haspopup="dialog">
          <span class="event-time">${escapeHtml(label)}</span>
          <div>
            <div class="event-title-row">
              <strong>${escapeHtml(item.title)}</strong>
              <span class="tag-row">
                ${urgent ? "<em class=\"urgent-badge\">Urgent</em>" : ""}
                ${tagsMarkup(item)}
              </span>
            </div>
            <p class="event-summary">${escapeHtml(item.body)}</p><span class="details-hint">View details →</span>
          </div>
        </button>
      `;
      },
    )
    .join("");
}

// Urgent notices are independent of the selected tab and browsing filter.
function renderUrgentBanner() {
  const seen = new Set();
  urgentItems = [...campusBoard.daily || [], ...campusBoard.weekly || []].filter((item) => {
    if (!isUrgent(item)) return false;
    const tags = getItemTags(item);
    if (selectedTags !== null && !tags.some((tag) => tag === "general" || selectedTags.includes(tag))) return false;
    const eventDate = parseEventDate(item.eventDate || item.date);
    if (eventDate && eventDate < startOfToday()) return false;
    const expiration = Date.parse(item.expiresAt);
    if (Number.isFinite(expiration) && expiration <= Date.now()) return false;
    const key = item.id || JSON.stringify([item.title, item.body, item.eventDate, item.eventTime]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  urgentBanner.hidden = urgentItems.length === 0;
  document.querySelector("#urgentFreshness").textContent = boardIsLive
    ? "Last checked " + checkedLabel(lastBoardCheck)
    : lastBoardCheck ? "Saved notices · last checked " + checkedLabel(lastBoardCheck) : "Sample notices";
  urgentBannerText.innerHTML = urgentItems.map((item, index) =>
    '<button type="button" class="urgent-notice" data-urgent-index="' + index + '" aria-haspopup="dialog">' +
    escapeHtml(item.title) + '<span>View details →</span></button>').join("");
}

urgentBannerText.addEventListener("click", (event) => {
  const button = event.target.closest("[data-urgent-index]");
  if (button) openEvent(urgentItems[Number(button.dataset.urgentIndex)]);
});

// Reads a published Google Sheet CSV feed.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      field += '"';
      index += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      row.push(field);
      field = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((items) => items.some((item) => item.trim()));
}

// Converts Sheet rows into the three board tabs used by the app.
function boardFromRows(rows) {
  const [headerRow = [], ...dataRows] = rows;
  if (!headerRow.map(normalizeSlug).includes("title")) throw new Error("Invalid announcement feed");
  const headers = headerRow.map((header) => normalizeSlug(header));
  const board = {
    updatedLabel: `Updated ${new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date())}`,
    daily: [],
    weekly: [],
    archive: [],
  };

  dataRows.forEach((row) => {
    const record = Object.fromEntries(headers.map((header, index) => [header, row[index]?.trim() || ""]));
    const rowType = normalizeSlug(record.type);
    // A meta row updates the small updated text instead of making a card.
    if (rowType === "meta" || rowType === "metadata") {
      const updatedText = record.updated || record.lastupdated || record["last-updated"] || record.body || record.title;
      if (updatedText) board.updatedLabel = updatedText;
      return;
    }

    const eventDate = parseEventDate(record.date || record["event-date"]);
    const requestedBoard = normalizeBoardName(record.board);
    const boardName = requestedBoard && requestedBoard !== "auto" ? requestedBoard : boardFromDate(eventDate);
    const status = record.status;
    if (!["daily", "weekly", "archive"].includes(boardName)) return;
    if (!isVisibleStatus(status) || !record.title) return;

    const labelKey = boardName === "daily" ? "time" : boardName === "weekly" ? "day" : "date";
    const displayLabel = record.label
      || record[labelKey]
      || (boardName === "weekly" ? formatWeekdayDate(eventDate) : formatShortDate(eventDate))
      || "--";

    board[boardName].push({
      [labelKey]: record.label,
      displayLabel,
      title: record.title,
      body: record.body,
      category: normalizeSlug(record.category),
      tags: record.tags || record.category || record.tag,
      details: record.details || record.description,
      eventDate: record.date || record["event-date"],
      eventTime: record.time || (boardName === "daily" ? record.label : "") || "",
      location: record.location,
      organizer: record.organizer || record["submitted-by"],
      url: record.url || record.link,
      tag: record.tag,
      priority: record.priority,
      expiresAt: record["expires-at"] || record.expires,
      sortDate: eventDate ? eventDate.getTime() : 0,
    });
  });

  ["daily", "weekly", "archive"].forEach((key) => {
    board[key].sort((a, b) => Number(isUrgent(b)) - Number(isUrgent(a)) || a.sortDate - b.sortDate || a.displayLabel.localeCompare(b.displayLabel));
  });

  return board;
}

async function loadAnnouncementFeed() {
  if (!feedUrl) {
    feedStatus.textContent = "Sample posts";
    renderBoard();
    return false;
  }

  try {
    const text = await fetchUpdate(feedUrl);
    const nextBoard = new URL(feedUrl, location.href).pathname.toLowerCase().endsWith(".json")
      ? JSON.parse(text) : boardFromRows(parseCsv(text));
    if (!validBoard(nextBoard)) throw new Error("Invalid announcement feed");
    // An empty successful feed replaces older posts, including urgent notices.
    campusBoard = removeUntitledPosts(nextBoard);
    lastBoardCheck = new Date().toISOString();
    boardIsLive = true;
    try {
      localStorage.setItem(savedBoardKey, JSON.stringify({ feedUrl, board: campusBoard, checkedAt: lastBoardCheck }));
    } catch {
      // Keep successfully loaded data in memory if storage is full or unavailable.
    }
    feedStatus.textContent = "Live updates";
  } catch {
    boardIsLive = false;
    feedStatus.textContent = lastBoardCheck ? "Saved posts" : "Sample posts";
  }
  renderBoard();
  return boardIsLive;
}

async function loadWeather() {
  // Show backup weather first so the screen never looks empty.
  if (!currentWeather) renderWeather(fallbackWeather, true);

  const params = new URLSearchParams({
    latitude: GREENSBURG.latitude,
    longitude: GREENSBURG.longitude,
    current: "temperature_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation",
    hourly: "temperature_2m,precipitation_probability,weather_code",
    daily: "temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
    temperature_unit: "fahrenheit",
    wind_speed_unit: "mph",
    precipitation_unit: "inch",
    forecast_days: "7",
    timezone: "America/New_York",
  });

  try {
    const weather = JSON.parse(await fetchUpdate(`https://api.open-meteo.com/v1/forecast?${params}`));
    renderWeather(weather);
    currentWeather = weather;
    lastWeatherCheck = new Date().toISOString();
    document.querySelector("#weatherChecked").textContent = "Last checked " + checkedLabel(lastWeatherCheck);
    return true;
  } catch {
    renderWeather(currentWeather || fallbackWeather, !currentWeather);
    weatherSource.textContent = currentWeather ? "Previous weather" : "Sample weather";
    document.querySelector("#weatherChecked").textContent = lastWeatherCheck
      ? "Update unavailable · last checked " + checkedLabel(lastWeatherCheck)
      : "Live weather unavailable · showing sample data";
    return false;
  }
}

document.querySelectorAll(".tab").forEach((button) => {
  // The tab buttons switch between Today, Week, and Past announcements.
  button.addEventListener("click", () => {
    activeBoard = button.dataset.board;
    document.querySelectorAll(".tab").forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-selected", String(isActive));
    });
    renderBoard();
  });
});

async function refreshAll() {
  if (refreshing) return;
  refreshing = true;
  refreshButton.disabled = true;
  refreshButton.setAttribute("aria-busy", "true");
  const status = document.querySelector("#refreshStatus");
  status.textContent = "Checking announcements and weather…";
  try {
    const [announcements, weather] = await Promise.all([loadAnnouncementFeed(), loadWeather()]);
    status.textContent = announcements && weather ? "Announcements and weather are up to date."
      : !feedUrl ? "Announcement feed is not configured. " + (weather ? "Weather updated." : "Weather update unavailable.")
      : "Some updates are unavailable. Check the saved-data labels below.";
  } finally {
    refreshing = false;
    refreshButton.disabled = false;
    refreshButton.setAttribute("aria-busy", "false");
  }
}

refreshButton.addEventListener("click", refreshAll);

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  // The service worker helps the phone keep app files available.
  navigator.serviceWorker.register("sw.js");
}

renderBoard();
refreshAll();
