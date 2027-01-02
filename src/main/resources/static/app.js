let eventsData = [];
let submissionsQueue = [];

const SESSION_KEY = "devsync_session_v1";
const SIDEBAR_KEY = "devsync_sidebar_collapsed_v1";
const THEME_KEY = "devsync_theme_v1";
const ONE_HOUR_MS = 60 * 60 * 1000;
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

function loadSavedSession() {
    try {
        const raw = sessionStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

function loadSidebarCollapsed() {
    try {
        if (window.innerWidth <= 900) return true;
        return sessionStorage.getItem(SIDEBAR_KEY) === "true";
    } catch {
        return false;
    }
}

function loadSavedTheme() {
    try {
        return sessionStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
    } catch {
        return "light";
    }
}

const savedSession = loadSavedSession();

const REAL_NOW = new Date();

function toLocalIsoDate(d) {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}

function getEventIsoDate(ev) {
    return (ev?.date || ev?.isoDate || "").trim();
}

const TODAY_ISO = toLocalIsoDate(REAL_NOW);

const CALENDAR_MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

// Full academic range: October 2026 through March 2028
const CALENDAR_MONTH_OPTIONS = [];
for (let y = 2026; y <= 2028; y++) {
    const startM = y === 2026 ? 9 : 0;   // Oct (9) in 2026
    const endM = y === 2028 ? 2 : 11;    // Mar (2) in 2028
    for (let m = startM; m <= endM; m++) {
        CALENDAR_MONTH_OPTIONS.push({
            year: y,
            month: m,
            value: `${y}-${String(m + 1).padStart(2, "0")}`,
            label: `${CALENDAR_MONTH_NAMES[m]} ${y}`
        });
    }
}

const state = {
    user: savedSession,
    theme: loadSavedTheme(),
    loginRole: "student",
    authMode: "login",
    showPassword: false,
    sidebarCollapsed: loadSidebarCollapsed(),
    view: savedSession
        ? (savedSession.role === "admin" ? "admin" : "calendar")
        : "home",
    selectedEventId: "summit-2026",
    selectedDate: TODAY_ISO,
    submitDate: TODAY_ISO,
    submitCalYear: REAL_NOW.getFullYear(),
    submitCalMonth: REAL_NOW.getMonth(),
    calYear: REAL_NOW.getFullYear(),
    calMonth: REAL_NOW.getMonth(),
    monthMenuOpen: false,
    submitStartTime: "09:00",
    submitEndTime: "11:00",
    editingSubmissionIndex: null,
    selectedAdminSubmissionIndex: null,
    inspectorOpen: false,
    quickFilter: "All events",
    categoryFilter: "All",
    search: "",
    queueTab: "All",
    studentSubTab: "All",
    reminders: {"summit-2026": true},
    tickets: [
        {
            id: "TKT-101",
            subject: "Phone browser cannot reach localhost:8080",
            area: "Mobile & Network",
            severity: "Medium",
            status: "Resolved",
            notes: "Use laptop IPv4 address instead of localhost and allow port 8080 on private Wi-Fi."
        }
    ]
};

const appContent = document.getElementById("appContent");
const searchInput = document.getElementById("searchInput");
const sidebar = document.getElementById("sidebar");
const sidebarNav = document.getElementById("sidebarNav");
const sidebarToggleBtn = document.getElementById("sidebarToggleBtn");
const sidebarLogoutBtn = document.getElementById("sidebarLogoutBtn");
const sidebarHelpBtn = document.getElementById("sidebarHelpBtn");
const sidebarThemeBtn = document.getElementById("sidebarThemeBtn");
const sidebarThemeIcon = document.getElementById("sidebarThemeIcon");
const sidebarThemeLabel = document.getElementById("sidebarThemeLabel");
const topbarThemeBtn = document.getElementById("topbarThemeBtn");
const topbarThemeIcon = document.getElementById("topbarThemeIcon");
const topbarThemeText = document.getElementById("topbarThemeText");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const sessionArea = document.getElementById("sessionArea");

const RED_DANGER_BTN_STYLE =
    "background:#dc2626; color:#ffffff; border-color:#dc2626;";

function getStatusColor(status) {
    if (status === "Approved" || status === "Published") return "#16a34a";
    if (status === "Denied") return "#dc2626";
    if (status === "Needs Edit") return "#d97706";
    return "var(--electric)";
}

function getStatusBadgeInlineStyle(status) {
    if (status === "Approved" || status === "Published") {
        return "background:rgba(22,163,74,0.14); color:#16a34a; border:1px solid rgba(22,163,74,0.35);";
    }
    if (status === "Denied") {
        return "background:rgba(220,38,38,0.14); color:#dc2626; border:1px solid rgba(220,38,38,0.35);";
    }
    if (status === "Needs Edit") {
        return "background:rgba(217,119,6,0.14); color:#d97706; border:1px solid rgba(217,119,6,0.35);";
    }
    return "";
}

function applyTheme() {
    const isDark = state.theme === "dark";
    document.body.classList.toggle("dark-mode", isDark);
    topbarThemeIcon.textContent = isDark ? "☀" : "☾";
    topbarThemeText.textContent = isDark ? "Light" : "Dark";
    sidebarThemeIcon.textContent = isDark ? "☀" : "☾";
    sidebarThemeLabel.textContent = isDark ? "Light Mode" : "Dark Mode";
}

function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    try {
        sessionStorage.setItem(THEME_KEY, state.theme);
    } catch {
        // Ignore storage issues
    }
    applyTheme();
}

function applySidebarState() {
    sidebar.classList.toggle("collapsed", state.sidebarCollapsed);
    sidebarToggleBtn.textContent = state.sidebarCollapsed ? "▶" : "◀";
    sidebarToggleBtn.title = state.sidebarCollapsed
        ? "Unhide side navigation"
        : "Hide side navigation";
    drawerBackdrop.classList.toggle("open", window.innerWidth <= 900 && !state.sidebarCollapsed);
}

function setSidebarCollapsed(collapsed) {
    state.sidebarCollapsed = collapsed;
    try {
        if (window.innerWidth > 900) {
            sessionStorage.setItem(SIDEBAR_KEY, String(collapsed));
        }
    } catch {
        // Ignore storage issues
    }
    applySidebarState();
}

function scrollToAnnouncementsSection() {
    const target = document.getElementById("announcementsSection");
    if (!target) return;
    target.scrollIntoView({behavior: "smooth", block: "start"});
    target.classList.add("scroll-highlight");
    window.setTimeout(() => {
        target.classList.remove("scroll-highlight");
    }, 1400);
}

function isUniversityEmail(email) {
    const clean = email.trim().toLowerCase();
    return /^[^\s@]+@([a-z0-9-]+\.)*edu\.my$/.test(clean);
}

function formatNameFromEmail(email) {
    const local = email.split("@")[0] || "member";
    return local
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}

function saveSession(session) {
    state.user = session;
    try {
        if (session) {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
        } else {
            sessionStorage.removeItem(SESSION_KEY);
        }
    } catch {
        // Ignore storage issues
    }
}

function logout() {
    saveSession(null);
    state.showPassword = false;
    state.editingSubmissionIndex = null;
    state.selectedAdminSubmissionIndex = null;
    state.inspectorOpen = false;
    state.monthMenuOpen = false;
    state.view = "home";
    render();
}

function canAccessView(view) {
    if (view === "home" || view === "helpdesk") return true;
    if (!state.user) return false;
    if (state.user.role === "admin") {
        return ["admin", "calendar", "announcements", "details"].includes(view);
    }
    return ["calendar", "announcements", "reminders", "submit", "submissions", "details"].includes(view);
}

function getNeedsEditTimestamp(sub) {
    const raw = Number(sub?.needsEditMarkedAt || sub?.needsEditAt || 0);
    if (raw > 0) return raw;
    if (sub?.status === "Needs Edit") {
        return Number(sub.submittedAt || Date.now());
    }
    return 0;
}

function canStudentEditNeedsEdit(sub) {
    if (!sub || sub.status !== "Needs Edit") return false;
    const markedMs = getNeedsEditTimestamp(sub);
    if (!markedMs) return false;
    return Date.now() - markedMs <= THREE_DAYS_MS;
}

function formatRemainingNeedsEditWindow(sub) {
    const markedMs = getNeedsEditTimestamp(sub);
    const remainingMs = Math.max(0, THREE_DAYS_MS - (Date.now() - markedMs));
    const totalHours = Math.ceil(remainingMs / (60 * 60 * 1000));
    if (totalHours <= 1) return "<1h left in 3d edit window";
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    return days > 0 ? `${days}d ${hours}h left (max 3d)` : `${hours}h left (max 3d)`;
}

function reindexSubmissions() {
    submissionsQueue = submissionsQueue.map((item, idx) => ({
        ...item,
        submittedAt: item.submittedAt || Date.now(),
        needsEditMarkedAt:
            item.status === "Needs Edit"
                ? (item.needsEditMarkedAt || item.needsEditAt || item.submittedAt || Date.now())
                : (item.needsEditMarkedAt || null),
        adminNote: item.adminNote || item.reason || "",
        index: idx
    }));
}

async function loadInitialData() {
    const [evRes, subRes] = await Promise.all([
        fetch("/api/events"),
        fetch("/api/submissions")
    ]);
    eventsData = await evRes.json();
    const rawSubs = await subRes.json();
    submissionsQueue = rawSubs.map((item, idx) => ({
        ...item,
        submittedAt: item.submittedAt || Date.now(),
        needsEditMarkedAt:
            item.status === "Needs Edit"
                ? (item.needsEditMarkedAt || item.needsEditAt || item.submittedAt || Date.now())
                : (item.needsEditMarkedAt || null),
        adminNote: item.adminNote || item.reason || "",
        index: idx
    }));
    render();
}

function getSubmissionMatchForEvent(title) {
    const cleanTitle = (title || "").trim().toLowerCase();
    if (!cleanTitle) return null;
    return (
        submissionsQueue.find(
            (s) => (s.title || "").trim().toLowerCase() === cleanTitle
        ) || null
    );
}

function canAddEventToGoogleCalendar(ev) {
    const matchedSub = getSubmissionMatchForEvent(ev.title);
    if (!matchedSub) {
        return true;
    }
    return matchedSub.status === "Approved" || matchedSub.status === "Published";
}

function canStudentEditWithinHour(sub) {
    const createdMs = Number(sub.submittedAt || 0);
    if (!createdMs) return false;
    return Date.now() - createdMs <= ONE_HOUR_MS;
}

function canStudentEditSubmission(sub) {
    if (!sub) return false;
    if (sub.status === "Needs Edit") {
        return canStudentEditNeedsEdit(sub);
    }
    return canStudentEditWithinHour(sub);
}

function formatEditEligibilityText(sub) {
    if (!sub) return "Edit unavailable";
    if (sub.status === "Needs Edit") {
        if (canStudentEditNeedsEdit(sub)) {
            return formatRemainingNeedsEditWindow(sub);
        }
        return "3-day Needs Edit window expired";
    }
    if (canStudentEditWithinHour(sub)) {
        const createdMs = Number(sub.submittedAt || 0);
        const remainingMs = Math.max(0, ONE_HOUR_MS - (Date.now() - createdMs));
        const mins = Math.ceil(remainingMs / 60000);
        return mins <= 1 ? "<1 min left to edit" : `${mins}m left to edit`;
    }
    return "1h edit window closed";
}

function mapSubmissionItem(s) {
    let statusClass = "status-pending";
    let actionText = "Awaiting admin approval";
    if (s.status === "Approved") {
        statusClass = "status-approved";
        actionText = "Approved · Ready to publish";
    } else if (s.status === "Published") {
        statusClass = "status-approved";
        actionText = "Approved & Published to calendar";
    } else if (s.status === "Needs Edit") {
        statusClass = "status-edit";
        actionText = canStudentEditNeedsEdit(s)
            ? `Needs Edit · Editable for at most 3 days (${formatRemainingNeedsEditWindow(s)})`
            : "Needs Edit · 3-day edit window expired";
    } else if (s.status === "Denied") {
        statusClass = "status-edit";
        actionText = "Denied · Not published";
    }
    return {
        index: s.index,
        title: s.title,
        organizer: s.organizer,
        category: s.category,
        venue: s.venue || "Hall A, FCSIT",
        description: s.description || "",
        dateTime: s.dateTime,
        meta: `${s.dateTime} · ${s.venue || "Hall A, FCSIT"}`,
        status: s.status,
        statusClass,
        actionText,
        adminNote: s.adminNote || "",
        canEdit: canStudentEditSubmission(s),
        editWindowText: formatEditEligibilityText(s)
    };
}

function buildGoogleCalendarLink(ev) {
    const cleanDate = getEventIsoDate(ev).replaceAll("-", "");
    const params = new URLSearchParams({
        action: "TEMPLATE",
        text: ev.title,
        dates: `${cleanDate}/${cleanDate}`,
        details: `${ev.description} (Organizer: ${ev.organizer})`,
        location: `${ev.venue}, ${ev.venueSub}`
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function getFilteredEvents() {
    return eventsData.filter((ev) => {
        const evGroup = ev.category || ev.group || "";
        const matchesQuick =
            state.quickFilter === "All events" || evGroup === state.quickFilter;
        const matchesCat =
            state.categoryFilter === "All" || ev.categoryLabel === state.categoryFilter;
        const q = state.search.trim().toLowerCase();
        const matchesSearch =
            !q ||
            (ev.title || "").toLowerCase().includes(q) ||
            (ev.organizer || "").toLowerCase().includes(q) ||
            (ev.venue || "").toLowerCase().includes(q) ||
            (ev.description || "").toLowerCase().includes(q);

        if (state.view === "reminders") {
            return Boolean(state.reminders[ev.id]) && matchesSearch;
        }
        return matchesQuick && matchesCat && matchesSearch;
    });
}

function navBtnHTML(view, icon, label, titleText) {
    const active = state.view === view ? "active" : "";
    return `
    <button
      class="nav-item ${active}"
      data-view="${view}"
      type="button"
      title="${titleText || label}"
    >
      <span class="nav-icon" aria-hidden="true">${icon}</span>
      <span class="nav-label">${label}</span>
    </button>
  `;
}

function renderNavigation() {
    sidebarLogoutBtn.style.display = state.user ? "flex" : "none";

    if (!state.user) {
        sidebarNav.innerHTML = `
      ${navBtnHTML("home", "⌂", "Homepage & Login", "Homepage & Login")}
      ${navBtnHTML("helpdesk", "?", "Helpdesk", "Helpdesk & Support")}
    `;
    } else if (state.user.role === "admin") {
        sidebarNav.innerHTML = `
      ${navBtnHTML("admin", "✓", "Approval Queue", "Admin Approval Queue")}
      ${navBtnHTML("calendar", "◫", "Live Calendar", "Live Calendar")}
      ${navBtnHTML("announcements", "◈", "Announcements", "Jump to Announcements")}
      <p class="nav-section mono">SUPPORT</p>
      ${navBtnHTML("helpdesk", "?", "Helpdesk", "Helpdesk & Support")}
    `;
    } else {
        sidebarNav.innerHTML = `
      ${navBtnHTML("calendar", "◫", "Student Calendar", "Student Calendar")}
      ${navBtnHTML("announcements", "◈", "Announcements", "Jump to Announcements")}
      ${navBtnHTML("reminders", "◷", "My reminders", "My reminders")}
      <p class="nav-section mono">SOCIETY &amp; SUPPORT</p>
      ${navBtnHTML("submit", "+", "Submit an event", "Submit an event")}
      ${navBtnHTML("submissions", "☰", "My submissions", "Track submitted events")}
      ${navBtnHTML("helpdesk", "?", "Helpdesk", "Helpdesk & Support")}
    `;
    }

    sidebarNav.querySelectorAll("[data-view]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const targetView = btn.dataset.view;
            state.view = canAccessView(targetView) ? targetView : "home";
            if (window.innerWidth <= 900) {
                setSidebarCollapsed(true);
            }
            render();
            if (targetView === "announcements") {
                scrollToAnnouncementsSection();
            } else {
                window.scrollTo({top: 0, behavior: "smooth"});
            }
        });
    });
}

function renderSessionTopbar() {
    if (!state.user) {
        sessionArea.innerHTML = `
      <div class="ws-title">FCSIT community</div>
      <div class="ws-sub">University login required</div>
    `;
        return;
    }

    const isAdmin = state.user.role === "admin";
    sessionArea.innerHTML = `
    <div style="display:flex; align-items:center; gap:0.55rem;">
      <div>
        <span class="session-pill mono ${isAdmin ? "admin" : ""}">${isAdmin ? "ADMIN PORTAL" : "STUDENT PORTAL"}</span>
        <div class="ws-sub" style="margin-top:0.2rem;">${state.user.email}</div>
      </div>
      <button class="logout-btn" id="topbarLogoutBtn" type="button">Log out</button>
    </div>
  `;

    document.getElementById("topbarLogoutBtn")?.addEventListener("click", logout);
}

function eyeIconSVG(visible) {
    if (visible) {
        return `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
        <line x1="1" y1="1" x2="23" y2="23"/>
      </svg>
    `;
    }
    return `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  `;
}

function devSyncBrandBadgeHTML() {
    return `
    <div style="display:inline-flex; align-items:center; gap:0.65rem; background:rgba(255,255,255,0.08); border:1px solid rgba(147,197,253,0.28); padding:0.42rem 0.8rem; border-radius:999px; margin-bottom:0.85rem;">
      <svg
        width="26"
        height="24"
        viewBox="0 0 64 58"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style="flex-shrink:0;"
      >
        <path
          d="M46 6H22L6 22L22 38L34 26L22 14H46C49.3 14 52 16.7 52 20V22H60V20C60 12.3 53.7 6 46 6Z"
          fill="#3B82F6"
        />
        <path
          d="M18 52H42L58 36L42 20L30 32L42 44H18C14.7 44 12 41.3 12 38V36H4V38C4 45.7 10.3 52 18 52Z"
          fill="#60A5FA"
        />
      </svg>
      <span style="font-weight:700; font-size:1rem; letter-spacing:-0.02em; color:#ffffff;">DevSync</span>
      <span class="mono" style="font-size:0.66rem; color:#fbbf24; font-weight:600;">· FCSIT · UM</span>
    </div>
  `;
}

function renderHomeView() {
    if (state.loginRole === "admin" && state.authMode === "register") {
        state.authMode = "login";
    }
    const isRegister = state.authMode === "register";
    const isAdminRole = state.loginRole === "admin";
    const defaultEmail = "";
    const defaultPassword = "";

    appContent.innerHTML = `
    <section class="home-hero">
      ${devSyncBrandBadgeHTML()}
      <h1>One campus. All in sync.</h1>
      <p>
        Sign in with your university email and password using the dedicated Student or Admin portal.
        Students can create a new account to browse events and submit proposals, while authorized admins review, approve, and publish submissions.
      </p>
    </section>

    <div class="home-grid">
      <div class="card">
        <span class="event-kicker mono">UNIVERSITY SINGLE SIGN-ON</span>
        <h2 class="feed-title" style="margin-top:0.2rem;">
          ${isRegister ? "Create a Student Account" : "Sign in to DevSync"}
        </h2>
        <p class="feed-sub" style="margin-bottom:1rem;">
          ${
        isRegister
            ? "Register a new Student account with your university email."
            : "Choose whether you are logging in as a Student or an Admin."
    }
        </p>

        ${
        isRegister
            ? ""
            : `<div class="role-switch" role="tablist" aria-label="Account role">
                  <button
                    type="button"
                    class="role-tab ${!isAdminRole ? "active-student" : ""}"
                    data-role-tab="student"
                  >
                    Student Login
                  </button>
                  <button
                    type="button"
                    class="role-tab ${isAdminRole ? "active-admin" : ""}"
                    data-role-tab="admin"
                  >
                    Admin Login
                  </button>
                </div>`
    }

        <div class="demo-hint mono">
          ${
        isAdminRole
            ? "ADMIN ACCESS: Pre-authorized accounts only. Approves/edits/denies submissions & publishes events."
            : "STUDENT ACCESS: Views Student Calendar, My submissions tracker, reminders & submits society events."
    }
        </div>

        <form id="universityLoginForm" autocomplete="off">
          ${
        isRegister
            ? `<div class="form-group">
                    <label for="uniFullName">Full Name *</label>
                    <input
                      id="uniFullName"
                      class="form-control"
                      type="text"
                      placeholder="e.g., Aisyah Sofea"
                      required
                    />
                  </div>`
            : ""
    }

          <div class="form-group">
            <label for="uniEmail">University Email *</label>
            <input
              id="uniEmail"
              class="form-control"
              type="email"
              value="${defaultEmail}"
              placeholder="${isAdminRole ? "name@um.edu.my" : "matricnumber@siswa.um.edu.my"}"
              required
            />
          </div>

          <div class="form-group">
            <label for="uniPassword">${isRegister ? "Choose Password (min. 6 characters) *" : "Password *"}</label>
            <div class="password-wrap">
              <input
                id="uniPassword"
                class="form-control"
                type="${state.showPassword ? "text" : "password"}"
                value="${defaultPassword}"
                placeholder="${isRegister ? "Create a password" : "Enter your password"}"
                autocomplete="new-password"
                required
              />
              <button
                id="togglePasswordEye"
                class="eye-toggle-btn"
                type="button"
                aria-label="${state.showPassword ? "Hide password" : "Show password"}"
                title="${state.showPassword ? "Hide password" : "Show password"}"
              >
                ${eyeIconSVG(state.showPassword)}
              </button>
            </div>
          </div>

          <button class="btn-primary" style="width:100%;" type="submit">
            ${
        isRegister
            ? "Create Student Account →"
            : `Continue as ${isAdminRole ? "Admin" : "Student"} →`
    }
          </button>
          <p id="loginError" class="error-text"></p>

          ${
        !isAdminRole
            ? `<div style="margin-top:0.85rem; text-align:center; font-size:0.86rem;">
                    <span class="feed-sub">
                      ${isRegister ? "Already have an account?" : "First time using DevSync?"}
                    </span>
                    <button
                      id="toggleAuthModeBtn"
                      type="button"
                      class="clear-link"
                      style="margin-left:0.35rem; font-weight:700; color:var(--electric);"
                    >
                      ${isRegister ? "Sign in instead" : "Create a student account"}
                    </button>
                  </div>`
            : `<p class="feed-sub" style="margin-top:0.85rem; text-align:center; font-size:0.8rem;">
                    Admin access is restricted to pre-registered FCSIT administrators.
                  </p>`
    }
        </form>
      </div>

      <div class="card">
        <span class="event-kicker mono">ROLE SEPARATION</span>
        <h2 class="feed-title" style="margin-top:0.2rem;">Separate Student &amp; Admin Pages</h2>
        <p class="feed-sub" style="margin-bottom:1rem;">Each role lands on its own tailored workspace after sign-in.</p>

        <div class="meta-block">
          <div class="meta-label mono">STUDENT PAGE</div>
          <div><strong>Calendar, My Submissions, Reminders &amp; Event Submission</strong></div>
          <div class="feed-sub">Students track approval/edit/deny reasons on My submissions, edit Needs Edit submissions within 3 days of the admin label, and add approved events to Google Calendar.</div>
        </div>

        <div class="meta-block" style="border-bottom:none; margin-bottom:0; padding-bottom:0;">
          <div class="meta-label mono">ADMIN PAGE</div>
          <div><strong>Review Queue, Activity Inspector &amp; Calendar Publishing</strong></div>
          <div class="feed-sub">Admins inspect full submission details, add reasons for Needs Edit or Deny, approve submissions, and publish approved events.</div>
        </div>
      </div>
    </div>
  `;

    appContent.querySelectorAll("[data-role-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.loginRole = btn.dataset.roleTab;
            if (state.loginRole === "admin") {
                state.authMode = "login";
            }
            renderHomeView();
        });
    });

    document.getElementById("toggleAuthModeBtn")?.addEventListener("click", () => {
        state.authMode = state.authMode === "register" ? "login" : "register";
        state.loginRole = "student";
        state.showPassword = false;
        renderHomeView();
    });

    document.getElementById("togglePasswordEye").addEventListener("click", () => {
        const emailVal = document.getElementById("uniEmail")?.value || "";
        const pwVal = document.getElementById("uniPassword")?.value || "";
        const nameVal = document.getElementById("uniFullName")?.value || "";
        state.showPassword = !state.showPassword;
        renderHomeView();
        if (document.getElementById("uniEmail")) document.getElementById("uniEmail").value = emailVal;
        if (document.getElementById("uniPassword")) document.getElementById("uniPassword").value = pwVal;
        if (document.getElementById("uniFullName")) document.getElementById("uniFullName").value = nameVal;
    });

    document.getElementById("universityLoginForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("uniEmail").value.trim();
        const password = document.getElementById("uniPassword").value;
        const fullName = document.getElementById("uniFullName")?.value.trim() || "";
        const errorEl = document.getElementById("loginError");
        errorEl.textContent = "";

        if (!isUniversityEmail(email)) {
            errorEl.textContent = "Please use a valid university email address ending in .edu.my.";
            return;
        }
        if (password.length < 6) {
            errorEl.textContent = "Password must be at least 6 characters.";
            return;
        }

        const endpoint = state.authMode === "register" ? "/api/auth/register" : "/api/auth/login";
        const bodyPayload =
            state.authMode === "register"
                ? {username: email, password, fullName, role: "student"}
                : {username: email, password, role: state.loginRole};

        try {
            const res = await fetch(endpoint, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(bodyPayload)
            });

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                if (state.authMode === "register") {
                    errorEl.textContent = data.error || "Could not create student account.";
                } else {
                    errorEl.textContent =
                        state.loginRole === "admin"
                            ? "Invalid admin email or password"
                            : "Invalid student email or password";
                }
                return;
            }

            const actualRole = (data.role || state.loginRole).toLowerCase();
            saveSession({
                email: data.username,
                role: actualRole,
                name: data.fullName || formatNameFromEmail(data.username),
                token: data.token
            });

            state.authMode = "login";
            state.showPassword = false;
            state.view = actualRole === "admin" ? "admin" : "calendar";
            render();
        } catch {
            errorEl.textContent = "Unable to reach authentication server.";
        }
    });
}

