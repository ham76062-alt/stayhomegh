/* StayHome GH — browser-local store (test version).
   Listings, profiles, saved places, viewings, alerts, support
   messages and notifications all live in localStorage in this
   browser. No network, no backend — everything runs in this browser. */

var SHGH_ACCOUNTS_KEY = "shgh_accounts_v1";
var SHGH_SESSION_KEY = "shgh_session_v1";
var SHGH_USER_LISTINGS_KEY = "shgh_user_listings_v1";
var SHGH_PROFILES_KEY = "shgh_profiles_v1";
var SHGH_SAVED_KEY = "shgh_saved_v1";
var SHGH_VIEWINGS_KEY = "shgh_viewings_v1";
var SHGH_ALERTS_KEY = "shgh_alerts_v1";
var SHGH_NOTIFS_KEY = "shgh_notifs_v1";
var SHGH_NOTIFS_SEEDED_KEY = "shgh_notifs_seeded_v1";
var SHGH_SUPPORT_KEY = "shgh_support_v1";
var SHGH_MESSAGES_KEY = "shgh_messages_v1";

/* --- accounts / session (shared with auth.js) --- */
function shghLoadAccounts() {
  try {
    var raw = localStorage.getItem(SHGH_ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) { return {}; }
}
function shghSessionEmail() {
  try { return localStorage.getItem(SHGH_SESSION_KEY) || ""; }
  catch (e) { return ""; }
}
function shghCurrentAccount() {
  var email = shghSessionEmail();
  if (!email) return null;
  var acc = shghLoadAccounts()[email];
  return acc || null;
}

/* --- generic localStorage helpers --- */
function shghLoad(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}
function shghSave(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    return true;
  } catch (e) { return false; }
}
function shghUid(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
}
function shghEsc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function shghFormatPrice(n) {
  return "GH₵" + Number(n).toLocaleString("en-US");
}
function shghTimeAgo(ts) {
  var s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "Just now";
  if (s < 3600) return Math.floor(s / 60) + " min ago";
  if (s < 86400) return Math.floor(s / 3600) + " h ago";
  return new Date(ts).toLocaleDateString();
}

/* --- listings: samples + the user's own, saved in this browser --- */
function shghUserListings() { return shghLoad(SHGH_USER_LISTINGS_KEY, []); }
function shghSaveUserListings(arr) { return shghSave(SHGH_USER_LISTINGS_KEY, arr); }
function shghAddUserListing(l) {
  var arr = shghUserListings();
  arr.unshift(l);
  shghSaveUserListings(arr);
  return l;
}
function shghDeleteUserListing(id) {
  shghSaveUserListings(shghUserListings().filter(function (l) { return l.id !== id; }));
  /* also drop it from saved lists */
  var saved = shghLoad(SHGH_SAVED_KEY, {});
  Object.keys(saved).forEach(function (k) {
    saved[k] = saved[k].filter(function (x) { return x !== id; });
  });
  shghSave(SHGH_SAVED_KEY, saved);
}
function allListings() { return shghUserListings().concat(LISTINGS); }
function shghFindListing(id) {
  var all = allListings();
  for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
  return null;
}
function shghListingMatches(l, f) {
  if (f.type && f.type !== "all") {
    if (f.type === "sale" && l.type !== "sale") return false;
    if (f.type === "rent" && l.type !== "rent") return false;
    if (f.type === "land" && l.type !== "land") return false;
  }
  if (f.q) {
    var hay = (l.title + " " + l.area + " " + l.city + " " + l.region + " " + l.kind).toLowerCase();
    if (hay.indexOf(String(f.q).toLowerCase()) === -1) return false;
  }
  if (f.min !== null && f.min !== "" && f.min !== undefined && !isNaN(parseFloat(f.min)) && l.price < parseFloat(f.min)) return false;
  if (f.max !== null && f.max !== "" && f.max !== undefined && !isNaN(parseFloat(f.max)) && l.price > parseFloat(f.max)) return false;
  return true;
}

/* --- profiles (agents and landlords) --- */
function shghProfiles() { return shghLoad(SHGH_PROFILES_KEY, {}); }
function shghGetProfile(email) {
  if (!email) return null;
  return shghProfiles()[String(email).toLowerCase()] || null;
}
function shghSaveProfile(email, profile) {
  var p = shghProfiles();
  p[String(email).toLowerCase()] = profile;
  return shghSave(SHGH_PROFILES_KEY, p);
}
function shghAllUserProfiles() {
  var p = shghProfiles();
  return Object.keys(p).map(function (k) { return p[k]; });
}
var SHGH_PROFILE_COLOURS = ["", "blue", "purple", "amber", "teal"];
function shghColourFor(email) {
  var h = 0;
  var s = String(email || "");
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return SHGH_PROFILE_COLOURS[h % SHGH_PROFILE_COLOURS.length];
}

