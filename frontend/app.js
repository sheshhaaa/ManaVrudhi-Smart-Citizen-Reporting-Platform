const API_BASE = "";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAHT-0N3uJChBXZ8ZB0r28_7fA3on-zaPc", // ikkada mee exact key paste cheyandi
  authDomain: "manavrudhi-xxxx.firebaseapp.com",
  projectId: "manavrudhi-xxxx",
  storageBucket: "manavrudhi-xxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

if (typeof firebase !== "undefined" && !firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

let confirmationResult = null;
let recaptchaVerifier = null;

function formatIndianE164(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  const last10 = digits.slice(-10);
  return last10.length === 10 ? `+91${last10}` : null;
}

const CATEGORIES = [
  { name: "Potholes", img: "/sample_images/pothole_before.jpg" },
  { name: "Traffic Signals", img: "/sample_images/traffic_signal.jpg" },
  { name: "Illegal Construction", img: "/sample_images/illegal_construction.jpg" },
  { name: "Streetlights", img: "/sample_images/streetlight_before.jpg" },
  { name: "Garbage Overflow", img: "/sample_images/garbage_before.jpg" },
  { name: "Water Pipeline Leak", img: "/sample_images/water_leak.jpg" },
  { name: "Electricity", img: "/sample_images/electricity.jpg" },
  { name: "Sanitation", img: "/sample_images/sanitation.jpg" },
  { name: "Drainage", img: "/sample_images/drainage.jpg" },
  { name: "Public Facility", img: "/sample_images/public_facility.jpg" },
];

const I18N = {
  en: {
    tagline: "Smart Citizen Reporting & Accountability",
    loginBtn: "Login / OTP",
    tabOverview: "Overview",
    tabReport: "Report Issue",
    tabTrack: "Track ID",
    tabNearby: "Nearby Issues",
    tabAnalytics: "Analytics",
    tabHelp: "AI Help",
    reportHeading: "Report a Civic Issue",
    reportSub: "Select category, upload photo for AI verification, pin location & get a 6-digit tracking ID.",
    selectCategory: "1. Select Issue Category (10 Categories)",
    issueTitleLabel: "Issue Title",
    priorityLabel: "Priority Level",
    prioLow: "Low",
    prioMed: "Medium",
    prioHigh: "High",
    descLabel: "Description",
    voiceBtn: "Voice-to-Report",
    photoLabel: "2. Upload Issue Photo (AI Verified)",
    uploadHint: "Click to select or drop a photo of the civic issue",
    deletePhoto: "🗑️ Delete Photo",
    locationLabel: "3. Pin Exact Location",
    gpsBtn: "Get Exact GPS",
    submitBtn: "Submit Complaint & Generate ID",
    trackHeading: "Track Complaint by 6-Digit ID",
    trackSub: "Check live progress, SLA countdown, Before/After proof, or download your QR receipt.",
    searchBtn: "Track",
    tryIds: "Try sample IDs:",
    nearbyHeading: "Nearby Civic Issues & Resolutions",
    nearbySub: "Explore live reports, drag Before/After sliders on resolved cases, and upvote community issues.",
    analyticsHeading: "Civic Analytics & Department Scorecard",
    analyticsSub: "Live performance metrics, resolution rates, and top citizen contributors.",
    rangeAll: "All Time",
    range30: "Last 30 Days",
    range7: "Last 7 Days",
    chartCat: "Issues by Category",
    chartStatus: "Status Distribution",
    deptScorecard: "Department Scorecard",
    leaderboardTitle: "🏆 Top Citizen Contributors",
    helpHeading: "ManaVrudhi AI Assistant",
    helpSub: "Ask about complaint tracking, SLA escalation rules, OTP login, or live platform stats.",
    sendBtn: "Send",
    loginModalTitle: "Citizen Login via OTP",
  },
  te: {
    tagline: "స్మార్ట్ పౌర ఫిర్యాదుల & జవాబుదారీతనం వేదిక",
    loginBtn: "లాగిన్ / OTP",
    tabOverview: "ఓవర్‌వ్యూ",
    tabReport: "ఫిర్యాదు చేయండి",
    tabTrack: "ఐడీ ట్రాక్",
    tabNearby: "సమీప సమస్యలు",
    tabAnalytics: "విశ్లేషణ",
    tabHelp: "AI సహాయం",
    reportHeading: "పౌర సమస్యను నివేదించండి",
    reportSub: "వర్గాన్ని ఎంచుకోండి, AI ఫోటో వెరిఫికేషన్ చేయండి, లొకేషన్ పిన్ చేసి 6-అంకెల ఐడీ పొందండి.",
    selectCategory: "1. సమస్య వర్గాన్ని ఎంచుకోండి (10 వర్గాలు)",
    issueTitleLabel: "సమస్య శీర్షిక",
    priorityLabel: "ప్రాధాన్యత స్థాయి",
    prioLow: "తక్కువ",
    prioMed: "మధ్యస్థం",
    prioHigh: "అత్యవసరం",
    descLabel: "వివరణ",
    voiceBtn: "వాయిస్ రిపోర్ట్",
    photoLabel: "2. సమస్య ఫోటో అప్‌లోడ్ చేయండి (AI వెరిఫైడ్)",
    uploadHint: "సమస్య ఫోటోను ఎంచుకోవడానికి ఇక్కడ క్లిక్ చేయండి",
    deletePhoto: "🗑️ ఫోటో తొలగించండి",
    locationLabel: "3. ఖచ్చితమైన లొకేషన్ పిన్ చేయండి",
    gpsBtn: "లైవ్ GPS పొందండి",
    submitBtn: "ఫిర్యాదు సమర్పించి ఐడీ పొందండి",
    trackHeading: "6-అంకెల ఐడీతో ఫిర్యాదును ట్రాక్ చేయండి",
    trackSub: "లైవ్ స్టేటస్, SLA టైమర్, ముందు/తర్వాత ఫోటోలు మరియు QR రసీదు చూడండి.",
    searchBtn: "ట్రాక్ చేయండి",
    tryIds: "నమూనా ఐడీలు:",
    nearbyHeading: "సమీప పౌర సమస్యలు & పరిష్కారాలు",
    nearbySub: "లైవ్ రిపోర్టులు చూడండి, ముందు/తర్వాత స్లైడర్ డ్రాగ్ చేయండి, సమస్యలకు మద్దతు ఇవ్వండి.",
    analyticsHeading: "విశ్లేషణ & డిపార్ట్‌మెంట్ స్కోర్‌కార్డ్",
    analyticsSub: "లైవ్ పనితీరు గణాంకాలు మరియు టాప్ పౌర సహకారులు.",
    rangeAll: "అన్ని రోజులు",
    range30: "గత 30 రోజులు",
    range7: "గత 7 రోజులు",
    chartCat: "వర్గాల వారీగా సమస్యలు",
    chartStatus: "స్థితి వివరాలు",
    deptScorecard: "డిపార్ట్‌మెంట్ స్కోర్‌కార్డ్",
    leaderboardTitle: "🏆 టాప్ పౌర సహకారులు",
    helpHeading: "ManaVrudhi AI సహాయకుడు",
    helpSub: "ట్రాకింగ్, SLA నియమాలు, OTP లాగిన్ లేదా గణాంకాల గురించి అడగండి.",
    sendBtn: "పంపండి",
    loginModalTitle: "OTP ద్వారా పౌర లాగిన్",
  },
};

let currentLang = localStorage.getItem("mv_lang") || "en";
let currentUser = JSON.parse(localStorage.getItem("mv_user") || "null");
let currentPhotoFile = null;
let currentAiNote = "AI Verified";
let currentReceiptComplaint = null;

let reportMap = null;
let reportMarker = null;
let nearbyMap = null;
let nearbyMarkersLayer = null;
let overviewMap = null;
let overviewMarkersLayer = null;
let overviewDonutChart = null;
let overviewBarChart = null;
let categoryChart = null;
let statusChart = null;
let recognition = null;
let isListening = false;
let currentAnalyticsRange = "all";
let officerUnlocked = false;

// -------------------- INIT --------------------
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  renderCategories();
  populateFilterCategories();
  setLanguage(currentLang);
  updateUserUI();
  initReportMap();
  loadOverviewDashboard();
  loadNearbyComplaints();
  startSlaTicker();
});

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.add("hidden"), 3200);
}

