/* =========================================================
   FairQuest — main page scripts
   © 2026 FairQuest. All rights reserved.
   ========================================================= */

/* ─────────────────────────────────────────────────────────
   EASY-EDIT SETTINGS
   ───────────────────────────────────────────────────────── */

// Fair of the Month: shows in the big picture box at the top.
// If none is active, a default "Browse all fairs" card shows instead.
const FAIRS_OF_THE_MONTH = [
  {
    id:        1234,   // Melbourne, FL
    name:      "Space Coast Renaissance Fair",
    image:     "https://img1.wsimg.com/isteam/ip/20568be1-5ab3-4f2e-89f9-a8fdccc56160/blob-28ca93d.png/:/rs=w:518,h:400,cg:true,m/cr=w:518,h:400/qt=q:95",
    showFrom:  "2026-12-29",
    showUntil: "2027-01-31"
  },
  {
    id:        1018,   // Sarasota
    name:      "Sarasota Medieval Fair",
    image:     "https://www.sarasotamedievalfair.com/_wss/clients/270/assets/c270_homepage_slideshow/20250728105204691.jpeg",
    showFrom:  "2026-11-24",
    showUntil: "2026-12-07"
  },
  {
    id:        990,    // Orlando
    name:      "Orlando Renaissance Festival",
    image:     "https://www.orlandorenaissancefestival.com/uploads/1/3/2/1/132145859/published/untitled-72-x-25-in-1.png?1772808545",
    showFrom:  "2026-12-04",
    showUntil: "2026-12-21"
  }
];

// Event ads: show above "Fairs near you" until the end date.
const EVENT_ADS = [
  {
    title:   "Pirates in Neverland",
    details: "Aug 8, 2026 · 7pm–Midnight · 21+ event. Cash bar, vendor market, costume contest, onsite camping.",
    image:   "/images/ads/pirates_neverland.jpg",
    link:    "https://centralmorenfest.net",
    endsAt:  "2026-08-09T00:00:00-05:00"
  }
];

// Christmas: logo swap + idle snow.
const XMAS_FROM  = "2026-12-04";
const XMAS_UNTIL = "2026-12-27";
const XMAS_LOGO  = "/images/FQchrismas.jpg";
const XMAS_IDLE_MS = 1000;

// App testing popup: set to true to show it on page load.
const TEST_INVITE_ON = false;

// Feedback page tag
const PAGE_ID   = 'home';
const PAGE_NAME = 'Home';

/* ───────────────────────────────────────────────────────── */

const supabaseClient = window.supabase.createClient(
  'https://awtbjuiqgtdydsqzimul.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF3dGJqdWlxZ3RkeWRzcXppbXVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDE0OTY4MDgsImV4cCI6MjA1NzA3MjgwOH0.ES0B3O_M0dHaMHMutpkXvThMVMwIUxPqL1cvM1J2kUQ'
);

const $ = (id) => document.getElementById(id);

// Escape text before putting it into HTML (stops broken layouts and script injection).
function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function safeUrl(u) {
  try {
    const url = new URL(u, location.origin);
    return (url.protocol === "http:" || url.protocol === "https:") ? url.href : "";
  } catch { return ""; }
}
function openModal(id)  { $(id)?.classList.add('open'); }
function closeModal(id) { $(id)?.classList.remove('open'); }

/* ── Toolbar dropdowns + phone menu ── */
(function setupToolbar() {
  const nav = $('topNav');
  const items = nav.querySelectorAll('.nav-item');

  const closeAll = () => items.forEach(i => {
    i.classList.remove('open');
    i.querySelector('.nav-trigger').setAttribute('aria-expanded', 'false');
  });

  items.forEach(item => {
    const trigger = item.querySelector('.nav-trigger');
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const wasOpen = item.classList.contains('open');
      closeAll();
      if (!wasOpen) { item.classList.add('open'); trigger.setAttribute('aria-expanded', 'true'); }
    });
  });

  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) closeAll(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });

  const burger = $('burger');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    burger.textContent = open ? '✕' : '☰';
  });
})();