/* --- saved places (per account, or "guest") --- */
function shghSavedOwner() { return shghSessionEmail() || "guest"; }
function shghSavedIds() {
  var all = shghLoad(SHGH_SAVED_KEY, {});
  return all[shghSavedOwner()] || [];
}
function shghSetSavedIds(ids) {
  var all = shghLoad(SHGH_SAVED_KEY, {});
  all[shghSavedOwner()] = ids;
  shghSave(SHGH_SAVED_KEY, all);
}
function shghIsSaved(id) { return shghSavedIds().indexOf(id) !== -1; }
function shghToggleSaved(id) {
  var ids = shghSavedIds();
  var i = ids.indexOf(id);
  var now;
  if (i === -1) { ids.push(id); now = true; }
  else { ids.splice(i, 1); now = false; }
  shghSetSavedIds(ids);
  return now;
}

/* --- viewing requests --- */
function shghViewings() { return shghLoad(SHGH_VIEWINGS_KEY, []); }
function shghAddViewing(v) {
  var arr = shghViewings();
  arr.unshift(v);
  shghSave(SHGH_VIEWINGS_KEY, arr);
  return v;
}

/* --- search alerts (per account) --- */
function shghAlerts() {
  var email = shghSessionEmail();
  if (!email) return [];
  var all = shghLoad(SHGH_ALERTS_KEY, {});
  return all[email] || [];
}
function shghSaveAlerts(list) {
  var email = shghSessionEmail();
  if (!email) return;
  var all = shghLoad(SHGH_ALERTS_KEY, {});
  all[email] = list;
  shghSave(SHGH_ALERTS_KEY, all);
}
function shghAddAlert(a) {
  var list = shghAlerts();
  list.unshift(a);
  shghSaveAlerts(list);
}
function shghDeleteAlert(id) {
  shghSaveAlerts(shghAlerts().filter(function (a) { return a.id !== id; }));
}
function shghCountForAlert(a) {
  return allListings().filter(function (l) { return shghListingMatches(l, a); }).length;
}
function shghSeedAlertsFor(email) {
  var all = shghLoad(SHGH_ALERTS_KEY, {});
  if (all[email] && all[email].length) return;
  all[email] = [
    { id: shghUid("al"), email: email, q: "Osu", type: "rent", min: "", max: "5000", createdAt: Date.now() },
    { id: shghUid("al"), email: email, q: "Tamale", type: "land", min: "", max: "120000", createdAt: Date.now() }
  ];
  shghSave(SHGH_ALERTS_KEY, all);
}
function shghAlertLabel(a) {
  var bits = [];
  if (a.q) bits.push(a.q);
  if (a.type && a.type !== "all") bits.push(a.type === "sale" ? "for sale" : a.type);
  if (a.min) bits.push("from " + shghFormatPrice(a.min));
  if (a.max) bits.push("up to " + shghFormatPrice(a.max));
  return bits.length ? bits.join(" · ") : "Any place";
}

/* --- notifications (this browser) --- */
function shghNotifs() { return shghLoad(SHGH_NOTIFS_KEY, []); }
function shghSaveNotifs(arr) { shghSave(SHGH_NOTIFS_KEY, arr); }
function shghUnreadCount() {
  return shghNotifs().filter(function (n) { return !n.read; }).length;
}
function shghAddNotif(title, body, href) {
  var arr = shghNotifs();
  arr.unshift({ id: shghUid("n"), title: title, body: body, href: href || "dashboard.html", read: false, createdAt: Date.now() });
  shghSaveNotifs(arr);
  shghRenderBell();
}
function shghMarkAllRead() {
  var arr = shghNotifs();
  arr.forEach(function (n) { n.read = true; });
  shghSaveNotifs(arr);
  shghRenderBell();
}
function shghSeedNotifs() {
  try {
    if (localStorage.getItem(SHGH_NOTIFS_SEEDED_KEY)) return;
  } catch (e) { return; }
  var now = Date.now();
  var seed = [
    { id: shghUid("n"), title: "New match for your search", body: "A 2-bedroom house in Osu matches your saved search.", href: "browse.html?q=Osu", read: false, createdAt: now - 1000 * 60 * 20 },
    { id: shghUid("n"), title: "New match for your search", body: "A residential plot in Nyohini matches your saved search.", href: "browse.html?type=land", read: false, createdAt: now - 1000 * 60 * 60 * 3 },
    { id: shghUid("n"), title: "Viewing confirmed", body: "Your viewing for the 3-bedroom house in Ahodwo is confirmed for Saturday.", href: "dashboard.html", read: false, createdAt: now - 1000 * 60 * 60 * 26 },
    { id: shghUid("n"), title: "Support replied", body: "Support answered your message about listing a property.", href: "support.html", read: false, createdAt: now - 1000 * 60 * 60 * 49 }
  ];
  shghSaveNotifs(seed);
  try { localStorage.setItem(SHGH_NOTIFS_SEEDED_KEY, "1"); } catch (e) {}
}