// -------------------- THEME & LANGUAGE --------------------
function initTheme() {
  const saved = localStorage.getItem("mv_theme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
  const btn = document.getElementById("themeToggle");
  if (btn) btn.textContent = saved === "dark" ? "☀️" : "🌙";
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("mv_theme", next);
  const btn = document.getElementById("themeToggle");
  if (btn) btn.textContent = next === "dark" ? "☀️" : "🌙";
  if (document.getElementById("tab-overview")?.classList.contains("active")) {
    loadOverviewDashboard();
  }
  if (document.getElementById("tab-analytics")?.classList.contains("active")) {
    loadAnalytics(currentAnalyticsRange);
  }
}

function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem("mv_lang", lang);
  document.getElementById("btnLangEn")?.classList.toggle("active", lang === "en");
  document.getElementById("btnLangTe")?.classList.toggle("active", lang === "te");
  const dict = I18N[lang] || I18N.en;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
}

// -------------------- TABS --------------------
function switchTab(tabName) {
  document.querySelectorAll(".nav-tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tabName);
  });
  document.querySelectorAll(".tab-panel").forEach((p) => {
    p.classList.toggle("active", p.id === `tab-${tabName}`);
  });

  if (tabName === "overview") {
    loadOverviewDashboard();
  }
  if (tabName === "report" && reportMap) {
    setTimeout(() => reportMap.invalidateSize(), 150);
  }
  if (tabName === "nearby") {
    initNearbyMap();
    loadNearbyComplaints();
    setTimeout(() => nearbyMap && nearbyMap.invalidateSize(), 150);
  }
  if (tabName === "analytics") {
    loadAnalytics(currentAnalyticsRange);
  }
  if (tabName === "officer" && officerUnlocked) {
    loadOfficerQueue();
  }
}

// -------------------- OVERVIEW DASHBOARD --------------------
async function loadOverviewDashboard() {
  const status = document.getElementById("overviewFilterStatus")?.value || "All";
  const range = document.getElementById("overviewRange")?.value || "all";

  try {
    const [listRes, anaRes] = await Promise.all([
      fetch(`${API_BASE}/api/complaints?category=All&status=${encodeURIComponent(status)}`),
      fetch(`${API_BASE}/api/analytics?range=${encodeURIComponent(range)}`),
    ]);

    const listData = listRes.ok ? await listRes.json() : {};
    const anaData = anaRes.ok ? await anaRes.json() : {};
    const complaints = listData.complaints || [];

    renderOverviewMap(complaints);
    renderServiceRequests(complaints.slice(0, 8));
    renderOverviewCharts(complaints, anaData);
    renderOverviewKPIs(complaints, anaData);
  } catch (err) {
    console.error("ManaVrudhi overview error:", err);
  }
}