function renderHelpdeskView() {
    const ticketsHtml = state.tickets
        .map(
            (t) => `
      <div class="queue-card">
        <div class="queue-top">
          <div>
            <span class="mono" style="font-size:0.72rem; color:var(--electric); font-weight:700;">${t.id} · ${t.area}</span>
            <div style="margin-top:0.15rem;"><strong>${t.subject}</strong></div>
          </div>
          <span class="status-badge ${t.status === "Resolved" ? "status-approved" : "status-pending"}">${t.status}</span>
        </div>
        <p class="feed-item-desc" style="margin-top:0.4rem;">${t.notes}</p>
        <div class="feed-item-foot mono">Severity: ${t.severity}</div>
      </div>
    `
        )
        .join("");

    appContent.innerHTML = `
    <p class="breadcrumb mono">SUPPORT / DEVSYNC HELPDESK</p>
    <div class="page-header-row">
      <div>
        <h1 class="page-title">DevSync Helpdesk</h1>
        <p class="page-subtitle">Quick fixes for common issues or log a ticket if something breaks on the site.</p>
      </div>
    </div>

    <div class="workspace-grid">
      <div class="card">
        <span class="event-kicker mono">LOG A TROUBLE TICKET</span>
        <h2 class="feed-title" style="margin-top:0.2rem;">Something went wrong?</h2>
        <p class="feed-sub" style="margin-bottom:1rem;">Report UI glitches, login issues, or calendar/approval errors.</p>

        <form id="helpdeskForm">
          <div class="form-group">
            <label for="tktSubject">Issue summary *</label>
            <input id="tktSubject" class="form-control" type="text" placeholder="e.g., Calendar events didn't load after publish" required />
          </div>
          <div class="form-group">
            <label for="tktArea">Affected area</label>
            <select id="tktArea" class="form-control">
              <option>Login &amp; Roles</option>
              <option>Calendar &amp; Feed</option>
              <option>Society Submission</option>
              <option>Admin Approval &amp; Publish</option>
              <option>Theme / Mobile Layout</option>
            </select>
          </div>
          <div class="form-group">
            <label for="tktSeverity">Severity</label>
            <select id="tktSeverity" class="form-control">
              <option>Low</option>
              <option selected>Medium</option>
              <option>High (Blocker)</option>
            </select>
          </div>
          <div class="form-group">
            <label for="tktNotes">What happened? *</label>
            <textarea id="tktNotes" class="form-control" rows="3" placeholder="Include steps, browser, or what you expected..." required></textarea>
          </div>
          <button class="btn-primary" style="width:100%;" type="submit">Submit helpdesk ticket</button>
          <p id="tktFeedback" class="feed-sub" style="color:var(--electric); font-weight:600; margin-top:0.6rem;"></p>
        </form>
      </div>

      <div>
        <div class="card" style="margin-bottom:1.35rem;">
          <span class="event-kicker mono">QUICK SELF-HELP</span>
          <h2 class="feed-title" style="margin-top:0.2rem;">Common Troubleshooting</h2>

          <div class="faq-item">
            <div class="faq-q">Page looks unstyled or old after editing CSS/JS</div>
            <div class="feed-sub">Rebuild the project in IntelliJ, restart the server, and press <strong>Ctrl + Shift + R</strong> to clear browser cache.</div>
          </div>
          <div class="faq-item">
            <div class="faq-q">Cannot open on a phone browser</div>
            <div class="feed-sub">Use your laptop's IPv4 address (e.g., <code>http://192.168.x.x:8080</code>) on the same Wi-Fi/hotspot instead of <code>localhost</code>.</div>
          </div>
          <div class="faq-item">
            <div class="faq-q">New submissions or published events reset</div>
            <div class="feed-sub">Local H2 file persistence saves your events across restarts inside the <code>./data</code> folder.</div>
          </div>
        </div>

        <div class="card">
          <span class="event-kicker mono">ACTIVE TICKET LOG</span>
          <h2 class="feed-title" style="margin-top:0.2rem; margin-bottom:0.85rem;">Logged Tickets</h2>
          ${ticketsHtml}
        </div>
      </div>
    </div>
  `;

    document.getElementById("helpdeskForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const subject = document.getElementById("tktSubject").value.trim();
        const area = document.getElementById("tktArea").value;
        const severity = document.getElementById("tktSeverity").value;
        const notes = document.getElementById("tktNotes").value.trim();

        state.tickets.unshift({
            id: `TKT-${100 + state.tickets.length + 1}`,
            subject,
            area,
            severity,
            status: "Open",
            notes
        });

        renderHelpdeskView();
        document.getElementById("tktFeedback").textContent =
            "Ticket logged! You can see it in the ticket list on the right.";
    });
}