/* ── Clicks on links that need login, feedback, or social ── */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-dest], [data-action]');
  if (!el) return;
  if (el.dataset.dest) { e.preventDefault(); requireLoginAndRedirect(el.dataset.dest); return; }
  if (el.dataset.action === 'feedback') { e.preventDefault(); openFeedbackModal(); return; }
  if (el.dataset.action === 'social')   { e.preventDefault(); openSocial(); return; }
});

async function requireLoginAndRedirect(destination) {
  const { data: sessionData } = await supabaseClient.auth.getSession();
  if (sessionData?.session?.user) {
    window.location.href = destination;
  } else {
    alert('🔒 Please log in or sign up first!');
    window.location.href = '/user_login.html?redirect=' + encodeURIComponent(destination);
  }
}

/* ── Account area in the toolbar ── */
function updateMenuBar(sessionData) {
  const menuRight = $('menuRight');
  if (!menuRight) return;
  const user = sessionData?.session?.user;

  if (!user) {
    menuRight.innerHTML = `
      <span class="nav-email" id="menuEmail"></span>
      <a class="btn" href="/user_login.html">Sign in</a>
      <a class="btn primary" href="/user_login.html">Join free</a>`;
    return;
  }

  menuRight.innerHTML = `
    <span class="nav-email" id="menuEmail" title="${esc(user.email)}">${esc(user.email)}</span>
    <a class="btn" href="/profile/index.html">👤 Profile</a>
    <a class="btn" href="#" id="logoutBtn">Log out</a>`;
  $('logoutBtn').addEventListener('click', (e) => { e.preventDefault(); logout(); });
}

async function logout() {
  await supabaseClient.auth.signOut();
  window.location.href = '/';
}

/* ── Social (full plan only) ── */
async function openSocial() {
  const { data: sessionData } = await supabaseClient.auth.getSession();
  const user = sessionData?.session?.user;
  if (!user) {
    alert('🔒 Please log in to access Social.');
    window.location.href = '/user_login.html?redirect=/social/index.html';
    return;
  }
  const { data, error } = await supabaseClient
    .from('app_users')
    .select('username, first_name, last_name')
    .eq('id', user.id)
    .maybeSingle();

  if (error) {
    console.error('Social profile setup check error:', error);
    alert('Error checking your social profile setup.');
    return;
  }
  const complete = data?.username?.trim() && data?.first_name?.trim() && data?.last_name?.trim();
  window.location.href = complete ? '/social/index.html' : '/social/profile/profilesetup.html';
}

async function checkSocialAccess(sessionData) {
  const user = sessionData?.session?.user;
  if (!user) return;
  const { data, error } = await supabaseClient
    .from('app_users')
    .select('gh_plan_tier')
    .eq('id', user.id)
    .single();
  if (error) { console.error('Plan check error:', error); return; }
  if (data?.gh_plan_tier === 'full') $('socialButton')?.classList.remove('hidden');
}

/* ── Turn "Apply" links into "Portal" links once approved ── */
function setPortal(role, label, href) {
  document.querySelectorAll(`[data-role="${role}"]`).forEach(a => {
    a.textContent = label;
    a.href = href;
    delete a.dataset.dest;
  });
}

async function checkIfUserApplied(sessionData) {
  const user = sessionData?.session?.user;
  if (!user) return;

  const { data, error } = await supabaseClient.rpc('get_my_application_portal_flags');
  if (error) {
    console.error('Error checking application flags:', error);
  } else {
    if (data?.has_performer_approved) setPortal('performer', '🎭 Performer portal', '/vendor_performer/performer/index.html');
    if (data?.has_vendor_approved)    setPortal('vendor',    '🧺 Vendor portal',    '/vendor_performer/vendor/index.html');
  }

  // Artist List is only for testers (Apply as artist stays open to everyone)
  const { data: userRow } = await supabaseClient
    .from('app_users')
    .select('artist_test')
    .eq('id', user.id)
    .maybeSingle();
  if (userRow?.artist_test) $('artistListButton')?.classList.remove('hidden');

  const { data: artistRow } = await supabaseClient
    .from('ar_artist')
    .select('artist_id, setup_completed')
    .eq('user_id', user.id)
    .maybeSingle();
  if (artistRow) {
    setPortal('artist', '🎨 Artist portal', artistRow.setup_completed
      ? `/artist/artist_profile.html?id=${encodeURIComponent(artistRow.artist_id)}`
      : '/artist/artist_setup.html');
  }
}