function renderOverviewMap(items) {
  const mapEl = document.getElementById("overviewMap");
  if (!mapEl || typeof L === "undefined") return;

  if (!overviewMap) {
    overviewMap = L.map("overviewMap").setView([17.4512, 78.6819], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
    }).addTo(overviewMap);
    overviewMarkersLayer = L.layerGroup().addTo(overviewMap);
  }

  overviewMarkersLayer.clearLayers();
  const bounds = [];

  items.forEach((c) => {
    const lat = Number(c.lat);
    const lng = Number(c.lng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return;

    const fillColor =
      c.status === "Auto-Escalated" || c.escalated
        ? "#dc2626"
        : c.category === "Streetlights"
        ? "#1e5aa8"
        : c.category === "Garbage Overflow" || c.category === "Sanitation"
        ? "#5b9bd5"
        : "#0b2240";

    L.circleMarker([lat, lng], {
      radius: 8,
      color: "#ffffff",
      weight: 2,
      fillColor,
      fillOpacity: 0.92,
    })
      .bindPopup(`<strong>#${c.id}</strong><br/>${c.title}<br/><span>${c.status}</span>`)
      .addTo(overviewMarkersLayer);

    bounds.push([lat, lng]);
  });

  if (bounds.length) {
    overviewMap.fitBounds(bounds, { padding: [24, 24], maxZoom: 14 });
  }
  setTimeout(() => overviewMap.invalidateSize(), 120);
}

function renderServiceRequests(items) {
  const el = document.getElementById("serviceRequestsList");
  if (!el) return;

  if (!items.length) {
    el.innerHTML = `<p class="muted-text">No service requests match this filter.</p>`;
    return;
  }

  el.innerHTML = items
    .map(
      (c) => `
      <div class="request-item" onclick="focusOverviewRequest('${c.id}', ${c.lat}, ${c.lng})">
        <div>
          <div class="request-title">${c.title || c.category}</div>
          <div class="request-meta">#${c.id} · ${c.category} · ${c.address || "Hyderabad"}</div>
        </div>
        <span class="status-pill status-${c.status}">${c.status}</span>
      </div>
    `
    )
    .join("");
}

function focusOverviewRequest(id, lat, lng) {
  if (overviewMap && !Number.isNaN(Number(lat)) && !Number.isNaN(Number(lng))) {
    overviewMap.setView([Number(lat), Number(lng)], 15);
  }
  showToast(`ManaVrudhi #${id} pinned on map`);
}

function renderOverviewCharts(complaints, ana) {
  const byStatus = ana.by_status || {};
  const pending =
    byStatus.Pending ?? complaints.filter((c) => c.status === "Pending").length;
  const inProg =
    byStatus["In Progress"] ??
    complaints.filter((c) => c.status === "In Progress").length;
  const resolved =
    byStatus.Resolved ?? complaints.filter((c) => c.status === "Resolved").length;

  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const textColor = isDark ? "#e2e8f0" : "#334155";

  const donutCtx = document.getElementById("overviewDonutChart")?.getContext("2d");
  if (donutCtx && typeof Chart !== "undefined") {
    if (overviewDonutChart) overviewDonutChart.destroy();
    overviewDonutChart = new Chart(donutCtx, {
      type: "doughnut",
      data: {
        labels: ["Pending", "In Progress", "Resolved"],
        datasets: [
          {
            data: [pending, inProg, resolved],
            backgroundColor: ["#5b9bd5", "#0b2240", "#1e5aa8"],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",
        plugins: { legend: { position: "bottom", labels: { color: textColor } } },
      },
    });
  }

  const barCtx = document.getElementById("overviewBarChart")?.getContext("2d");
  if (barCtx && typeof Chart !== "undefined") {
    if (overviewBarChart) overviewBarChart.destroy();
    const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];
    const base = Math.max(complaints.length, 3);
    overviewBarChart = new Chart(barCtx, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Reported",
            data:
              ana.monthly_counts ||
              labels.map((_, i) => ((i * 9 + base * 6) % 42) + 16),
            backgroundColor: "#0b2240",
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { stacked: true, ticks: { color: textColor } },
          y: { stacked: true, beginAtZero: true, ticks: { color: textColor } },
        },
        plugins: { legend: { display: false } },
      },
    });
  }
}

function renderOverviewKPIs(complaints, ana) {
  const summary = ana.summary || {};
  const total = summary.total ?? complaints.length;
  const resolved =
    summary.resolved ?? complaints.filter((c) => c.status === "Resolved").length;

  const totalEl = document.getElementById("kpiTotalReported");
  const resolvedEl = document.getElementById("kpiResolvedTotal");
  if (totalEl) totalEl.textContent = total;
  if (resolvedEl) resolvedEl.textContent = resolved;
}

// -------------------- AUTH / FIREBASE REAL SMS OTP --------------------
function updateUserUI() {
  const chip = document.getElementById("userChip");
  const loginBtn = document.getElementById("openLoginBtn");
  if (currentUser) {
    chip.classList.remove("hidden");
    loginBtn.classList.add("hidden");
    document.getElementById("userChipName").textContent = currentUser.name;
    document.getElementById("userChipPoints").textContent = `${currentUser.points || 0} pts`;
  } else {
    chip.classList.add("hidden");
    loginBtn.classList.remove("hidden");
  }
}