function ensureCalendarStylesInjected() {
    if (document.getElementById("devsync-dynamic-cal-styles")) return;
    const styleEl = document.createElement("style");
    styleEl.id = "devsync-dynamic-cal-styles";
    styleEl.textContent = `
      .cal-card { padding: 1.35rem 1.5rem 1.5rem; }
      .cal-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; margin-bottom: 0.9rem; }
      .cal-month-title { font-size: 1.45rem; font-weight: 800; margin: 0 0 0.35rem 0; letter-spacing: -0.02em; }
      .cal-legend { display: flex; align-items: center; gap: 1rem; font-size: 0.82rem; color: var(--text-muted, #64748b); }
      .cal-legend span { display: inline-flex; align-items: center; gap: 0.4rem; }
      .legend-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; }
      .legend-dot.blue { background: #2563eb; }
      .legend-dot.amber { background: #f59e0b; }
      .cal-nav-btns { display: flex; align-items: center; gap: 0.35rem; }
      .cal-nav-btn { appearance: none; border: 1px solid var(--border, #e2e8f0); background: var(--surface-alt, #f1f5f9); color: var(--text, #0f172a); font-size: 0.82rem; font-weight: 600; padding: 0.38rem 0.72rem; border-radius: 8px; cursor: pointer; transition: background 0.15s ease; }
      .cal-nav-btn:hover { background: #e2e8f0; }
      .cal-grid { display: grid !important; grid-template-columns: repeat(7, minmax(0, 1fr)) !important; border-top: 1px solid var(--border, #e2e8f0); border-left: 1px solid var(--border, #e2e8f0); }
      .cal-cell { min-height: 92px; padding: 0.5rem 0.55rem; border-right: 1px solid var(--border, #e2e8f0); border-bottom: 1px solid var(--border, #e2e8f0); background: var(--surface, #ffffff); display: flex; flex-direction: column; align-items: flex-start; gap: 0.28rem; cursor: pointer; transition: background 0.12s ease; }
      .cal-cell:hover:not(.muted) { background: rgba(37, 99, 235, 0.05); }
      .cal-cell.muted { background: rgba(241, 245, 249, 0.55); cursor: default; }
      .cal-cell.muted .cal-day-num { color: #94a3b8; font-weight: 600; }
      .cal-cell.today { background: rgba(37, 99, 235, 0.08); box-shadow: inset 0 0 0 1.5px #3b82f6; }
      .cal-day-num { font-size: 0.85rem; font-weight: 700; line-height: 1; margin-bottom: 0.15rem; }
      .cal-day-num.today-badge { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 50%; background: #2563eb; color: #ffffff; font-size: 0.8rem; }
      .cal-pill { width: 100%; font-size: 0.72rem; font-weight: 600; padding: 0.22rem 0.45rem; border-radius: 6px; background: #dbeafe; color: #1d4ed8; border-left: 2.5px solid #2563eb; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
      .cal-pill.amber { background: #fef3c7; color: #b45309; border-left-color: #f59e0b; }
      .cal-pill.denied { background: #fee2e2; color: #dc2626; border-left-color: #dc2626; text-decoration: line-through; }
      .cal-dot { width: 5px; height: 5px; border-radius: 50%; background: #2563eb; align-self: center; }
      .cal-dot.amber { background: #f59e0b; }
      body.dark-mode .cal-cell { background: rgba(15, 23, 42, 0.65); border-color: rgba(148, 163, 184, 0.18); }
      body.dark-mode .cal-cell.muted { background: rgba(15, 23, 42, 0.35); }
      body.dark-mode .cal-cell.today { background: rgba(59, 130, 246, 0.16); }
      body.dark-mode .cal-grid { border-color: rgba(148, 163, 184, 0.18); }
      body.dark-mode .cal-nav-btn { background: rgba(30, 41, 59, 0.9); color: #e2e8f0; border-color: rgba(148, 163, 184, 0.25); }
      body.dark-mode .cal-nav-btn:hover { background: rgba(51, 65, 85, 0.95); }
      .month-dropdown-wrap { position: relative; display: inline-block; }
      .month-dropdown-btn { display: inline-flex; align-items: center; gap: 0.4rem; cursor: pointer; user-select: none; }
      .month-dropdown-menu {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          z-index: 60;
          min-width: 175px;
          max-height: 210px;
          overflow-y: auto;
          background: var(--surface, #ffffff);
          border: 1px solid var(--border, #e2e8f0);
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(15, 23, 42, 0.14);
          padding: 0.35rem;
          display: none;
      }
      .month-dropdown-menu.open { display: block; }
      .month-dropdown-item {
          width: 100%;
          text-align: left;
          appearance: none;
          border: none;
          background: transparent;
          color: var(--text, #0f172a);
          font-family: inherit;
          font-size: 0.84rem;
          font-weight: 500;
          padding: 0.46rem 0.68rem;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
      }
      .month-dropdown-item:hover { background: rgba(37, 99, 235, 0.08); }
      .month-dropdown-item.active { background: #2563eb; color: #ffffff; font-weight: 700; }
      body.dark-mode .month-dropdown-menu {
          background: #0f172a;
          border-color: rgba(148, 163, 184, 0.25);
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
      }
      body.dark-mode .month-dropdown-item { color: #e2e8f0; }
      body.dark-mode .month-dropdown-item:hover { background: rgba(59, 130, 246, 0.2); }
      body.dark-mode .month-dropdown-item.active { background: #2563eb; color: #ffffff; }
    `;
    document.head.appendChild(styleEl);
}

