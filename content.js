console.log("Content script loaded");

function normalizeTitle(title) {
  return title.replace(/\s*-\s*Netflix\s*$/i, "").trim();
}

let lastTitle = null;
let retryTimer = null;

async function tick() {
  const rawTitle = document.title;
  if (!rawTitle) return;

  const normalizedTitle = normalizeTitle(rawTitle);
  if (!normalizedTitle || normalizedTitle === lastTitle) return;

  lastTitle = normalizedTitle;
  clearTimeout(retryTimer);

  console.log("Detected title:", normalizedTitle);

  const rating = await fetchOmdbRating(normalizedTitle);
  if (rating) {
    injectBadge(rating);
  }
}

async function fetchOmdbRating(title) {
  try {
    const apiKey = "9fb26e25";
    const url = `https://www.omdbapi.com/?t=${encodeURIComponent(
      title
    )}&apikey=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.Response === "False") return null;
    return data.imdbRating;
  } catch {
    return null;
  }
}

function injectBadge(rating) {
  let anchor =
    document.querySelector('[data-uia="title-card-title"]')?.parentElement ||
    document.querySelector('[class*="videoMetadata--line"]') ||
    document.querySelector('[data-uia="maturity-rating"]')?.parentElement;

  if (!anchor) {
    retryTimer = setTimeout(() => injectBadge(rating), 300);
    return;
  }

  let badge = document.getElementById("netflix-rate-badge");

  if (!badge) {
    badge = document.createElement("span");
    badge.id = "netflix-rate-badge";
    badge.style.display = "inline-flex";
    badge.style.alignItems = "center";
    badge.style.marginLeft = "8px";
    badge.style.fontSize = "14px";
    badge.style.color = "#fff";
    badge.style.fontWeight = "600";
    badge.style.background = "rgba(0,0,0,0.6)";
    badge.style.padding = "4px 8px";
    badge.style.borderRadius = "6px";
  }

  if (badge.parentElement !== anchor) {
    anchor.appendChild(badge);
  }

  badge.textContent = `⭐ IMDb ${rating}`;
}

/* 🔑 THIS IS THE IMPORTANT PART */
setInterval(tick, 500);

/* Run once immediately */
tick();