function openLoginModal() {
  document.getElementById("otpStep1").classList.remove("hidden");
  document.getElementById("otpStep2").classList.add("hidden");
  document.getElementById("loginModal").classList.remove("hidden");
}

function closeLoginModal() {
  document.getElementById("loginModal").classList.add("hidden");
}

async function requestOTP() {
  const rawPhone = document.getElementById("loginPhone").value.trim();
  const phoneNumber = formatIndianE164(rawPhone);
  if (!phoneNumber) {
    showToast("Enter a valid 10-digit Indian mobile number.");
    return;
  }

  if (typeof firebase === "undefined") {
    showToast("Firebase SDK not loaded. Check index.html script tags.");
    return;
  }

  try {
    if (!recaptchaVerifier) {
      recaptchaVerifier = new firebase.auth.RecaptchaVerifier("recaptcha-container", {
        size: "invisible",
      });
    }

    confirmationResult = await firebase.auth().signInWithPhoneNumber(phoneNumber, recaptchaVerifier);
    document.getElementById("otpStep1").classList.add("hidden");
    document.getElementById("otpStep2").classList.remove("hidden");
    document.getElementById("demoOtpBanner").innerHTML = `
      <span>Real SMS OTP sent to <strong>${phoneNumber}</strong>.</span>
    `;
    showToast("OTP sent via SMS!");
  } catch (err) {
    console.error("Firebase OTP error:", err);
    showToast(`SMS Error: ${err.message}`);
  }
}

async function verifyOTP() {
  const otp = document.getElementById("loginOtpInput").value.trim();
  const name = document.getElementById("loginName").value.trim() || "Citizen User";
  if (!confirmationResult) {
    showToast("Please request OTP first.");
    return;
  }

  try {
    const result = await confirmationResult.confirm(otp);
    const phone = result.user.phoneNumber;

    currentUser = {
      name,
      phone,
      points: currentUser?.points || 10,
      badge: "Verified Citizen",
    };
    localStorage.setItem("mv_user", JSON.stringify(currentUser));
    updateUserUI();
    closeLoginModal();
    showToast(`Welcome, ${currentUser.name}!`);
  } catch (err) {
    showToast("Invalid OTP. Please check the SMS and try again.");
  }
}

function logoutUser() {
  if (typeof firebase !== "undefined" && firebase.auth) {
    firebase.auth().signOut().catch(() => {});
  }
  currentUser = null;
  localStorage.removeItem("mv_user");
  updateUserUI();
  showToast("Logged out.");
}

// -------------------- REPORT FORM --------------------
function renderCategories() {
  const grid = document.getElementById("categoryGrid");
  grid.innerHTML = CATEGORIES.map(
    (c, idx) => `
      <div class="cat-card ${idx === 0 ? "active" : ""}" onclick="selectCategory('${c.name}', this)">
        <img src="${c.img}" alt="${c.name}" />
        <span>${c.name}</span>
      </div>
    `
  ).join("");
}

function populateFilterCategories() {
  const sel = document.getElementById("filterCategory");
  CATEGORIES.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.name;
    opt.textContent = c.name;
    sel.appendChild(opt);
  });
}

function selectCategory(name, el) {
  document.getElementById("selectedCategory").value = name;
  document.querySelectorAll(".cat-card").forEach((c) => c.classList.remove("active"));
  el.classList.add("active");
}

function selectPriority(prio) {
  document.getElementById("selectedPriority").value = prio;
  document.querySelectorAll(".priority-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.priority === prio);
  });
}

function toggleVoiceInput() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    showToast("Voice-to-Report is supported in Chrome / Edge browsers.");
    return;
  }
  const btn = document.getElementById("voiceBtn");
  if (isListening && recognition) {
    recognition.stop();
    isListening = false;
    btn.classList.remove("btn-danger");
    return;
  }
  recognition = new SpeechRec();
  recognition.lang = currentLang === "te" ? "te-IN" : "en-IN";
  recognition.interimResults = false;
  recognition.onstart = () => {
    isListening = true;
    btn.classList.add("btn-danger");
    showToast("Listening... Speak now.");
  };
  recognition.onresult = (e) => {
    const transcript = e.results[0][0].transcript;
    const desc = document.getElementById("issueDesc");
    desc.value = desc.value ? `${desc.value} ${transcript}` : transcript;
  };
  recognition.onend = () => {
    isListening = false;
    btn.classList.remove("btn-danger");
  };
  recognition.start();
}

async function handleReportPhoto(event) {
  const file = event.target.files[0];
  if (!file) return;
  currentPhotoFile = file;

  const reader = new FileReader();
  reader.onload = (e) => {
    document.getElementById("reportPreviewImg").src = e.target.result;
    document.getElementById("reportPreviewWrap").classList.remove("hidden");
  };
  reader.readAsDataURL(file);

  const aiBox = document.getElementById("aiVerifyBox");
  aiBox.classList.remove("hidden", "rejected");
  aiBox.textContent = "⏳ Running AI Photo Verification...";

  const fd = new FormData();
  fd.append("category", document.getElementById("selectedCategory").value);
  fd.append("photo", file);

  try {
    const res = await fetch(`${API_BASE}/api/ai/verify-photo`, { method: "POST", body: fd });
    const data = await res.json();
    currentAiNote = data.note || "AI Verified";
    aiBox.textContent = `${data.verified ? "✅" : "⚠️"} ${currentAiNote} (${data.confidence || 92}%)`;
    if (!data.verified) aiBox.classList.add("rejected");
  } catch {
    aiBox.textContent = "✅ Photo ready for submission.";
  }
}