function renderCalendarGridHTML() {
    ensureCalendarStylesInjected();
    const nowFallback = new Date();
    const year = (typeof state.calYear === "number" && !Number.isNaN(state.calYear))
        ? state.calYear
        : (state.calYear = nowFallback.getFullYear());
    const month = (typeof state.calMonth === "number" && !Number.isNaN(state.calMonth))
        ? state.calMonth
        : (state.calMonth = nowFallback.getMonth());
    const monthTitle = `${CALENDAR_MONTH_NAMES[month]} ${year}`;

    // Monday-first weekday offset (0 = Mon ... 6 = Sun)
    const firstDayJs = new Date(year, month, 1).getDay();
    const leadingEmpty = (firstDayJs + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const filteredEvents = getFilteredEvents();
    const cells = [];

    // 1. Leading muted days from previous month
    for (let i = leadingEmpty - 1; i >= 0; i--) {
        const prevDay = daysInPrevMonth - i;
        cells.push(`<div class="cal-cell muted"><span class="cal-day-num">${prevDay}</span></div>`);
    }

    // 2. Active days of the selected month
    for (let day = 1; day <= daysInMonth; day++) {
        const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const isToday = iso === TODAY_ISO;
        const isSelected = iso === state.selectedDate;
        const dayEvents = filteredEvents.filter((ev) => getEventIsoDate(ev) === iso);

        const pillsHtml = dayEvents
            .map((ev) => {
                const matchedSub = getSubmissionMatchForEvent(ev.title);
                const isDenied = matchedSub?.status === "Denied";
                const evGroup = ev.category || ev.group || "";
                const isAcademic = evGroup === "UM academic" || ev.feedType === "academic";
                const pillClass = isDenied
                    ? "cal-pill denied"
                    : isAcademic
                        ? "cal-pill amber"
                        : "cal-pill";
                return `
                  <div class="${pillClass}" data-open-event="${ev.id}" title="${ev.title}">
                    ${isDenied ? `[DENIED] ${ev.title}` : ev.title}
                  </div>
                  <span class="cal-dot ${isAcademic ? "amber" : ""}"></span>
                `;
            })
            .join("");

        cells.push(`
          <div class="cal-cell ${isToday || isSelected ? "today" : ""}" data-cal-date="${iso}">
            <span class="cal-day-num ${isToday ? "today-badge" : ""}">${day}</span>
            ${pillsHtml}
          </div>
        `);
    }

    // 3. Trailing muted days from next month to complete the 7-column row
    const remainder = cells.length % 7;
    if (remainder !== 0) {
        const trailing = 7 - remainder;
        for (let nextDay = 1; nextDay <= trailing; nextDay++) {
            cells.push(`<div class="cal-cell muted"><span class="cal-day-num">${nextDay}</span></div>`);
        }
    }

    return `
      <div class="card cal-card">
        <div class="cal-header">
          <div>
            <h2 class="cal-month-title">${monthTitle}</h2>
            <div class="cal-legend">
              <span><i class="legend-dot blue"></i> FCSIT event</span>
              <span><i class="legend-dot amber"></i> UM academic / holiday</span>
            </div>
          </div>
          <div class="cal-nav-btns">
            <button class="cal-nav-btn" id="calPrevMonthBtn" type="button" aria-label="Previous month">‹</button>
            <button class="cal-nav-btn" id="calTodayBtn" type="button">Today</button>
            <button class="cal-nav-btn" id="calNextMonthBtn" type="button" aria-label="Next month">›</button>
          </div>
        </div>

        <div class="cal-weekdays mono">
          <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
        </div>

        <div class="cal-grid">
          ${cells.join("")}
        </div>
      </div>
    `;
}

function renderCalendarView() {
    if (!eventsData.length) return;
    if (typeof state.calYear !== "number" || Number.isNaN(state.calYear)) state.calYear = new Date().getFullYear();
    if (typeof state.calMonth !== "number" || Number.isNaN(state.calMonth)) state.calMonth = new Date().getMonth();
    const isStudent = state.user?.role === "student";
    const currentYmPrefix = `${state.calYear}-${String(state.calMonth + 1).padStart(2, "0")}`;

    // Filter feed announcements to match active filters + currently viewed month (falls back to all filtered if month has 0)
    const allFiltered = getFilteredEvents();
    const monthFiltered = allFiltered.filter((e) => getEventIsoDate(e).startsWith(currentYmPrefix));
    const feedItems = monthFiltered.length ? monthFiltered : allFiltered;

    const featured =
        monthFiltered.find((e) => e.id === state.selectedEventId) ||
        monthFiltered[0] ||
        eventsData.find((e) => e.id === state.selectedEventId) ||
        eventsData[0];
    const featuredSub = getSubmissionMatchForEvent(featured.title);
    const featuredDenied = featuredSub?.status === "Denied";

    // Ensure the dropdown always includes the currently viewed year/month even if the user arrows past 2028 or before Oct 2026
    const hasCurrentInOptions = CALENDAR_MONTH_OPTIONS.some(
        (opt) => opt.year === state.calYear && opt.month === state.calMonth
    );
    const effectiveOptions = hasCurrentInOptions
        ? CALENDAR_MONTH_OPTIONS
        : [
            {
                year: state.calYear,
                month: state.calMonth,
                value: currentYmPrefix,
                label: `${CALENDAR_MONTH_NAMES[state.calMonth]} ${state.calYear}`
            },
            ...CALENDAR_MONTH_OPTIONS
        ];

    const activeMonthLabel = `${CALENDAR_MONTH_NAMES[state.calMonth]} ${state.calYear}`;
    const monthOptionsHtml = effectiveOptions.map((opt) => {
        const isSelected = opt.year === state.calYear && opt.month === state.calMonth;
        return `
          <button
            type="button"
            class="month-dropdown-item ${isSelected ? "active" : ""}"
            data-month-val="${opt.value}"
            role="option"
            aria-selected="${isSelected}"
          >
            <span>${opt.label}</span>
            ${isSelected ? "<span>✓</span>" : ""}
          </button>
        `;
    }).join("");

    const feedHtml = feedItems.length
        ? feedItems
            .map((item) => {
                const matchedSub = getSubmissionMatchForEvent(item.title);
                const isDenied = matchedSub?.status === "Denied";
                return `
          <div class="feed-item" data-open-event="${item.id}">
            <div class="feed-meta mono ${item.feedType}" style="${isDenied ? "color:#dc2626;" : ""}">${isDenied ? "DENIED BY ADMIN" : item.feedLabel}</div>
            <h3 class="feed-item-title" style="${isDenied ? "color:#dc2626;" : ""}">${isDenied ? `[DENIED] ${item.title}` : item.title}</h3>
            <p class="feed-item-desc">${isDenied ? `Marked as Denied by admin${matchedSub.adminNote ? ` — Reason: ${matchedSub.adminNote}` : "."}` : item.tagline}</p>
            <div class="feed-item-foot mono">${item.time} · ${item.venue}</div>
          </div>
        `;
            })
            .join("")
        : `<p class="feed-sub">No matching announcements for this filter.</p>`;

    appContent.innerHTML = `
    <p class="breadcrumb mono">${isStudent ? "STUDENT PAGE" : "ADMIN VIEW"} / CALENDAR &amp; ANNOUNCEMENTS</p>
    <div class="page-header-row">
      <div>
        <h1 class="page-title">${isStudent ? "Student Campus Hub" : "Campus Schedule Overview"}</h1>
        <p class="page-subtitle">Welcome, ${state.user?.name || "Member"} · Discover approved events across FCSIT.</p>
      </div>
      ${
        isStudent
            ? `<div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              <button class="btn-edit" id="goMySubmissionsBtn" type="button">My submissions (${submissionsQueue.length})</button>
              <button class="btn-primary" id="goSubmitBtn" type="button">+ Submit an event</button>
            </div>`
            : `<button class="btn-primary" id="goAdminBtn" type="button">Open Admin Approval Queue →</button>`
    }
    </div>

    <div class="filter-strip">
      <div class="filter-left">
        <button class="pill-btn ${state.quickFilter === "All events" ? "active" : ""}" data-quick="All events" type="button">All events</button>
        <button class="pill-btn ${state.quickFilter === "FCSIT events" ? "active" : ""}" data-quick="FCSIT events" type="button">FCSIT events</button>
        <button class="pill-btn amber-pill ${state.quickFilter === "UM academic" ? "active" : ""}" data-quick="UM academic" type="button">UM academic</button>
        <select class="select-pill" id="categorySelect" aria-label="Category filter">
          <option value="All" ${state.categoryFilter === "All" ? "selected" : ""}>Category ▾</option>
          <option value="Talks & workshops" ${state.categoryFilter === "Talks & workshops" ? "selected" : ""}>Talks &amp; workshops</option>
          <option value="UM academic / holiday" ${state.categoryFilter === "UM academic / holiday" ? "selected" : ""}>UM academic / holiday</option>
          <option value="Community meetup" ${state.categoryFilter === "Community meetup" ? "selected" : ""}>Community meetup</option>
        </select>
        <div class="month-dropdown-wrap" id="monthDropdownWrap">
          <button
            type="button"
            class="select-pill month-dropdown-btn"
            id="monthDropdownBtn"
            aria-haspopup="listbox"
            aria-expanded="${state.monthMenuOpen}"
          >
            <span>${activeMonthLabel}</span>
            <span style="font-size:0.75rem; opacity:0.8;">▾</span>
          </button>
          <div class="month-dropdown-menu ${state.monthMenuOpen ? "open" : ""}" id="monthDropdownMenu" role="listbox">
            ${monthOptionsHtml}
          </div>
        </div>
      </div>
      <button class="clear-link" id="clearFiltersBtn" type="button">Clear filters</button>
    </div>

    <div class="calendar-feed-grid">
      ${renderCalendarGridHTML()}
      <div class="card" id="announcementsSection">
        <div class="feed-head">
          <div>
            <span class="event-kicker mono" style="margin-bottom:0.2rem;">ANNOUNCEMENTS</span>
            <h2 class="feed-title">The campus feed</h2>
            <p class="feed-sub">${monthFiltered.length ? `${CALENDAR_MONTH_NAMES[state.calMonth]} ${state.calYear} updates.` : "Showing upcoming & recent campus updates."}</p>
          </div>
          <span class="live-badge mono">LIVE</span>
        </div>
        ${feedHtml}
      </div>
    </div>

    <div class="featured-strip">
      <div class="featured-left">
        <div class="featured-date mono">${featured.displayDate}</div>
        <div>
          <h3 class="featured-title" style="${featuredDenied ? "color:#dc2626;" : ""}">${featuredDenied ? `[DENIED] ${featured.title}` : featured.title}</h3>
          <p class="featured-meta">${featuredDenied ? "Denied by admin · Not active" : `${featured.time} · ${featured.venue}, FCSIT · ${featured.organizer}`}</p>
        </div>
      </div>
      <button class="btn-primary" data-open-event="${featured.id}" type="button">View event →</button>
    </div>

    <p class="footnote mono">All times MYT (UTC+8) · Synced to current date (${TODAY_ISO}) · Verify academic dates against the official UM calendar.</p>
  `;

    bindCalendarEvents();
}

function renderRemindersView() {
    const saved = eventsData.filter((e) => state.reminders[e.id]);
    const listHtml = saved.length
        ? saved
            .map(
                (ev) => `
          <div class="feed-item" data-open-event="${ev.id}">
            <div class="feed-meta mono reminder">${ev.displayDate}</div>
            <h3 class="feed-item-title">${ev.title}</h3>
            <p class="feed-item-desc">${ev.time} · ${ev.venue}</p>
          </div>
        `
            )
            .join("")
        : `<p class="feed-sub">No reminders enabled yet. Open any event to toggle "Remind me".</p>`;

    appContent.innerHTML = `
    <p class="breadcrumb mono">STUDENT PAGE / MY REMINDERS</p>
    <div class="page-header-row">
      <div>
        <h1 class="page-title">My reminders</h1>
        <p class="page-subtitle">Events you have flagged for upcoming reminders.</p>
      </div>
    </div>
    <div class="card">${listHtml}</div>
  `;

    appContent.querySelectorAll("[data-open-event]").forEach((el) => {
        el.addEventListener("click", () => openEventDetails(el.dataset.openEvent));
    });
}

function renderEventDetailsView() {
    const ev =
        eventsData.find((e) => e.id === state.selectedEventId) || eventsData[0];
    const isReminded = Boolean(state.reminders[ev.id]);
    const matchedSub = getSubmissionMatchForEvent(ev.title);
    const isDenied = matchedSub?.status === "Denied";
    const allowGoogleCal = canAddEventToGoogleCalendar(ev);
    const eventYear = getEventIsoDate(ev).slice(0, 4) || String(REAL_NOW.getFullYear());

    const agendaHtml = (ev.agenda || [])
        .map(
            (row) => `
      <div class="agenda-row">
        <span class="agenda-time mono">${row.time}</span>
        <span>${row.item}</span>
      </div>
    `
        )
        .join("");

    appContent.innerHTML = `
    <button class="back-link" id="backToCalBtn" type="button">← Back to calendar</button>
    <p class="event-kicker mono">EVENT / FCSIT COMMUNITY</p>
    <h1 class="page-title" style="${isDenied ? "color:#dc2626;" : ""}">${isDenied ? `[DENIED] ${ev.title}` : ev.title}</h1>
    <p class="page-subtitle">${isDenied ? `This event submission was marked as DENIED by admin${matchedSub.adminNote ? ` (${matchedSub.adminNote})` : ""}.` : ev.tagline}</p>

    <div class="hero-banner">
      <div>
        <span class="brand-meta mono" style="margin:0;">DEVSYNC / ${eventYear}</span>
        <h2>${isDenied ? "DENIED BY ADMIN" : ev.bannerTitle}</h2>
        <p>${isDenied ? (matchedSub.adminNote || "Not approved for campus event schedule.") : ev.bannerSub}</p>
      </div>
      <div class="date-badge-big mono">${ev.badgeDay}<br />${ev.badgeMonth}</div>
    </div>

    <div class="details-grid">
      <div class="card">
        <h2 class="feed-title" style="margin-bottom:0.6rem;">About this event</h2>
        <p class="feed-item-desc" style="margin-bottom:1.5rem;">${ev.description}</p>
        <p class="meta-label mono">THE DAY AT A GLANCE</p>
        ${agendaHtml}
      </div>

      <div class="card">
        <div class="meta-block">
          <div class="meta-label mono">DATE &amp; TIME</div>
          <div><strong>${ev.fullDate}</strong></div>
          <div class="feed-sub">${ev.time}</div>
        </div>
        <div class="meta-block">
          <div class="meta-label mono">VENUE</div>
          <div><strong>${ev.venue}</strong></div>
          <div class="feed-sub">${ev.venueSub}</div>
        </div>
        <div class="meta-block">
          <div class="meta-label mono">ORGANIZER</div>
          <div><strong>${ev.organizer}</strong></div>
          <div class="feed-sub">${ev.organizerSub}</div>
        </div>

        <div class="toggle-row">
          <div>
            <div><strong>Remind me</strong></div>
            <div class="feed-sub">1 day before the event</div>
          </div>
          <label class="switch">
            <input id="reminderToggle" type="checkbox" ${isReminded ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </div>

        ${
        allowGoogleCal
            ? `<a class="btn-primary" style="width:100%;" href="${buildGoogleCalendarLink(ev)}" target="_blank" rel="noopener">
                Add to Google Calendar
              </a>
              <p class="feed-sub" style="text-align:center; margin-top:0.45rem;">Approved event · Opens Google Calendar to confirm.</p>`
            : `<button class="btn-edit" style="width:100%; opacity:0.6; cursor:not-allowed;" type="button" disabled>
                Google Calendar Unavailable (Not Approved)
              </button>
              <p class="feed-sub" style="text-align:center; margin-top:0.45rem; color:${getStatusColor(matchedSub?.status)};">
                Status: ${matchedSub?.status || "Pending Approval"} · Only approved events can be added to Google Calendar.
              </p>`
    }
      </div>
    </div>

    <div class="upcoming-strip">
      <div><strong class="mono" style="color:var(--amber-text); margin-right:0.6rem;">UPCOMING</strong> Save the date. Keep your schedule in sync.</div>
      <div class="mono" style="color:var(--amber-text); font-size:0.75rem;">Category: ${ev.categoryLabel}</div>
    </div>
  `;

    document.getElementById("backToCalBtn").addEventListener("click", () => {
        state.view = "calendar";
        render();
    });

    document.getElementById("reminderToggle").addEventListener("change", (e) => {
        state.reminders[ev.id] = e.target.checked;
    });
}

function parseMinutes(timeStr) {
    const [hh, mm] = timeStr.split(":").map(Number);
    return hh * 60 + mm;
}

function formatAmPm(time24) {
    const [hh, mm] = timeStrToParts(time24);
    const period = hh >= 12 ? "PM" : "AM";
    const hour12 = hh % 12 === 0 ? 12 : hh % 12;
    return `${String(hour12).padStart(2, "0")}:${String(mm).padStart(2, "0")} ${period}`;
}

function timeStrToParts(time24) {
    return time24.split(":").map(Number);
}

function formatShortUtcDate(dateObj) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const dayStr = String(dateObj.getUTCDate()).padStart(2, "0");
    const monStr = months[dateObj.getUTCMonth()];
    const yrStr = dateObj.getUTCFullYear();
    return `${dayStr} ${monStr} ${yrStr}`;
}