/* ── Fair of the Month (hero picture) ── */
(function fairOfTheMonth() {
  const now = new Date();
  const f = FAIRS_OF_THE_MONTH.find(x =>
    x.id && now >= new Date(x.showFrom + "T00:00:00") && now <= new Date(x.showUntil + "T23:59:59"));
  if (!f) return; // keep the default "Browse all fairs" card

  const box = $('featureArt');
  box.href = "/fairs/fair_detail.html?id=" + encodeURIComponent(f.id);
  box.innerHTML =
    `<span class="caption"><small>🏰 Fair of the Month</small><b>${esc(f.name)}</b><small>Tap to view this fair →</small></span>` +
    (f.image ? `<img src="${esc(safeUrl(f.image))}" alt="${esc(f.name)}" loading="lazy" />` : '<span class="art-fill"></span>');
})();

/* ── Event ad ── */
(function eventAd() {
  const now = new Date();
  const ad = EVENT_ADS.find(a => now < new Date(a.endsAt));
  if (!ad) return;

  $('eventAdSlot').innerHTML = `
    <div class="panel event-ad" id="eventAdCard">
      <img src="${esc(ad.image)}" alt="${esc(ad.title)} poster" id="eventAdImg" />
      <div>
        <h3>${esc(ad.title)}</h3>
        <p>${esc(ad.details)}</p>
        <a class="btn ink primary sm" href="${esc(safeUrl(ad.link))}" target="_blank" rel="noopener">See details →</a>
      </div>
    </div>`;
  const modal = $('adImageModal');
  modal.innerHTML = `<img src="${esc(ad.image)}" alt="${esc(ad.title)} full poster" />`;
  $('eventAdImg').addEventListener('click', () => openModal('adImageModal'));
  modal.addEventListener('click', () => closeModal('adImageModal'));
})();

/* ── Fairs near you ── */
function formatNearbyFairDate(dateStr) {
  if (!dateStr) return "";
  const parts = String(dateStr).split("-");
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  return `${month}-${day}-${year.slice(-2)}`;
}

async function reverseGeocodeCityState(lat, lon) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`;
    const res = await fetch(url, { headers: { "Accept": "application/json" } });
    if (!res.ok) return null;
    const a = (await res.json()).address || {};
    const city = a.city || a.town || a.village || a.hamlet || a.county || null;
    const state = a.state_code || (a.state ? String(a.state).slice(0, 2).toUpperCase() : null);
    return (city && state) ? `${city}, ${state}` : null;
  } catch (e) {
    console.warn("reverseGeocodeCityState failed:", e);
    return null;
  }
}

async function geocodeManual({ zip, city, state }) {
  const q = zip
    ? `postalcode=${encodeURIComponent(zip)}`
    : `q=${encodeURIComponent(`${city}, ${state}`)}`;
  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=us&${q}&limit=1`,
    { headers: { "Accept": "application/json" } });
  if (!res.ok) throw new Error("Location lookup failed");
  const json = await res.json();
  if (!json || !json[0]) throw new Error("Location not found");
  return { lat: Number(json[0].lat), lon: Number(json[0].lon) };
}

const nearby = { lat: null, lon: null };
const DEFAULT_RADIUS = 50;

function renderFairRow(f) {
  const miles = Math.round(f.distance_miles);
  const start = formatNearbyFairDate(f.start_date);
  const end = formatNearbyFairDate(f.end_date);
  const dates = (start && end) ? `${start} – ${end}` : "";
  return `
    <a class="fair-row" href="/fairs/fair_detail.html?id=${encodeURIComponent(f.id)}">
      <div>
        <b>${esc(f.name)}</b>
        <small>${esc(f.city)}, ${esc(f.state)}${dates ? ` · ${esc(dates)}` : ""}</small>
      </div>
      <span class="dist">${miles} mi →</span>
    </a>`;
}