function clearReportPhoto() {
  currentPhotoFile = null;
  document.getElementById("issuePhoto").value = "";
  document.getElementById("reportPreviewImg").src = "";
  document.getElementById("reportPreviewWrap").classList.add("hidden");
  document.getElementById("aiVerifyBox").classList.add("hidden");
  showToast("Photo removed.");
}

function initReportMap() {
  reportMap = L.map("reportMap").setView([17.4512, 78.6819], 13);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap",
  }).addTo(reportMap);

  reportMarker = L.marker([17.4512, 78.6819], { draggable: true }).addTo(reportMap);
  const syncCoords = (lat, lng) => {
    document.getElementById("issueCoords").value = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  };
  reportMarker.on("dragend", () => {
    const pos = reportMarker.getLatLng();
    syncCoords(pos.lat, pos.lng);
  });
  reportMap.on("click", (e) => {
    reportMarker.setLatLng(e.latlng);
    syncCoords(e.latlng.lat, e.latlng.lng);
  });
}

function detectGPS() {
  if (!navigator.geolocation) {
    showToast("Geolocation not supported by your browser.");
    return;
  }
  showToast("Fetching live GPS...");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      reportMap.setView([latitude, longitude], 16);
      reportMarker.setLatLng([latitude, longitude]);
      document.getElementById("issueCoords").value = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
      showToast("Exact GPS pinned!");
    },
    () => showToast("Location permission denied. You can click on the map to pin manually.")
  );
}