function formatSubmissionDateTime(isoDate, startTime, endTime) {
    const [y, m, d] = isoDate.split("-").map(Number);
    const startDateObj = new Date(Date.UTC(y, m - 1, d));
    const isNextDay = parseMinutes(endTime) <= parseMinutes(startTime);
    const endDateObj = new Date(
        Date.UTC(y, m - 1, d + (isNextDay ? 1 : 0))
    );

    const startFormatted = formatAmPm(startTime);
    const endFormatted = formatAmPm(endTime);
    const startLabel = `${formatShortUtcDate(startDateObj)} · ${startFormatted}`;

    if (isNextDay) {
        return `${startLabel} – ${formatShortUtcDate(endDateObj)} · ${endFormatted} MYT (+1 day)`;
    }
    return `${startLabel}–${endFormatted} MYT`;
}

function buildTimeSlots() {
    const slots = [];
    for (let hour = 5; hour <= 23; hour++) {
        for (const min of ["00", "30"]) {
            slots.push(`${String(hour).padStart(2, "0")}:${min}`);
        }
    }
    return slots;
}

function renderMiniCalendarHTML(selectedIso, year, monthIndex) {
    const firstDayOfMonth = new Date(Date.UTC(year, monthIndex, 1));
    const leadingBlanks = (firstDayOfMonth.getUTCDay() + 6) % 7;
    const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    const mm = String(monthIndex + 1).padStart(2, "0");
    const buttons = [];

    for (let i = 0; i < leadingBlanks; i++) {
        buttons.push(`<button type="button" class="mini-cal-day" disabled aria-hidden="true"></button>`);
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const dd = String(d).padStart(2, "0");
        const iso = `${year}-${mm}-${dd}`;
        const isSelected = iso === selectedIso;
        buttons.push(
            `<button type="button" class="mini-cal-day ${isSelected ? "selected" : ""}" data-pick-date="${iso}">${d}</button>`
        );
    }

    return `
    <div class="mini-cal-box">
      <div class="mini-cal-header">
        <button type="button" class="icon-btn" id="miniCalPrevBtn" aria-label="Previous month">‹</button>
        <span>${CALENDAR_MONTH_NAMES[monthIndex]} ${year}</span>
        <button type="button" class="icon-btn" id="miniCalNextBtn" aria-label="Next month">›</button>
      </div>
      <div class="mini-cal-weekdays mono">
        <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
      </div>
      <div class="mini-cal-days">${buttons.join("")}</div>
    </div>
  `;
}

function renderTimeScrollPanelHTML(startTime, endTime) {
    const slots = buildTimeSlots();
    const isNextDay = parseMinutes(endTime) <= parseMinutes(startTime);

    const startHtml = slots
        .map(
            (t) => `<button type="button" class="time-slot-btn mono ${t === startTime ? "active" : ""}" data-start-time="${t}">${formatAmPm(t)}</button>`
        )
        .join("");
    const endHtml = slots
        .map(
            (t) => `<button type="button" class="time-slot-btn mono ${t === endTime ? "active" : ""}" data-end-time="${t}">${formatAmPm(t)}</button>`
        )
        .join("");

    return `
    <div class="time-wheel-panel">
      <div class="time-wheels-row">
        <div>
          <div class="time-wheel-col-label mono">START (5AM–11:30PM)</div>
          <div class="time-scroll-list" id="startTimeList">${startHtml}</div>
        </div>
        <div>
          <div class="time-wheel-col-label mono">END ${isNextDay ? "(NEXT DAY)" : "(5AM–11:30PM)"}</div>
          <div class="time-scroll-list" id="endTimeList">${endHtml}</div>
        </div>
      </div>
    </div>
  `;
}