function renderNearby(fairs, radius) {
  const msg = $('nearbyFairsMessage');
  const results = $('nearbyFairsResults');
  results.innerHTML = "";

  if (!fairs || fairs.length === 0) {
    msg.textContent = `No fairs found within ${radius} miles. Try a bigger distance.`;
    return;
  }
  msg.textContent = `Showing fairs within ${radius} miles:`;
  results.innerHTML = fairs.slice(0, 3).map(renderFairRow).join("");

  if (fairs.length > 3) {
    const more = document.createElement("button");
    more.className = "btn ink primary show-more";
    more.type = "button";
    more.textContent = `Show more (${fairs.length - 3} more)`;
    more.addEventListener("click", () => { results.innerHTML = fairs.map(renderFairRow).join(""); });
    results.after(more);
    // remove the button again on the next search
    renderNearby._moreBtn?.remove();
    renderNearby._moreBtn = more;
  } else {
    renderNearby._moreBtn?.remove();
  }
}

async function fetchNearby(lat, lon, radius) {
  $('nearbyFairsMessage').textContent = "Searching nearby fairs…";
  try {
    const { data, error } = await supabaseClient.rpc("app_get_nearby_fairs", {
      p_lat: lat, p_lng: lon, p_radius_miles: radius
    });
    if (error) throw new Error(error.message);
    renderNearby(data, radius);
  } catch (e) {
    console.error(e);
    $('nearbyFairsResults').innerHTML = "";
    renderNearby._moreBtn?.remove();
    $('nearbyFairsMessage').textContent = "Unexpected error loading nearby fairs.";
  }
}

function showLocationForm(show) {
  const form = $('locationForm');
  if (show === undefined) show = form.classList.contains('hidden');
  form.classList.toggle('hidden', !show);
  if (show) $('zipInput').focus();
}

async function applyManualLocation() {
  const zip = $('zipInput').value.trim();
  const city = $('cityInput').value.trim();
  const state = $('stateInput').value.trim().toUpperCase();
  if (!zip && !(city && state)) { alert('Enter a ZIP code or City + State'); return; }

  showLocationForm(false);
  $('nearbyFairsMessage').textContent = "Location set. Searching nearby fairs…";
  try {
    const { lat, lon } = await geocodeManual({ zip, city, state });
    nearby.lat = lat; nearby.lon = lon;
    $('locationLabel').textContent = zip || `${city}, ${state}`;
    await fetchNearby(lat, lon, Number($('radiusSelect').value || DEFAULT_RADIUS));
  } catch (e) {
    console.error(e);
    nearby.lat = nearby.lon = null;
    $('nearbyFairsResults').innerHTML = "";
    renderNearby._moreBtn?.remove();
    $('locationLabel').textContent = "Location not found";
    $('nearbyFairsMessage').textContent = "Could not find that ZIP/city. Please try again.";
    showLocationForm(true);
  }
}

function loadNearbyFairs() {
  $('locationChip').addEventListener('click', () => showLocationForm());
  $('applyLocationBtn').addEventListener('click', applyManualLocation);
  ['zipInput', 'cityInput', 'stateInput'].forEach(id =>
    $(id).addEventListener('keydown', e => { if (e.key === 'Enter') applyManualLocation(); }));
  $('radiusSelect').addEventListener('change', () => {
    if (nearby.lat == null) return;
    fetchNearby(nearby.lat, nearby.lon, Number($('radiusSelect').value));
  });

  if (!("geolocation" in navigator)) {
    $('locationLabel').textContent = "Set location";
    $('nearbyFairsMessage').textContent = "Location isn't available. Enter a ZIP code or City + State.";
    showLocationForm(true);
    return;
  }

  $('nearbyFairsMessage').textContent = "Requesting your location…";
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      try {
        nearby.lat = pos.coords.latitude;
        nearby.lon = pos.coords.longitude;
        $('locationLabel').textContent = "Finding city…";
        const cityState = await reverseGeocodeCityState(nearby.lat, nearby.lon);
        $('locationLabel').textContent = cityState || `${nearby.lat.toFixed(3)}, ${nearby.lon.toFixed(3)}`;
        $('radiusSelect').value = String(DEFAULT_RADIUS);
        await fetchNearby(nearby.lat, nearby.lon, DEFAULT_RADIUS);
      } catch (e) {
        console.error(e);
        $('nearbyFairsMessage').textContent = "Unexpected error loading nearby fairs.";
      }
    },
    (err) => {
      console.warn("Geolocation error:", err);
      $('locationLabel').textContent = "Set location";
      $('nearbyFairsMessage').textContent = "Location is blocked. Enter a ZIP code or City + State.";
      showLocationForm(true);
    },
    { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
  );
}