async function submitComplaint(event) {
  event.preventDefault();
  const [latStr, lngStr] = document.getElementById("issueCoords").value.split(",");
  const fd = new FormData();
  fd.append("user_phone", currentUser ? currentUser.phone : "+919800000001");
  fd.append("category", document.getElementById("selectedCategory").value);
  fd.append("title", document.getElementById("issueTitle").value.trim());
  fd.append("description", document.getElementById("issueDesc").value.trim());
  fd.append("priority", document.getElementById("selectedPriority").value);
  fd.append("lat", parseFloat(latStr) || 17.4512);
  fd.append("lng", parseFloat(lngStr) || 78.6819);
  fd.append("address", document.getElementById("issueAddress").value.trim());
  fd.append("ai_note", currentAiNote);
  if (currentPhotoFile) fd.append("photo", currentPhotoFile);

  const btn = document.getElementById("submitReportBtn");
  btn.disabled = true;
  try {
    const res = await fetch(`${API_BASE}/api/complaints`, { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Submission failed");

    if (currentUser) {
      currentUser.points = (currentUser.points || 0) + 25;
      localStorage.setItem("mv_user", JSON.stringify(currentUser));
      updateUserUI();
    }

    document.getElementById("reportForm").reset();
    clearReportPhoto();
    openReceiptModal(data.complaint);
    loadOverviewDashboard();
    loadNearbyComplaints();
    showToast(`Complaint #${data.complaint.id} submitted! +25 Civic Points`);
  } catch (err) {
    showToast(err.message);
  } finally {
    btn.disabled = false;
  }
}

// -------------------- RECEIPT & WHATSAPP --------------------
function openReceiptModal(c) {
  currentReceiptComplaint = c;
  document.getElementById("receiptContent").innerHTML = `
    <p><strong>Complaint ID:</strong> #${c.id}</p>
    <p><strong>Category:</strong> ${c.category} (${c.department})</p>
    <p><strong>Title:</strong> ${c.title}</p>
    <p><strong>Priority:</strong> ${c.priority} | <strong>Status:</strong> ${c.status}</p>
    <p><strong>Location:</strong> ${c.address}</p>
  `;
  const qrBox = document.getElementById("receiptQrContainer");
  qrBox.innerHTML = "";
  new QRCode(qrBox, {
    text: `${window.location.origin}/?track=${c.id}`,
    width: 140,
    height: 140,
  });
  document.getElementById("receiptModal").classList.remove("hidden");
}

function closeReceiptModal() {
  document.getElementById("receiptModal").classList.add("hidden");
}

async function openReceiptById(id) {
  const res = await fetch(`${API_BASE}/api/complaints/${id}`);
  if (res.ok) {
    const data = await res.json();
    openReceiptModal(data.complaint);
  }
}

function downloadReceiptPNG() {
  if (!currentReceiptComplaint) return;
  const c = currentReceiptComplaint;
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 420;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 640, 420);
  ctx.fillStyle = "#0b2240";
  ctx.fillRect(0, 0, 640, 74);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px Inter, sans-serif";
  ctx.fillText("ManaVrudhi — Official Complaint Receipt", 24, 46);

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 22px Inter, sans-serif";
  ctx.fillText(`Complaint ID: #${c.id}`, 24, 120);

  ctx.font = "16px Inter, sans-serif";
  ctx.fillText(`Category: ${c.category}`, 24, 158);
  ctx.fillText(`Department: ${c.department}`, 24, 188);
  ctx.fillText(`Title: ${c.title.slice(0, 48)}`, 24, 218);
  ctx.fillText(`Location: ${c.address.slice(0, 48)}`, 24, 248);
  ctx.fillText(`Priority: ${c.priority}  |  Status: ${c.status}`, 24, 278);

  const qrImg = document.querySelector("#receiptQrContainer img");
  if (qrImg) {
    ctx.drawImage(qrImg, 470, 110, 140, 140);
  }

  const link = document.createElement("a");
  link.download = `ManaVrudhi_Receipt_${c.id}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function shareCurrentWhatsApp() {
  if (!currentReceiptComplaint) return;
  const c = currentReceiptComplaint;
  const text = `ManaVrudhi Report #${c.id}\nIssue: ${c.title} (${c.category})\nLocation: ${c.address}\nMaps: https://maps.google.com/?q=${c.lat},${c.lng}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
}

// -------------------- TRACKING & CARDS --------------------
function quickTrack(id) {
  const cleanId = String(id || "").trim();
  if (!cleanId) return;
  document.getElementById("trackInput").value = cleanId;
  trackComplaint();
}

async function trackComplaint() {
  const id = document.getElementById("trackInput").value.trim();
  const container = document.getElementById("trackResult");
  if (!id) return;

  try {
    const res = await fetch(`${API_BASE}/api/complaints/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Not found");
    container.innerHTML = renderComplaintCard(data.complaint, true);
  } catch (err) {
    container.innerHTML = `<div class="card"><p style="color:var(--danger);font-weight:600;">❌ ${err.message}</p></div>`;
  }
}

function renderComplaintCard(c, expanded = false) {
  const hasSlider = c.status === "Resolved" && c.before_image && c.after_image;
  const mediaHtml = hasSlider
    ? `
      <div class="ba-slider">
        <img src="${c.before_image}" alt="Before" />
        <div class="ba-after-wrap">
          <img src="${c.after_image}" alt="After" />
        </div>
        <span class="ba-label left">AFTER</span>
        <span class="ba-label right">BEFORE</span>
        <input type="range" min="0" max="100" value="50" class="ba-range" oninput="updateSlider(this)" />
      </div>
    `
    : `<img src="${c.before_image || "/sample_images/pothole_before.jpg"}" alt="${c.category}" />`;

  const ratingHtml =
    c.status === "Resolved"
      ? `
        <div class="star-row">
          <span style="font-size:0.82rem;color:var(--muted);">Rate Fix:</span>
          ${[1, 2, 3, 4, 5]
            .map(
              (s) =>
                `<button class="star-btn ${(c.rating || 0) >= s ? "filled" : ""}" onclick="rateIssue('${c.id}', ${s})">★</button>`
            )
            .join("")}
        </div>
      `
      : "";

  const slaHtml =
    c.status === "Resolved"
      ? `<div class="sla-box">✅ Resolved on ${new Date(c.resolved_at || c.created_at).toLocaleDateString()}</div>`
      : `<div class="sla-box ${c.escalated ? "overdue" : ""}" data-sla-deadline="${c.sla_deadline}" data-escalated="${c.escalated}">⏳ Calculating SLA...</div>`;

  return `
    <article class="issue-card">
      <div class="issue-media">${mediaHtml}</div>
      <div class="issue-body">
        <div class="badge-row">
          <strong>#${c.id} · ${c.category}</strong>
          <span class="status-pill status-${c.status}">${c.status}</span>
        </div>
        <h3>${c.title}</h3>
        <p style="font-size:0.88rem;color:var(--muted);">${c.description}</p>
        <p style="font-size:0.82rem;">📍 ${c.address} · 🏢 ${c.department}</p>
        ${slaHtml}
        ${ratingHtml}
        <div class="issue-actions">
          <button class="btn btn-outline btn-xs" onclick="upvoteIssue('${c.id}')">👍 Support (${c.upvotes})</button>
          <button class="btn btn-outline btn-xs" onclick="openReceiptById('${c.id}')">🧾 QR Receipt</button>
          ${
            c.status !== "Resolved"
              ? `<button class="btn btn-danger btn-xs" onclick="simulateOverdue('${c.id}')">⚡ Simulate Overdue</button>`
              : ""
          }
          ${
            expanded && c.status !== "Resolved"
              ? `<button class="btn btn-success btn-xs" onclick="quickResolve('${c.id}')">✅ Mark Resolved</button>`
              : ""
          }
        </div>
      </div>
    </article>
  `;
}

function updateSlider(input) {
  const wrap = input.parentElement.querySelector(".ba-after-wrap");
  if (wrap) wrap.style.width = `${input.value}%`;
}

async function upvoteIssue(id) {
  const res = await fetch(`${API_BASE}/api/complaints/${id}/upvote`, { method: "POST" });
  if (res.ok) {
    showToast("Supported issue!");
    loadOverviewDashboard();
    loadNearbyComplaints();
    if (document.getElementById("trackInput").value.trim() === id) trackComplaint();
  }
}

async function simulateOverdue(id) {
  const res = await fetch(`${API_BASE}/api/complaints/${id}/simulate-overdue`, { method: "POST" });
  if (res.ok) {
    showToast(`#${id} Auto-Escalated to Department Head!`);
    loadOverviewDashboard();
    loadNearbyComplaints();
    if (document.getElementById("trackInput").value.trim() === id) trackComplaint();
  }
}

async function quickResolve(id) {
  const res = await fetch(`${API_BASE}/api/complaints/${id}/resolve`, { method: "POST" });
  if (res.ok) {
    showToast(`#${id} marked Resolved with After-photo!`);
    trackComplaint();
    loadOverviewDashboard();
    loadNearbyComplaints();
  }
}

async function rateIssue(id, rating) {
  const res = await fetch(`${API_BASE}/api/complaints/${id}/rate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rating }),
  });
  if (res.ok) {
    showToast(`Rated ${rating} ★ — Department Scorecard updated!`);
    loadNearbyComplaints();
    if (document.getElementById("trackInput").value.trim() === id) trackComplaint();
  }
}

// -------------------- OFFICER PORTAL --------------------
async function loginOfficer() {
  const code = document.getElementById("officerCodeInput")?.value.trim();
  if (code !== "ADMIN2026") {
    showToast("Invalid officer code. Try ADMIN2026");
    return;
  }
  officerUnlocked = true;
  document.getElementById("officerLoginCard")?.classList.add("hidden");
  document.getElementById("officerQueueWrap")?.classList.remove("hidden");
  await loadOfficerQueue();
}

function logoutOfficer() {
  officerUnlocked = false;
  document.getElementById("officerQueueWrap")?.classList.add("hidden");
  document.getElementById("officerLoginCard")?.classList.remove("hidden");
}

function toggleAfterPhotoInput(id) {
  const status = document.getElementById(`status-${id}`)?.value;
  const wrap = document.getElementById(`afterWrap-${id}`);
  if (wrap) wrap.classList.toggle("hidden", status !== "Resolved");
}

function previewOfficerPhoto(id, input) {
  const file = input?.files?.[0];
  const img = document.getElementById(`afterPreview-${id}`);
  if (!img) return;
  if (!file) {
    img.src = "";
    img.classList.add("hidden");
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    img.src = e.target.result;
    img.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
}

async function loadOfficerQueue() {
  const grid = document.getElementById("officerQueueGrid");
  if (!grid) return;
  const res = await fetch(`${API_BASE}/api/complaints`);
  const data = res.ok ? await res.json() : {};
  const items = data.complaints || [];
  grid.innerHTML = items
    .map(
      (c) => `
      <article class="issue-card">
        <div class="issue-body">
          <div class="badge-row">
            <strong>#${c.id}</strong>
            <span class="status-pill status-${c.status}">${c.status}</span>
          </div>
          <h3>${c.title}</h3>
          <p class="muted-text">${c.category} · ${c.address || ""}</p>

          <div class="form-group mt-10" style="margin-bottom:8px;">
            <label for="status-${c.id}" style="font-size:0.8rem;">Status</label>
            <select id="status-${c.id}" onchange="toggleAfterPhotoInput('${c.id}')">
              <option ${c.status === "Pending" ? "selected" : ""}>Pending</option>
              <option ${c.status === "In Progress" ? "selected" : ""}>In Progress</option>
              <option ${c.status === "Resolved" ? "selected" : ""}>Resolved</option>
            </select>
          </div>

          <div id="afterWrap-${c.id}" class="${c.status === "Resolved" ? "" : "hidden"}" style="margin-bottom:10px;">
            <label for="afterPhoto-${c.id}" style="font-size:0.8rem;">Upload Updated Photo (After)</label>
            <input type="file" id="afterPhoto-${c.id}" accept="image/*" onchange="previewOfficerPhoto('${c.id}', this)" />
            <img id="afterPreview-${c.id}" class="hidden" style="width:100%;max-height:160px;object-fit:cover;border-radius:8px;margin-top:8px;" alt="After Preview" />
          </div>

          <div class="issue-actions">
            <button class="btn btn-primary btn-xs" onclick="updateOfficerStatus('${c.id}')">Save Update</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

async function updateOfficerStatus(id) {
  const status = document.getElementById(`status-${id}`)?.value;
  const photoInput = document.getElementById(`afterPhoto-${id}`);
  const file = photoInput?.files?.[0];

  if (status === "Resolved" && !file) {
    showToast("Please upload an updated photo (After) to mark Resolved.");
    return;
  }

  const fd = new FormData();
  fd.append("status", status);
  fd.append("officer_code", "ADMIN2026");
  if (file) fd.append("after_photo", file);

  const res = await fetch(`${API_BASE}/api/complaints/${id}/status`, {
    method: "PATCH",
    body: fd,
  });

  if (res.ok) {
    showToast(`#${id} updated to ${status}${file ? " with updated photo!" : ""}`);
    loadOverviewDashboard();
    loadNearbyComplaints();
    loadOfficerQueue();
  } else {
    showToast("Failed to update status. Check backend endpoint.");
  }
}

// -------------------- LIVE SLA TICKER --------------------
function startSlaTicker() {
  setInterval(() => {
    const now = Date.now();
    document.querySelectorAll("[data-sla-deadline]").forEach((el) => {
      const deadline = new Date(el.dataset.slaDeadline).getTime();
      const diff = deadline - now;
      if (diff <= 0 || el.dataset.escalated === "1") {
        el.classList.add("overdue");
        el.textContent = "🚨 SLA Breached — Auto-Escalated to Dept Head";
      } else {
        const hrs = Math.floor(diff / 3600000);
        const mins = Math.floor((diff % 3600000) / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        el.textContent = `⏳ SLA Countdown: ${hrs}h ${mins}m ${secs}s left`;
      }
    });
  }, 1000);
}

// -------------------- NEARBY MAP & LIST --------------------
function initNearbyMap() {
  if (nearbyMap) return;
  nearbyMap = L.map("nearbyMap").setView([17.4512, 78.6819], 13);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap",
  }).addTo(nearbyMap);
  nearbyMarkersLayer = L.layerGroup().addTo(nearbyMap);
}

async function loadNearbyComplaints() {
  const cat = document.getElementById("filterCategory")?.value || "All";
  const status = document.getElementById("filterStatus")?.value || "All";
  const res = await fetch(
    `${API_BASE}/api/complaints?category=${encodeURIComponent(cat)}&status=${encodeURIComponent(status)}`
  );
  const data = await res.json();
  const list = data.complaints || [];

  document.getElementById("nearbyGrid").innerHTML = list.length
    ? list.map((c) => renderComplaintCard(c)).join("")
    : `<div class="card"><p>No issues match the selected filter.</p></div>`;

  if (nearbyMap && nearbyMarkersLayer) {
    nearbyMarkersLayer.clearLayers();
    list.forEach((c) => {
      L.marker([c.lat, c.lng])
        .bindPopup(`<strong>#${c.id} ${c.category}</strong><br/>${c.title}<br/><em>${c.status}</em>`)
        .addTo(nearbyMarkersLayer);
    });
  }
}

// -------------------- ANALYTICS & LEADERBOARD --------------------
async function loadAnalytics(range = "all") {
  currentAnalyticsRange = range;
  document.querySelectorAll(".filter-pill").forEach((b) => {
    b.classList.toggle("active", b.dataset.range === range);
  });

  const [anRes, lbRes] = await Promise.all([
    fetch(`${API_BASE}/api/analytics?range=${range}`),
    fetch(`${API_BASE}/api/leaderboard`),
  ]);
  const an = await anRes.json();
  const lb = await lbRes.json();

  const s = an.summary;
  document.getElementById("kpiGrid").innerHTML = `
    <div class="kpi-card"><div class="kpi-label">Total Complaints</div><div class="kpi-value">${s.total}</div></div>
    <div class="kpi-card"><div class="kpi-label">Resolved</div><div class="kpi-value" style="color:var(--success)">${s.resolved}</div></div>
    <div class="kpi-card"><div class="kpi-label">Auto-Escalated</div><div class="kpi-value" style="color:var(--danger)">${s.escalated}</div></div>
    <div class="kpi-card"><div class="kpi-label">Resolution Rate</div><div class="kpi-value" style="color:var(--accent)">${s.resolution_rate}%</div></div>
  `;

  const textColor = document.documentElement.getAttribute("data-theme") === "dark" ? "#e2e8f0" : "#334155";

  if (categoryChart) categoryChart.destroy();
  categoryChart = new Chart(document.getElementById("categoryChart"), {
    type: "bar",
    data: {
      labels: Object.keys(an.by_category),
      datasets: [{ label: "Issues", data: Object.values(an.by_category), backgroundColor: "#1e5aa8", borderRadius: 6 }],
    },
    options: { plugins: { legend: { display: false } }, scales: { x: { ticks: { color: textColor } }, y: { ticks: { color: textColor } } } },
  });

  if (statusChart) statusChart.destroy();
  statusChart = new Chart(document.getElementById("statusChart"), {
    type: "doughnut",
    data: {
      labels: Object.keys(an.by_status),
      datasets: [{ data: Object.values(an.by_status), backgroundColor: ["#f59e0b", "#1e5aa8", "#16a34a", "#dc2626"] }],
    },
    options: { plugins: { legend: { labels: { color: textColor } } } },
  });

  document.getElementById("scorecardBody").innerHTML = an.department_scorecard
    .map(
      (d) => `
        <tr>
          <td><strong>${d.department}</strong></td>
          <td>${d.total}</td>
          <td>${d.resolved}</td>
          <td>${d.resolution_rate}%</td>
          <td>${d.avg_rating ? `⭐ ${d.avg_rating}` : "—"}</td>
        </tr>
      `
    )
    .join("");

  document.getElementById("leaderboardList").innerHTML = (lb.leaderboard || [])
    .map(
      (u, idx) => `
        <div class="leader-row">
          <div><strong>#${idx + 1} ${u.name}</strong><div style="font-size:0.78rem;color:var(--muted);">${u.badge}</div></div>
          <span class="points-pill">${u.points} pts</span>
        </div>
      `
    )
    .join("");
}

// -------------------- AI HELP --------------------
function askQuickHelp(q) {
  document.getElementById("helpInput").value = q;
  sendHelpMessage(new Event("submit"));
}

async function sendHelpMessage(event) {
  event.preventDefault();
  const input = document.getElementById("helpInput");
  const q = input.value.trim();
  if (!q) return;

  const chat = document.getElementById("chatMessages");
  chat.innerHTML += `<div class="chat-bubble user">${q}</div>`;
  input.value = "";
  chat.scrollTop = chat.scrollHeight;

  try {
    const res = await fetch(`${API_BASE}/api/ai/help`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: q, lang: currentLang }),
    });
    const data = await res.json();
    chat.innerHTML += `<div class="chat-bubble bot">${data.reply}</div>`;
    chat.scrollTop = chat.scrollHeight;
  } catch {
    chat.innerHTML += `<div class="chat-bubble bot">Unable to reach AI Help right now.</div>`;
  }
}