function loadSubmissionIntoEditForm(idx) {
    const target = submissionsQueue[idx];
    if (!target) return;

    if (!canStudentEditSubmission(target)) {
        state.view = "submissions";
        render();
        const fb = document.getElementById("subTrackerFeedback");
        if (fb) {
            fb.style.color = "#dc2626";
            fb.textContent =
                target.status === "Needs Edit"
                    ? "Cannot edit: students can only edit within at most 3 days after the admin labels it Needs Edit."
                    : "Editing is no longer available for this submission.";
        }
        return;
    }

    state.editingSubmissionIndex = idx;
    state.view = "submit";
    renderStudentSubmitView();

    const titleEl = document.getElementById("subTitle");
    const catEl = document.getElementById("subCat");
    const venueEl = document.getElementById("subVenue");
    const orgEl = document.getElementById("subOrg");
    const descEl = document.getElementById("subDesc");

    if (titleEl) titleEl.value = target.title || "";
    if (catEl && target.category) catEl.value = target.category;
    if (venueEl) venueEl.value = target.venue || "Hall A, FCSIT";
    if (orgEl) orgEl.value = target.organizer || "Computer Science Society";
    if (descEl) descEl.value = target.description || "";
}

async function deleteStudentSubmission(idx, returnView = "submit") {
    const target = submissionsQueue[idx];
    if (!target) return;

    try {
        await fetch(`/api/submissions/${idx}`, {method: "DELETE"});
    } catch {
        // Fallback to local state removal if endpoint isn't present
    }

    submissionsQueue.splice(idx, 1);
    if (state.editingSubmissionIndex === idx) {
        state.editingSubmissionIndex = null;
    } else if (
        state.editingSubmissionIndex !== null &&
        state.editingSubmissionIndex > idx
    ) {
        state.editingSubmissionIndex -= 1;
    }
    reindexSubmissions();

    if (returnView === "submissions") {
        renderStudentSubmissionsPageView();
        const fb = document.getElementById("subTrackerFeedback");
        if (fb) fb.textContent = `Deleted submission "${target.title}".`;
    } else {
        renderStudentSubmitView();
        const fb = document.getElementById("formFeedback");
        if (fb) fb.textContent = `Deleted submission "${target.title}".`;
    }
}

function renderStudentSubmissionCardHTML(q, returnView) {
    const color = getStatusColor(q.status);
    const badgeStyle = getStatusBadgeInlineStyle(q.status);
    const needsReason = q.status === "Denied" || q.status === "Needs Edit";

    return `
    <div class="queue-card" style="${q.status === "Denied" ? "border-color:#dc2626;" : q.status === "Approved" || q.status === "Published" ? "border-color:#16a34a;" : ""}">
      <div class="queue-top">
        <div>
          <strong style="color:${q.status === "Denied" ? "#dc2626" : "inherit"};">${q.title}</strong>
          <div class="feed-sub">${q.organizer} · ${q.category}</div>
        </div>
        <span class="status-badge ${q.statusClass}" style="${badgeStyle}">${q.status}</span>
      </div>
      <div class="feed-item-foot mono" style="margin-top:0.55rem; display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
        <span>${q.meta}</span>
        <span style="color:${color}; font-weight:600;">${q.actionText}</span>
      </div>
      ${
        q.adminNote
            ? `<div class="feed-sub" style="margin-top:0.45rem; padding:0.5rem 0.65rem; border-radius:6px; border-left:3px solid ${color}; background:${q.status === "Denied" ? "rgba(220,38,38,0.10)" : "rgba(217,119,6,0.10)"};">
              <strong style="color:${color};">Admin explanation (${q.status}):</strong> ${q.adminNote}
            </div>`
            : needsReason
                ? `<div class="feed-sub" style="margin-top:0.45rem; color:${color};">
                Marked as <strong>${q.status}</strong> by admin (no detailed note provided).
              </div>`
                : ""
    }
      <div class="admin-actions" style="margin-top:0.65rem; display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
        ${
        q.canEdit
            ? `<button class="btn-edit" type="button" data-student-edit="${q.index}">Edit (${q.editWindowText})</button>`
            : `<span class="mono" style="font-size:0.7rem; opacity:0.72;">${q.editWindowText}</span>`
    }
        <button class="btn-edit" style="${RED_DANGER_BTN_STYLE}" type="button" data-student-delete="${q.index}" data-return-view="${returnView}">Delete</button>
      </div>
    </div>
  `;
}