/* ── Featured vendor / performer ── */
function renderSpotlightCard(cardId, item) {
  const card = $(cardId);
  if (!card) return;
  const detailUrl = `/vendor_performer/vp_detail.html?vpa_id=${encodeURIComponent(item.application_id)}`;
  const website = safeUrl(item.website);
  card.classList.remove('loading');
  card.innerHTML = `
    <div class="label">🎉 Featured vendor / performer</div>
    <a class="name" href="${detailUrl}">${esc(item.name)}</a>
    ${item.photo_url ? `<a href="${detailUrl}"><img src="${esc(safeUrl(item.photo_url))}" alt="${esc(item.name)}" loading="lazy" decoding="async" /></a>` : ""}
    <p>${esc(item.description)}</p>
    ${website ? `<a class="btn ink primary" href="${esc(website)}" target="_blank" rel="noopener">🌐 Visit website</a>` : ""}`;
}

function hideSpotlight(cardId) {
  const card = $(cardId);
  if (card) card.classList.add('hidden');
}

async function loadSpotlights() {
  const { data: d1, error: e1 } = await supabaseClient.rpc("get_next_web_spotlight");
  const item1 = Array.isArray(d1) ? d1[0] : d1;
  if (e1 || !item1) {
    if (e1) console.error("Spotlight card 1 error:", e1);
    hideSpotlight("spotlightCard1"); hideSpotlight("spotlightCard2");
    return;
  }
  renderSpotlightCard("spotlightCard1", item1);

  const { data: d2, error: e2 } = await supabaseClient.rpc("get_next_web_spotlight", { exclude_id: item1.id });
  const item2 = Array.isArray(d2) ? d2[0] : d2;
  if (e2) console.error("Spotlight card 2 error:", e2);
  if (item2) renderSpotlightCard("spotlightCard2", item2);
  else hideSpotlight("spotlightCard2");
}

/* ── Password reset / first login ── */
if (location.hash.includes('access_token=') && location.hash.includes('type=recovery')) {
  openModal('resetPasswordModal');
}
if (location.hash.includes('access_token') && location.hash.includes('type=signup')) {
  openModal('resetPromptModal');
}

$('submitPasswordBtn').addEventListener('click', async () => {
  const password = $('newPassword').value.trim();
  const confirm = $('confirmPassword').value.trim();
  if (password.length < 6) { alert('Password must be at least 6 characters.'); return; }
  if (password !== confirm) { alert('Passwords do not match.'); return; }
  const { error } = await supabaseClient.auth.updateUser({ password });
  if (error) { alert('Error: ' + error.message); return; }
  alert('Password updated successfully!');
  closeModal('resetPasswordModal');
});

document.querySelectorAll('[data-toggle-pw]').forEach(btn => btn.addEventListener('click', () => {
  const input = $(btn.dataset.togglePw);
  input.type = input.type === 'password' ? 'text' : 'password';
}));

$('closeResetPromptBtn').addEventListener('click', () => {
  closeModal('resetPromptModal');
  location.hash = '';
  setTimeout(() => location.reload(), 200);
});

/* ── App testing invite ── */
if (TEST_INVITE_ON) openModal('testInviteModal');
$('closeTestInviteBtn').addEventListener('click', () => closeModal('testInviteModal'));

/* ── Feedback ── */
async function openFeedbackModal() {
  const anon = $('fbAnonFields');
  try {
    const { data: s } = await supabaseClient.auth.getSession();
    anon.style.display = s?.session?.user ? 'none' : 'block';
  } catch { anon.style.display = 'block'; }
  $('fbMessage').value = '';
  $('fbStatus').style.display = 'none';
  openModal('feedbackModal');
}