/* --- notification bell (injected into the header on every page) --- */
function shghRenderBell() {
  var badge = document.getElementById("bellBadge");
  var list = document.getElementById("bellList");
  if (!badge || !list) return;
  var notifs = shghNotifs();
  var unread = 0;
  notifs.forEach(function (n) { if (!n.read) unread++; });
  badge.hidden = unread === 0;
  badge.textContent = unread > 9 ? "9+" : String(unread);
  if (!notifs.length) {
    list.innerHTML = '<div class="bell-empty">No notifications yet.</div>';
    return;
  }
  list.innerHTML = notifs.map(function (n) {
    return '<a class="bell-item' + (n.read ? "" : " unread") + '" data-nid="' + n.id + '" href="' + shghEsc(n.href) + '">'
      + '<span class="bell-dot"></span><span><strong>' + shghEsc(n.title) + '</strong>'
      + '<span class="bell-body">' + shghEsc(n.body) + '</span>'
      + '<span class="bell-time">' + shghTimeAgo(n.createdAt) + '</span></span></a>';
  }).join("");
}
function shghInitBell() {
  var actions = document.querySelector(".header-actions");
  if (!actions || document.getElementById("bellWrap")) return;
  var wrap = document.createElement("div");
  wrap.className = "bell-wrap";
  wrap.id = "bellWrap";
  wrap.innerHTML = '<button class="bell-btn" id="bellBtn" type="button" aria-label="Notifications" aria-expanded="false">🔔<span class="bell-badge" id="bellBadge" hidden></span></button>'
    + '<div class="bell-drop" id="bellDrop" hidden>'
    + '<div class="bell-head"><strong>Notifications</strong><button type="button" id="bellMarkAll">Mark all seen</button></div>'
    + '<div class="bell-list" id="bellList"></div></div>';
  actions.insertBefore(wrap, actions.firstChild);
  var btn = document.getElementById("bellBtn");
  var drop = document.getElementById("bellDrop");
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    var open = drop.hidden;
    drop.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) shghRenderBell();
  });
  document.getElementById("bellMarkAll").addEventListener("click", function (e) {
    e.stopPropagation();
    shghMarkAllRead();
  });
  document.getElementById("bellList").addEventListener("click", function (e) {
    var item = e.target.closest ? e.target.closest(".bell-item") : null;
    if (!item) return;
    var arr = shghNotifs();
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].id === item.getAttribute("data-nid")) arr[i].read = true;
    }
    shghSaveNotifs(arr);
  });
  document.addEventListener("click", function (e) {
    if (!wrap.contains(e.target)) {
      drop.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      drop.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }
  });
  shghSeedNotifs();
  shghRenderBell();
}

/* --- signed-in nav links (Dashboard / Saved) --- */
function shghInitNavAuth() {
  var nav = document.getElementById("mainNav");
  if (!nav) return;
  if (!shghCurrentAccount()) return;
  if (!document.getElementById("navDashboard")) {
    var d = document.createElement("a");
    d.id = "navDashboard";
    d.href = "dashboard.html";
    d.textContent = "Dashboard";
    nav.appendChild(d);
    var s = document.createElement("a");
    s.id = "navSaved";
    s.href = "saved.html";
    s.textContent = "Saved";
    nav.appendChild(s);
  }
  if (window.location.pathname.indexOf("dashboard.html") !== -1) {
    var dd = document.getElementById("navDashboard");
    if (dd) dd.classList.add("active");
  }
  if (window.location.pathname.indexOf("saved.html") !== -1) {
    var ss = document.getElementById("navSaved");
    if (ss) ss.classList.add("active");
  }
}