function renderStudentSubmissionsPageView() {
    reindexSubmissions();
    const tabs = ["All", "Pending Review", "Approved", "Needs Edit", "Denied", "Published"];
    const mappedQueue = submissionsQueue.map(mapSubmissionItem);
    const filtered = mappedQueue.filter(
        (q) => state.studentSubTab === "All" || q.status === state.studentSubTab
    );

    const cardsHtml = filtered.length
        ? filtered.map((q) => renderStudentSubmissionCardHTML(q, "submissions")).join("")
        : `<p class="feed-sub">No submitted events in "${state.studentSubTab}".</p>`;

    appContent.innerHTML = `
    <p class="breadcrumb mono">STUDENT PAGE / MY SUBMISSIONS</p>
    <div class="page-header-row">
      <div>
        <h1 class="page-title">My Submitted Events</h1>
        <p class="page-subtitle">Track whether your events are <strong style="color:#16a34a;">Approved</strong>, <strong style="color:#dc2626;">Denied</strong>, or <strong style="color:#d97706;">Needs Edit</strong> (editable at most 3 days after admin marks Needs Edit).</p>
      </div>
      <button class="btn-primary" id="newProposalFromTrackerBtn" type="button">+ Submit an event</button>
    </div>

    <div class="card">
      <div class="queue-tabs">
        ${tabs
        .map(
            (t) =>
                `<button class="queue-tab ${state.studentSubTab === t ? "active" : ""}" data-subtab="${t}" type="button" style="${t === "Approved" || t === "Published" ? "color:#16a34a;" : t === "Denied" ? "color:#dc2626;" : ""}">${t}</button>`
        )
        .join("")}
      </div>

      ${cardsHtml}

      <p id="subTrackerFeedback" class="feed-sub" style="color:var(--electric); font-weight:600; margin-top:0.65rem;"></p>
    </div>
  `;

    document.getElementById("newProposalFromTrackerBtn")?.addEventListener("click", () => {
        state.editingSubmissionIndex = null;
        state.view = "submit";
        render();
    });

    appContent.querySelectorAll("[data-subtab]").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.studentSubTab = btn.dataset.subtab;
            renderStudentSubmissionsPageView();
        });
    });

    appContent.querySelectorAll("[data-student-edit]").forEach((btn) => {
        btn.addEventListener("click", () => {
            loadSubmissionIntoEditForm(Number(btn.dataset.studentEdit));
            window.scrollTo({top: 0, behavior: "smooth"});
        });
    });

    appContent.querySelectorAll("[data-student-delete]").forEach((btn) => {
        btn.addEventListener("click", () => {
            deleteStudentSubmission(Number(btn.dataset.studentDelete), btn.dataset.returnView || "submissions");
        });
    });
}

function renderStudentSubmitView() {
    reindexSubmissions();
    const mappedQueue = submissionsQueue.map(mapSubmissionItem);
    const formattedDateTime = formatSubmissionDateTime(
        state.submitDate,
        state.submitStartTime,
        state.submitEndTime
    );
    const isNextDay =
        parseMinutes(state.submitEndTime) <= parseMinutes(state.submitStartTime);
    const isEditing = state.editingSubmissionIndex !== null;

    const statusListHtml = mappedQueue.length
        ? mappedQueue.map((q) => renderStudentSubmissionCardHTML(q, "submit")).join("")
        : `<p class="feed-sub">No submissions yet. Submit a proposal on the left.</p>`;

    appContent.innerHTML = `
    <p class="breadcrumb mono">STUDENT PAGE / SOCIETY SUBMISSION</p>
    <div class="page-header-row">
      <div>
        <h1 class="page-title">Submit a society event</h1>
        <p class="page-subtitle">Needs Edit items can be edited within at most 3 days after admin labels Needs Edit; new items can also be edited within 1 hour or deleted if sent by mistake.</p>
      </div>
      <button class="btn-edit" id="openFullSubmissionsPageBtn" type="button">Open My Submissions Page →</button>
    </div>

    <div class="workspace-grid">
      <div class="card">
        <h2 class="feed-title">${isEditing ? "Edit event proposal" : "New event proposal"}</h2>
        <p class="event-kicker mono" style="margin-top:0.15rem;">STUDENT SUBMISSION FORM</p>
        <form id="submissionForm">
          <div class="form-group">
            <label for="subTitle">Event title *</label>
            <input id="subTitle" class="form-control" type="text" placeholder="e.g., AI & Data Workshop" required />
          </div>
          <div class="form-group">
            <label for="subCat">Category *</label>
            <select id="subCat" class="form-control">
              <option>Talks &amp; workshops</option>
              <option>Community meetup</option>
              <option>Competition</option>
              <option>Announcement</option>
            </select>
          </div>
          <div class="form-group">
            <label>Date &amp; time *</label>
            <div class="picker-grid">
              ${renderMiniCalendarHTML(state.submitDate, state.submitCalYear, state.submitCalMonth)}
              ${renderTimeScrollPanelHTML(state.submitStartTime, state.submitEndTime)}
            </div>
            <input id="subDate" class="form-control mono" type="text" value="${formattedDateTime}" readonly required />
            <div class="formatted-dt-preview mono">
              Selected: ${formattedDateTime}${isNextDay ? " · End time rolls over to next day" : ""}
            </div>
          </div>
          <div class="form-group">
            <label for="subVenue">Venue *</label>
            <input id="subVenue" class="form-control" type="text" value="Hall A, FCSIT" required />
          </div>
          <div class="form-group">
            <label for="subOrg">Organizer *</label>
            <input id="subOrg" class="form-control" type="text" value="Computer Science Society" required />
          </div>
          <div class="form-group">
            <label for="subDesc">Description *</label>
            <textarea id="subDesc" class="form-control" rows="3">A day of ideas, builds, and connections. Open to the FCSIT community.</textarea>
          </div>
          <div style="display:flex; gap:0.55rem; flex-wrap:wrap;">
            <button class="btn-primary" style="flex:1;" type="submit">
              ${isEditing ? "Save updated proposal" : "Submit for admin review"}
            </button>
            ${
        isEditing
            ? `<button class="btn-edit" id="cancelEditBtn" type="button">Cancel edit</button>`
            : ""
    }
          </div>
          <p id="formFeedback" class="feed-sub" style="color:var(--electric); margin-top:0.6rem;"></p>
        </form>
      </div>

      <div class="card">
        <h2 class="feed-title">Submission status tracker</h2>
        <p class="event-kicker mono" style="margin-top:0.15rem;">STUDENT TRACKER · NEEDS EDIT ≤3 DAYS AFTER LABEL</p>
        ${statusListHtml}
      </div>
    </div>
  `;

    document.getElementById("openFullSubmissionsPageBtn")?.addEventListener("click", () => {
        state.view = "submissions";
        render();
    });

    document.getElementById("miniCalPrevBtn")?.addEventListener("click", () => {
        const prev = new Date(Date.UTC(state.submitCalYear, state.submitCalMonth - 1, 1));
        state.submitCalYear = prev.getUTCFullYear();
        state.submitCalMonth = prev.getUTCMonth();
        renderStudentSubmitView();
    });

    document.getElementById("miniCalNextBtn")?.addEventListener("click", () => {
        const next = new Date(Date.UTC(state.submitCalYear, state.submitCalMonth + 1, 1));
        state.submitCalYear = next.getUTCFullYear();
        state.submitCalMonth = next.getUTCMonth();
        renderStudentSubmitView();
    });

    appContent.querySelectorAll("[data-pick-date]").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.submitDate = btn.dataset.pickDate;
            renderStudentSubmitView();
        });
    });

    appContent.querySelectorAll("[data-start-time]").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.submitStartTime = btn.dataset.startTime;
            renderStudentSubmitView();
        });
    });

    appContent.querySelectorAll("[data-end-time]").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.submitEndTime = btn.dataset.endTime;
            renderStudentSubmitView();
        });
    });

    appContent.querySelectorAll("[data-student-edit]").forEach((btn) => {
        btn.addEventListener("click", () => {
            loadSubmissionIntoEditForm(Number(btn.dataset.studentEdit));
            window.scrollTo({top: 0, behavior: "smooth"});
        });
    });

    appContent.querySelectorAll("[data-student-delete]").forEach((btn) => {
        btn.addEventListener("click", () => {
            deleteStudentSubmission(Number(btn.dataset.studentDelete), btn.dataset.returnView || "submit");
        });
    });

    document.getElementById("cancelEditBtn")?.addEventListener("click", () => {
        state.editingSubmissionIndex = null;
        renderStudentSubmitView();
    });

    document.getElementById("submissionForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
            title: document.getElementById("subTitle").value.trim(),
            category: document.getElementById("subCat").value,
            dateTime: document.getElementById("subDate").value,
            venue: document.getElementById("subVenue").value.trim(),
            organizer: document.getElementById("subOrg").value.trim(),
            description: document.getElementById("subDesc").value.trim()
        };

        if (state.editingSubmissionIndex !== null) {
            const idx = state.editingSubmissionIndex;
            const existing = submissionsQueue[idx];
            if (!existing || !canStudentEditSubmission(existing)) {
                state.editingSubmissionIndex = null;
                renderStudentSubmitView();
                document.getElementById("formFeedback").textContent =
                    existing?.status === "Needs Edit"
                        ? "Cannot save edit: the 3-day window after the admin labeled Needs Edit has expired."
                        : "Cannot save edit: the edit window has closed.";
                return;
            }

            const updatedItem = {
                ...existing,
                ...payload,
                status: "Pending Review",
                needsEditMarkedAt: null,
                adminNote: ""
            };

            try {
                const patchRes = await fetch(`/api/submissions/${idx}`, {
                    method: "PATCH",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify(updatedItem)
                });
                if (patchRes.ok) {
                    const serverUpdated = await patchRes.json();
                    submissionsQueue[idx] = {
                        ...existing,
                        ...serverUpdated,
                        status: "Pending Review",
                        needsEditMarkedAt: null,
                        submittedAt: existing.submittedAt
                    };
                } else {
                    submissionsQueue[idx] = updatedItem;
                }
            } catch {
                submissionsQueue[idx] = updatedItem;
            }

            state.editingSubmissionIndex = null;
            reindexSubmissions();
            renderStudentSubmitView();
            document.getElementById("formFeedback").textContent =
                "Updated your proposal and sent it back for admin review!";
            return;
        }

        const res = await fetch("/api/submissions", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(payload)
        });
        const created = await res.json();
        submissionsQueue.unshift({
            ...created,
            submittedAt: Date.now(),
            needsEditMarkedAt: null,
            adminNote: "",
            index: 0
        });
        reindexSubmissions();
        renderStudentSubmitView();
        document.getElementById("formFeedback").textContent =
            "Submitted! It awaits admin approval before publishing to the calendar.";
    });
}

async function applyAdminStatusChange(idx, nextStatus, noteText) {
    const current = submissionsQueue[idx];
    if (!current) return;

    const trimmedNote = (noteText ?? "").trim();
    const markedAt =
        nextStatus === "Needs Edit"
            ? (current.status === "Needs Edit" && current.needsEditMarkedAt
                ? current.needsEditMarkedAt
                : Date.now())
            : null;

    const payload = {
        status: nextStatus,
        needsEditMarkedAt: markedAt,
        adminNote: trimmedNote,
        reason: trimmedNote
    };

    try {
        const res = await fetch(`/api/submissions/${idx}/status`, {
            method: "PATCH",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(payload)
        });
        if (res.ok) {
            const updated = await res.json();
            submissionsQueue[idx] = {
                ...current,
                ...updated,
                status: nextStatus,
                needsEditMarkedAt: markedAt,
                adminNote: updated.adminNote || updated.reason || trimmedNote,
                submittedAt: current.submittedAt,
                index: idx
            };
        } else {
            submissionsQueue[idx] = {
                ...current,
                status: nextStatus,
                needsEditMarkedAt: markedAt,
                adminNote: trimmedNote,
                index: idx
            };
        }
    } catch {
        submissionsQueue[idx] = {
            ...current,
            status: nextStatus,
            needsEditMarkedAt: markedAt,
            adminNote: trimmedNote,
            index: idx
        };
    }

    state.selectedAdminSubmissionIndex = idx;
    renderAdminView();
    const fb = document.getElementById("adminFeedback");
    if (fb) {
        fb.style.color = getStatusColor(nextStatus);
        fb.textContent = `Updated "${submissionsQueue[idx].title}" to ${nextStatus}${trimmedNote ? ` — Reason: "${trimmedNote}"` : ""}.`;
    }
}

async function publishApprovedSubmission(idx) {
    const target = submissionsQueue[idx];
    if (!target) return;

    if (target.status !== "Approved" && target.status !== "Published") {
        const fb = document.getElementById("adminFeedback");
        if (fb) {
            fb.style.color = "#dc2626";
            fb.textContent = `Cannot publish "${target.title}": it must be Approved first (current status: ${target.status}).`;
        }
        return;
    }

    const res = await fetch(`/api/submissions/${idx}/publish`, {
        method: "POST"
    });
    if (res.ok) {
        await loadInitialData();
        state.view = "admin";
        render();
        const fb = document.getElementById("adminFeedback");
        if (fb) {
            fb.style.color = "#16a34a";
            fb.textContent = "Approved event published to the live campus calendar!";
        }
    }
}

function renderAdminInspectorHTML(mappedQueue) {
    if (!state.inspectorOpen) {
        return `
      <div class="card" id="adminInspectorCard">
        <span class="event-kicker mono">ACTIVITY INSPECTOR</span>
        <h2 class="feed-title" style="margin-top:0.2rem;">Details Hidden</h2>
        <p class="feed-sub">Click the <strong>View Details</strong> button on any submission card to inspect its full details and add a reason for Needs Edit or Deny.</p>
      </div>
    `;
    }

    if (!mappedQueue.length) {
        return `
      <div class="card" id="adminInspectorCard">
        <span class="event-kicker mono">ACTIVITY INSPECTOR</span>
        <h2 class="feed-title" style="margin-top:0.2rem;">No Activity Selected</h2>
        <p class="feed-sub">No submissions available to display.</p>
      </div>
    `;
    }

    const activeIdx =
        state.selectedAdminSubmissionIndex !== null &&
        mappedQueue.some((m) => m.index === state.selectedAdminSubmissionIndex)
            ? state.selectedAdminSubmissionIndex
            : mappedQueue[0].index;

    const item = mappedQueue.find((m) => m.index === activeIdx) || mappedQueue[0];
    const raw = submissionsQueue[item.index] || {};
    const isApprovedOrPublished =
        item.status === "Approved" || item.status === "Published";
    const badgeStyle = getStatusBadgeInlineStyle(item.status);

    return `
    <div class="card" id="adminInspectorCard">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.6rem;">
        <div>
          <span class="event-kicker mono">CLEAR ACTIVITY VIEW</span>
          <h2 class="feed-title" style="margin-top:0.2rem;">${item.title}</h2>
        </div>
        <div style="display:flex; align-items:center; gap:0.45rem;">
          <span class="status-badge ${item.statusClass}" style="${badgeStyle}">${item.status}</span>
          <button class="btn-edit" type="button" id="closeInspectorBtn">Close Details</button>
        </div>
      </div>

      <div class="meta-block" style="margin-top:0.85rem;">
        <div class="meta-label mono">ORGANIZER &amp; CATEGORY</div>
        <div><strong>${item.organizer}</strong></div>
        <div class="feed-sub">${item.category}</div>
      </div>

      <div class="meta-block">
        <div class="meta-label mono">DATE &amp; TIME</div>
        <div><strong>${item.dateTime}</strong></div>
      </div>

      <div class="meta-block">
        <div class="meta-label mono">VENUE</div>
        <div><strong>${item.venue}</strong></div>
      </div>

      <div class="meta-block">
        <div class="meta-label mono">EVENT DESCRIPTION</div>
        <div class="feed-item-desc">${raw.description || "No description provided."}</div>
      </div>

      <div class="form-group" style="margin-top:0.85rem;">
        <label for="adminReasonInput">Explanation for Needs Edit / Deny (shown to student)</label>
        <textarea
          id="adminReasonInput"
          class="form-control"
          rows="2"
          placeholder="Explain why edits are needed or why the submission was denied..."
        >${item.adminNote || ""}</textarea>
      </div>

      <div class="admin-actions" style="display:flex; gap:0.5rem; flex-wrap:wrap;">
        <button class="btn-approve" type="button" id="inspectorApproveBtn">Approve</button>
        <button class="btn-edit" type="button" id="inspectorNeedsEditBtn">Needs Edit (With Reason)</button>
        <button class="btn-edit" style="${RED_DANGER_BTN_STYLE}" type="button" id="inspectorDenyBtn">Deny (With Reason)</button>
        <button
          class="btn-publish"
          type="button"
          id="inspectorPublishBtn"
          ${isApprovedOrPublished ? "" : `disabled style="opacity:0.55; cursor:not-allowed;" title="Approve the event first before publishing"`}
        >
          Publish to Calendar
        </button>
      </div>
    </div>
  `;
}

function renderAdminView() {
    reindexSubmissions();
    const tabs = ["All", "Pending Review", "Approved", "Needs Edit", "Denied", "Published"];
    const mappedQueue = submissionsQueue.map(mapSubmissionItem);
    const visibleQueue = mappedQueue.filter(
        (item) => state.queueTab === "All" || item.status === state.queueTab
    );

    const queueHtml = visibleQueue.length
        ? visibleQueue
            .map((q) => {
                const badgeStyle = getStatusBadgeInlineStyle(q.status);
                const color = getStatusColor(q.status);
                const isApprovedOrPublished =
                    q.status === "Approved" || q.status === "Published";
                return `
          <div
            class="queue-card ${state.inspectorOpen && state.selectedAdminSubmissionIndex === q.index ? "selected" : ""}"
            data-submission-card="${q.index}"
          >
            <div class="queue-top">
              <div>
                <strong style="color:${q.status === "Denied" ? "#dc2626" : q.status === "Approved" || q.status === "Published" ? "#16a34a" : "inherit"};">${q.title}</strong>
                <div class="feed-sub">${q.organizer} · ${q.category}</div>
              </div>
              <span class="status-badge ${q.statusClass}" style="${badgeStyle}">${q.status}</span>
            </div>
            <div class="feed-item-foot mono" style="margin-top:0.5rem;">${q.meta}</div>
            ${
                    q.adminNote
                        ? `<div class="feed-sub" style="margin-top:0.45rem; padding:0.4rem 0.55rem; border-radius:6px; border-left:3px solid ${color}; background:${q.status === "Denied" ? "rgba(220,38,38,0.10)" : "rgba(217,119,6,0.10)"};">
                    <strong style="color:${color};">Reason / Note:</strong> ${q.adminNote}
                  </div>`
                        : ""
                }
            <div class="admin-actions">
              <button class="btn-edit" type="button" data-open-inspector="${q.index}">View Details</button>
              <button class="btn-approve" type="button" data-admin-status="${q.index}" data-status="Approved">Approve</button>
              <button class="btn-edit" type="button" data-admin-status="${q.index}" data-status="Needs Edit">Needs Edit</button>
              <button class="btn-edit" style="${RED_DANGER_BTN_STYLE}" type="button" data-admin-status="${q.index}" data-status="Denied">Deny</button>
              <button
                class="btn-publish"
                type="button"
                data-admin-publish="${q.index}"
                ${isApprovedOrPublished ? "" : `disabled style="opacity:0.55; cursor:not-allowed;" title="Approve the event first before publishing"`}
              >
                Publish to Calendar
              </button>
            </div>
          </div>
        `;
            })
            .join("")
        : `<p class="feed-sub">No submissions in "${state.queueTab}".</p>`;

    const inspectorSource = visibleQueue.length ? visibleQueue : mappedQueue;

    appContent.innerHTML = `
    <p class="breadcrumb mono">ADMIN PAGE / APPROVAL &amp; PUBLISHING</p>
    <div class="page-header-row">
      <div>
        <h1 class="page-title">Admin Review &amp; Approval Queue</h1>
        <p class="page-subtitle">Signed in as ${state.user?.name || "Admin"} · Submissions must be <strong>Approved</strong> before they can be published to the live calendar.</p>
      </div>
    </div>

    <div class="workspace-grid">
      <div class="card">
        <div class="queue-tabs">
          ${tabs
        .map(
            (t) =>
                `<button class="queue-tab ${state.queueTab === t ? "active" : ""}" data-qtab="${t}" type="button" style="${t === "Approved" || t === "Published" ? "color:#16a34a;" : t === "Denied" ? "color:#dc2626;" : ""}">${t}</button>`
        )
        .join("")}
        </div>

        ${queueHtml}

        <p id="adminFeedback" class="feed-sub" style="color:var(--electric); font-weight:600;"></p>

        <div class="path-box">
          <div style="font-weight:700; font-size:0.85rem; margin-bottom:0.35rem;">Admin Moderation Workflow</div>
          <div class="mono" style="font-size:0.72rem; color:var(--electric);">
            01 View Details &nbsp;→&nbsp; 02 Approve / Needs Edit (+Reason) / Deny (+Reason) &nbsp;→&nbsp; 03 Publish Approved Event
          </div>
          <div class="feed-sub" style="margin-top:0.3rem;">Only Approved submissions can be published to /api/events and added to students' Google Calendars.</div>
        </div>
      </div>

      ${renderAdminInspectorHTML(inspectorSource)}
    </div>
  `;

    appContent.querySelectorAll("[data-qtab]").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.queueTab = btn.dataset.qtab;
            renderAdminView();
        });
    });

    appContent.querySelectorAll("[data-open-inspector]").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.selectedAdminSubmissionIndex = Number(btn.dataset.openInspector);
            state.inspectorOpen = true;
            renderAdminView();
            document.getElementById("adminInspectorCard")?.scrollIntoView({behavior: "smooth", block: "nearest"});
        });
    });

    document.getElementById("closeInspectorBtn")?.addEventListener("click", () => {
        state.inspectorOpen = false;
        renderAdminView();
    });

    appContent.querySelectorAll("[data-admin-status]").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const idx = Number(btn.dataset.adminStatus);
            const nextStatus = btn.dataset.status;
            const existingNote = submissionsQueue[idx]?.adminNote || "";
            let note = existingNote;

            if (nextStatus === "Needs Edit" || nextStatus === "Denied") {
                const inspectorInput =
                    state.inspectorOpen && state.selectedAdminSubmissionIndex === idx
                        ? document.getElementById("adminReasonInput")?.value
                        : undefined;
                if (inspectorInput && inspectorInput.trim()) {
                    note = inspectorInput.trim();
                } else {
                    const prompted = window.prompt(
                        `Enter the reason for "${nextStatus}" (this will be shown to the student):`,
                        existingNote
                    );
                    if (prompted === null) return;
                    note = prompted.trim();
                }
            }

            await applyAdminStatusChange(idx, nextStatus, note);
        });
    });

    const activeInspectorIdx =
        state.selectedAdminSubmissionIndex !== null &&
        submissionsQueue[state.selectedAdminSubmissionIndex]
            ? state.selectedAdminSubmissionIndex
            : (visibleQueue[0]?.index ?? 0);

    document.getElementById("inspectorApproveBtn")?.addEventListener("click", async () => {
        const note = document.getElementById("adminReasonInput")?.value || "";
        await applyAdminStatusChange(activeInspectorIdx, "Approved", note);
    });

    document.getElementById("inspectorNeedsEditBtn")?.addEventListener("click", async () => {
        const inputEl = document.getElementById("adminReasonInput");
        let note = (inputEl?.value || "").trim();
        if (!note) {
            const prompted = window.prompt(
                "Please enter why this submission needs edits:",
                submissionsQueue[activeInspectorIdx]?.adminNote || ""
            );
            if (prompted === null) return;
            note = prompted.trim();
        }
        await applyAdminStatusChange(activeInspectorIdx, "Needs Edit", note);
    });

    document.getElementById("inspectorDenyBtn")?.addEventListener("click", async () => {
        const inputEl = document.getElementById("adminReasonInput");
        let note = (inputEl?.value || "").trim();
        if (!note) {
            const prompted = window.prompt(
                "Please enter why this submission is being denied:",
                submissionsQueue[activeInspectorIdx]?.adminNote || ""
            );
            if (prompted === null) return;
            note = prompted.trim();
        }
        await applyAdminStatusChange(activeInspectorIdx, "Denied", note);
    });

    document.getElementById("inspectorPublishBtn")?.addEventListener("click", async () => {
        await publishApprovedSubmission(activeInspectorIdx);
    });

    appContent.querySelectorAll("[data-admin-publish]").forEach((btn) => {
        btn.addEventListener("click", async () => {
            await publishApprovedSubmission(Number(btn.dataset.adminPublish));
        });
    });
}

function openEventDetails(eventId) {
    state.selectedEventId = eventId;
    state.view = "details";
    render();
}

function bindCalendarEvents() {
    document.getElementById("goSubmitBtn")?.addEventListener("click", () => {
        state.editingSubmissionIndex = null;
        state.view = "submit";
        render();
    });

    document.getElementById("goMySubmissionsBtn")?.addEventListener("click", () => {
        state.view = "submissions";
        render();
    });

    document.getElementById("goAdminBtn")?.addEventListener("click", () => {
        state.view = "admin";
        render();
    });

    appContent.querySelectorAll("[data-quick]").forEach((btn) => {
        btn.addEventListener("click", () => {
            state.quickFilter = btn.dataset.quick;
            renderCalendarView();
        });
    });

    document.getElementById("categorySelect")?.addEventListener("change", (e) => {
        state.categoryFilter = e.target.value;
        renderCalendarView();
    });

    document.getElementById("clearFiltersBtn")?.addEventListener("click", () => {
        state.quickFilter = "All events";
        state.categoryFilter = "All";
        state.search = "";
        searchInput.value = "";
        renderCalendarView();
    });

    const monthBtn = document.getElementById("monthDropdownBtn");
    const monthMenu = document.getElementById("monthDropdownMenu");

    monthBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        state.monthMenuOpen = !state.monthMenuOpen;
        monthMenu?.classList.toggle("open", state.monthMenuOpen);
        monthBtn.setAttribute("aria-expanded", String(state.monthMenuOpen));
        if (state.monthMenuOpen) {
            const activeItem = monthMenu?.querySelector(".month-dropdown-item.active");
            activeItem?.scrollIntoView({ block: "nearest" });
        }
    });

    appContent.querySelectorAll("[data-month-val]").forEach((item) => {
        item.addEventListener("click", (e) => {
            e.stopPropagation();
            const parts = (item.dataset.monthVal || "").split("-");
            const parsedYear = parseInt(parts[0], 10);
            const parsedMonth = parseInt(parts[1], 10) - 1;
            if (!Number.isNaN(parsedYear) && !Number.isNaN(parsedMonth)) {
                state.calYear = parsedYear;
                state.calMonth = parsedMonth;
            }
            state.monthMenuOpen = false;
            renderCalendarView();
        });
    });

    document.getElementById("calPrevMonthBtn")?.addEventListener("click", () => {
        if (state.calMonth === 0) {
            state.calMonth = 11;
            state.calYear -= 1;
        } else {
            state.calMonth -= 1;
        }
        renderCalendarView();
    });

    document.getElementById("calNextMonthBtn")?.addEventListener("click", () => {
        if (state.calMonth === 11) {
            state.calMonth = 0;
            state.calYear += 1;
        } else {
            state.calMonth += 1;
        }
        renderCalendarView();
    });

    document.getElementById("calTodayBtn")?.addEventListener("click", () => {
        const now = new Date();
        state.calYear = now.getFullYear();
        state.calMonth = now.getMonth();
        state.selectedDate = toLocalIsoDate(now);
        renderCalendarView();
    });

    appContent.querySelectorAll("[data-cal-date]").forEach((cell) => {
        cell.addEventListener("click", (e) => {
            if (e.target.closest("[data-open-event]")) return;
            state.selectedDate = cell.dataset.calDate;
            const match = eventsData.find((ev) => getEventIsoDate(ev) === cell.dataset.calDate);
            if (match) state.selectedEventId = match.id;
            renderCalendarView();
        });
    });

    appContent.querySelectorAll("[data-open-event]").forEach((el) => {
        el.addEventListener("click", (e) => {
            e.stopPropagation();
            openEventDetails(el.dataset.openEvent);
        });
    });
}

function render() {
    if (!canAccessView(state.view)) {
        state.view = "home";
    }
    applyTheme();
    applySidebarState();
    renderSessionTopbar();
    renderNavigation();

    if (state.view === "home") {
        renderHomeView();
    } else if (state.view === "helpdesk") {
        renderHelpdeskView();
    } else if (state.view === "admin") {
        renderAdminView();
    } else if (state.view === "submit") {
        renderStudentSubmitView();
    } else if (state.view === "submissions") {
        renderStudentSubmissionsPageView();
    } else if (state.view === "details") {
        renderEventDetailsView();
    } else if (state.view === "reminders") {
        renderRemindersView();
    } else {
        renderCalendarView();
    }
}

topbarThemeBtn.addEventListener("click", toggleTheme);
sidebarThemeBtn.addEventListener("click", toggleTheme);

sidebarHelpBtn.addEventListener("click", () => {
    state.view = "helpdesk";
    if (window.innerWidth <= 900) setSidebarCollapsed(true);
    render();
});

sidebarToggleBtn.addEventListener("click", () => {
    setSidebarCollapsed(!state.sidebarCollapsed);
});

mobileMenuBtn.addEventListener("click", () => {
    setSidebarCollapsed(!state.sidebarCollapsed);
});

drawerBackdrop.addEventListener("click", () => {
    setSidebarCollapsed(true);
});

sidebarLogoutBtn.addEventListener("click", logout);

window.addEventListener("resize", () => {
    if (window.innerWidth <= 900 && !drawerBackdrop.classList.contains("open")) {
        state.sidebarCollapsed = true;
    }
    applySidebarState();
});

let searchTimer = null;
searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    if (state.view === "details" || (state.user && state.view === "admin")) {
        state.view = "calendar";
    }
    clearTimeout(searchTimer);
    searchTimer = setTimeout(async () => {
        try {
            const q = state.search.trim();
            const url = q ? `/api/events?search=${encodeURIComponent(q)}` : "/api/events";
            const res = await fetch(url);
            if (res.ok) eventsData = await res.json();
        } catch {
            // Falls back to local filtering if offline
        }
        render();
    }, 180);
});

document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInput.focus();
    }
});

document.addEventListener("click", (e) => {
    if (state.monthMenuOpen && !e.target.closest("#monthDropdownWrap")) {
        state.monthMenuOpen = false;
        document.getElementById("monthDropdownMenu")?.classList.remove("open");
        document.getElementById("monthDropdownBtn")?.setAttribute("aria-expanded", "false");
    }
});

applyTheme();
loadInitialData();