async function submitFeedback() {
  const message = $('fbMessage').value.trim();
  if (!message) { alert('Please enter your feedback.'); return; }
  const status = $('fbStatus');
  status.style.display = 'none';

  let userId = null, userName = null, userEmail = null;
  try {
    const { data: s } = await supabaseClient.auth.getSession();
    const user = s?.session?.user;
    if (user) {
      userId = user.id;
      const { data: profile } = await supabaseClient
        .from('app_users')
        .select('first_name, last_name, email')
        .eq('id', user.id)
        .maybeSingle();
      userName  = profile ? ([profile.first_name, profile.last_name].filter(Boolean).join(' ') || null) : null;
      userEmail = profile?.email || user.email || null;
    } else {
      userName  = $('fbName').value.trim() || null;
      userEmail = $('fbEmail').value.trim() || null;
    }
  } catch {
    userName  = $('fbName')?.value.trim() || null;
    userEmail = $('fbEmail')?.value.trim() || null;
  }

  const { error } = await supabaseClient.from('web_feedback').insert({
    page_id: PAGE_ID, page_name: PAGE_NAME, message,
    user_id: userId, user_name: userName, user_email: userEmail
  });

  if (error) {
    console.error(error);
    status.textContent = '❌ Error sending feedback. Please try again.';
    status.style.color = '#f4a0a0';
    status.style.display = 'block';
    return;
  }
  status.textContent = '✅ Feedback sent! Thank you!';
  status.style.color = '#a0e0a0';
  status.style.display = 'block';
  setTimeout(() => closeModal('feedbackModal'), 2000);
}

$('fbSendBtn').addEventListener('click', submitFeedback);
$('fbCancelBtn').addEventListener('click', () => closeModal('feedbackModal'));
$('feedbackModal').addEventListener('click', function (e) { if (e.target === this) closeModal('feedbackModal'); });

/* ── Christmas: logo swap + idle snow ── */
(function christmasTheme() {
  const now = new Date();
  if (now < new Date(XMAS_FROM + "T00:00:00") || now > new Date(XMAS_UNTIL + "T23:59:59")) return;

  const logo = $("siteLogo");
  if (logo) logo.src = XMAS_LOGO;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:9998; opacity:0; transition:opacity 0.6s ease;";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, flakes = [], running = false, raf = null, idleTimer = null;
  const COUNT = window.innerWidth < 768 ? 35 : 80;

  const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
  const makeFlake = () => ({ x: Math.random() * W, y: Math.random() * H, r: 1.5 + Math.random() * 2.5, s: 0.6 + Math.random() * 1.2, d: Math.random() * Math.PI * 2 });
  const init = () => { resize(); flakes = Array.from({ length: COUNT }, makeFlake); };
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    flakes.forEach(f => {
      f.d += 0.01; f.y += f.s; f.x += Math.sin(f.d) * 0.6;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      ctx.moveTo(f.x, f.y); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    });
    ctx.fill();
    raf = requestAnimationFrame(draw);
  }
  const startSnow = () => { if (running) return; running = true; canvas.style.opacity = "1"; draw(); };
  const stopSnow = () => {
    if (!running) return;
    running = false; canvas.style.opacity = "0";
    setTimeout(() => { if (!running) { cancelAnimationFrame(raf); ctx.clearRect(0, 0, W, H); } }, 650);
  };
  const activity = () => { stopSnow(); clearTimeout(idleTimer); idleTimer = setTimeout(startSnow, XMAS_IDLE_MS); };

  init();
  window.addEventListener("resize", init);
  ["mousemove", "mousedown", "wheel", "scroll", "touchstart", "touchmove", "keydown"]
    .forEach(ev => window.addEventListener(ev, activity, { passive: true }));
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopSnow(); else activity(); });
  activity();
})();

/* ── Start ── */
supabaseClient.auth.getUser().then(({ data }) => {
  if (data?.user?.email) $('inviteEmail').textContent = `Set a password for: ${data.user.email}`;
});

supabaseClient.auth.getSession().then(({ data: sessionData }) => {
  updateMenuBar(sessionData);
  checkIfUserApplied(sessionData);
  checkSocialAccess(sessionData);
});

loadNearbyFairs();
loadSpotlights();
