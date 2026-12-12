/* StayHome GH — browser-local store (static test version).
   Listings, profiles, saved places, viewings, alerts, support
   messages and notifications all live in localStorage in this
   browser. No network, no backend — everything runs in this browser.
   This file also injects the shared chrome (header, banner, footer,
   mobile tab bar, toast) so all 16 pages stay identical. */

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
var SHGH_REPORTS_KEY = "shgh_reports_v1";
var SHGH_VERIF_KEY = "shgh_verif_v1";
var SHGH_DIASPORA_KEY = "shgh_diaspora_v1";
var SHGH_RECENT_KEY = "shgh_recent_v1";
var SHGH_OVERRIDES_KEY = "shgh_sample_overrides_v1";
var SHGH_VIEWS_KEY = "shgh_views_v1";

var SHGH_BANNER = "Plain and simple: StayHome GH connects you with owners and agents. We don't check land titles, we don't hold deposits, and we don't take payments — that part is between you and them.";
var SHGH_DISCLAIMER = "StayHome GH only introduces you to the person offering a place — we never take rent, deposits or purchase money, and we don't certify who owns land. Go and see the place yourself, have your own lawyer check the paperwork, and settle payment directly with the owner or agent.";

/* --- inline SVG icons (Lucide-style paths, no external calls) --- */
var SHGH_ICON_PATHS = {
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  dashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  badgeCheck: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>',
  bed: '<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>',
  bath: '<path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.683 3 4 3.683 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5H4"/><line x1="10" x2="8" y1="5" y2="7"/><line x1="2" x2="22" y1="12" y2="12"/><line x1="7" x2="7" y1="19" y2="21"/><line x1="17" x2="17" y1="19" y2="21"/>',
  ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
  video: '<path d="m16 10 6-3v10l-6-3"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  key: '<path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  land: '<path d="m12 8 6-3-6-3v6"/><path d="M4.92 10.08a2.5 2.5 0 1 1 3.16 3.16"/><path d="M12 12v10"/><path d="M12 20h8"/><path d="M12 16h6"/><path d="M12 12h4"/><path d="M2 22h20"/>',
  building: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>',
  sliders: '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
  chevDown: '<path d="m6 9 6 6 6-6"/>',
  chevLeft: '<path d="m15 18-6-6 6-6"/>',
  chevRight: '<path d="m9 18 6-6-6-6"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  list: '<path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M3 6h.01"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M8 6h13"/>',
  arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  userPlus: '<path d="M2 21a8 8 0 0 1 13.292-6"/><circle cx="10" cy="8" r="5"/><path d="M16 16h6"/><path d="M19 13v6"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
  lifebuoy: '<circle cx="12" cy="12" r="10"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/><circle cx="12" cy="12" r="4"/>',
  calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  atSign: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
  imagePlus: '<path d="M16 5h6"/><path d="M19 2v6"/><path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/><circle cx="9" cy="9" r="2"/>'
};
function shghIcon(name, size) {
  var s = size || 18;
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (SHGH_ICON_PATHS[name] || "") + "</svg>";
}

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
function shghRoleLabel(role) {
  return role === "agent" ? "Agent" : role === "landlord" ? "Landlord" : "Renter";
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
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function shghFormatPrice(n) {
  return "GH₵" + Number(n).toLocaleString("en-US");
}
function shghTimeAgo(ts) {
  var s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "Just now";
  if (s < 3600) return Math.floor(s / 60) + " min ago";
  if (s < 86400) {
    var h = Math.floor(s / 3600);
    return h === 1 ? "1 hour ago" : h + " hours ago";
  }
  var d = Math.floor(s / 86400);
  if (d === 1) return "Yesterday";
  if (d < 7) return d + " days ago";
  return new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
function shghWhatsappLink(rawNumber, message) {
  var digits = String(rawNumber || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.charAt(0) === "0") digits = "233" + digits.slice(1);
  if (digits.length < 9) return "";
  return "https://wa.me/" + digits + "?text=" + encodeURIComponent(message || "");
}

/* --- one-time cleanup of the removed built-in sample content ---
   Returning browsers may still hold sample IDs or sample-seeded
   alerts/notifications. Purge only those; accounts and anything a
   user created stay untouched. A user listing that borrowed one of
   the old sample photos keeps the listing, minus that photo. */
var SHGH_REMOVED_SAMPLE_LISTING_IDS = ["nyohini-plot", "pedu-1bed", "anaji-4bed", "ahodwo-3bed", "osu-2bed"];
var SHGH_REMOVED_SAMPLE_AGENT_IDS = ["ama-serwaa", "kwame-mensah", "efua-dadzie", "kofi-ansah", "amina-yakubu", "nana-owusu"];
var SHGH_REMOVED_SAMPLE_IMAGES = ["assets/img/listing-nyohini.jpg", "assets/img/listing-pedu.jpg",
  "assets/img/listing-anaji.jpg", "assets/img/listing-ahodwo.jpg", "assets/img/listing-osu.jpg"];
function shghIsRemovedSampleImage(src) {
  return SHGH_REMOVED_SAMPLE_IMAGES.indexOf(String(src || "")) !== -1;
}
function shghPurgeRemovedSamples() {
  try {
    var listings = shghLoad(SHGH_USER_LISTINGS_KEY, []);
    if (Array.isArray(listings)) {
      var kept = [];
      listings.forEach(function (l) {
        if (!l || l.sample === true || SHGH_REMOVED_SAMPLE_LISTING_IDS.indexOf(l.id) !== -1) return;
        if (Array.isArray(l.images)) {
          l.images = l.images.filter(function (src) { return !shghIsRemovedSampleImage(src); });
        }
        if (shghIsRemovedSampleImage(l.img)) l.img = (l.images && l.images[0]) || "";
        if (SHGH_REMOVED_SAMPLE_AGENT_IDS.indexOf(l.agentId) !== -1) l.agentId = "";
        kept.push(l);
      });
      shghSave(SHGH_USER_LISTINGS_KEY, kept);
    }
    [SHGH_SAVED_KEY, SHGH_RECENT_KEY].forEach(function (key) {
      var all = shghLoad(key, {});
      Object.keys(all).forEach(function (owner) {
        if (Array.isArray(all[owner])) {
          all[owner] = all[owner].filter(function (id) {
            return SHGH_REMOVED_SAMPLE_LISTING_IDS.indexOf(id) === -1;
          });
        }
      });
      shghSave(key, all);
    });
    var alerts = shghLoad(SHGH_ALERTS_KEY, {});
    Object.keys(alerts).forEach(function (owner) {
      if (Array.isArray(alerts[owner])) {
        alerts[owner] = alerts[owner].filter(function (a) { return !(a && a.isSample); });
      }
    });
    shghSave(SHGH_ALERTS_KEY, alerts);
    [SHGH_NOTIFS_KEY, SHGH_VIEWINGS_KEY, SHGH_REPORTS_KEY, SHGH_SUPPORT_KEY, SHGH_MESSAGES_KEY]
      .forEach(function (key) {
        var arr = shghLoad(key, []);
        if (Array.isArray(arr)) {
          shghSave(key, arr.filter(function (x) {
            return x && !x.isSample
              && SHGH_REMOVED_SAMPLE_LISTING_IDS.indexOf(x.listingId) === -1;
          }));
        }
      });
    var profiles = shghLoad(SHGH_PROFILES_KEY, {});
    Object.keys(profiles).forEach(function (key) {
      var pr = profiles[key];
      if (!pr || pr.sample === true || key.indexOf("sample:") === 0
          || SHGH_REMOVED_SAMPLE_AGENT_IDS.indexOf(pr.id) !== -1) {
        delete profiles[key];
      } else if (shghIsRemovedSampleImage(pr.photo)) {
        pr.photo = "";
      }
    });
    shghSave(SHGH_PROFILES_KEY, profiles);
    [SHGH_VERIF_KEY, SHGH_DIASPORA_KEY].forEach(function (key) {
      var all = shghLoad(key, {});
      Object.keys(all).forEach(function (owner) {
        if (owner.indexOf("sample:") === 0) delete all[owner];
      });
      shghSave(key, all);
    });
    var views = shghLoad(SHGH_VIEWS_KEY, {});
    SHGH_REMOVED_SAMPLE_LISTING_IDS.forEach(function (id) { delete views[id]; });
    shghSave(SHGH_VIEWS_KEY, views);
    localStorage.removeItem(SHGH_OVERRIDES_KEY);
    localStorage.removeItem(SHGH_NOTIFS_SEEDED_KEY);
  } catch (e) {}
}
shghPurgeRemovedSamples();

/* --- toast (live-style) --- */
var shghToastTimer = null;
function shghToast(msg) {
  var el = document.getElementById("shghToast");
  if (!el) {
    el = document.createElement("div");
    el.id = "shghToast";
    el.className = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.hidden = false;
  window.clearTimeout(shghToastTimer);
  shghToastTimer = window.setTimeout(function () { el.hidden = true; }, 4200);
}

/* --- listings created in this browser --- */
function shghUserListings() { return shghLoad(SHGH_USER_LISTINGS_KEY, []); }
function shghSaveUserListings(arr) { return shghSave(SHGH_USER_LISTINGS_KEY, arr); }
function shghAddUserListing(l) {
  var arr = shghUserListings();
  arr.unshift(l);
  shghSaveUserListings(arr);
  return l;
}
function shghUpdateUserListing(id, patch) {
  var arr = shghUserListings();
  var found = null;
  arr.forEach(function (l) {
    if (l.id === id) { Object.keys(patch).forEach(function (k) { l[k] = patch[k]; }); found = l; }
  });
  shghSaveUserListings(arr);
  return found;
}
function shghSampleListings() { return []; }
function shghSampleAgents() { return []; }
function shghDeleteUserListing(id) {
  shghSaveUserListings(shghUserListings().filter(function (l) { return l.id !== id; }));
  var saved = shghLoad(SHGH_SAVED_KEY, {});
  Object.keys(saved).forEach(function (k) {
    saved[k] = saved[k].filter(function (x) { return x !== id; });
  });
  shghSave(SHGH_SAVED_KEY, saved);
  var rec = shghLoad(SHGH_RECENT_KEY, {});
  Object.keys(rec).forEach(function (k) {
    rec[k] = rec[k].filter(function (x) { return x !== id; });
  });
  shghSave(SHGH_RECENT_KEY, rec);
}
function allListings() { return shghUserListings(); }
function shghFindListing(id) {
  var all = allListings();
  for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
  return null;
}
function shghListingStatus(l) { return l.status || "approved"; }
function shghVisibleListings() {
  return allListings().filter(function (l) { return shghListingStatus(l) === "approved"; });
}
function shghIsSample(l) { return false; }
function shghListingHasVideo(l) { return !!(l.hasVideo || (l.videoUrl && String(l.videoUrl).trim())); }

/* Full filter matcher — browse and saved-search alerts share it.
   f: {type,q,area,min,max,minBeds,amenities,hasVideo,verifiedOnly,
       verifiedListerOnly,landUse,titleStatus,minPlotSqm,agent,owner} */
function shghListingMatches(l, f) {
  f = f || {};
  var type = f.type || f.listingType || "all";
  if (type && type !== "all" && l.type !== type) return false;
  if (f.agent && l.agentId !== f.agent) return false;
  if (f.owner && l.ownerEmail !== f.owner) return false;
  var words = function (text, hay) {
    return String(text || "").toLowerCase().split(/\s+/).filter(Boolean)
      .every(function (w) { return hay.indexOf(w) !== -1; });
  };
  var a = l.agentId ? agentById(l.agentId) : null;
  var hay = (l.title + " " + l.area + " " + l.city + " " + l.region + " " + l.kind + " "
    + (a ? a.agency + " " + a.name : "") + " " + (l.ownerName || "")).toLowerCase();
  if (f.q && !words(f.q, hay)) return false;
  if (f.area) {
    var areaHay = (l.area + " " + l.city + " " + l.region).toLowerCase();
    if (!words(f.area, areaHay)) return false;
  }
  var min = (f.min !== undefined && f.min !== null && f.min !== "") ? parseFloat(f.min) : null;
  var max = (f.max !== undefined && f.max !== null && f.max !== "") ? parseFloat(f.max) : null;
  if (min !== null && !isNaN(min) && l.price < min) return false;
  if (max !== null && !isNaN(max) && l.price > max) return false;
  if (type !== "land") {
    if (f.minBeds && Number(f.minBeds) > 0 && (l.beds || 0) < Number(f.minBeds)) return false;
    if (f.amenities && f.amenities.length) {
      var have = l.amenities || [];
      for (var i = 0; i < f.amenities.length; i++) {
        if (have.indexOf(f.amenities[i]) === -1) return false;
      }
    }
  }
  if (f.hasVideo && !shghListingHasVideo(l)) return false;
  if (f.verifiedOnly && !shghListingVerified(l)) return false;
  if (f.verifiedListerOnly && !shghListerVerified(l)) return false;
  if (type === "land") {
    if (f.landUse && l.landUse !== f.landUse) return false;
    if (f.titleStatus && l.titleStatus !== f.titleStatus) return false;
    if (f.minPlotSqm && (l.plotSizeSqm == null || l.plotSizeSqm < Number(f.minPlotSqm))) return false;
  }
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
function shghProfileVerified(email) {
  var p = email ? shghGetProfile(email) : null;
  return !!(p && p.verified);
}
function shghListingVerified(l) {
  if (l.verified) return true;
  return l.ownerEmail ? shghProfileVerified(l.ownerEmail) : false;
}
function shghListerVerified(l) {
  return l.ownerEmail ? shghProfileVerified(l.ownerEmail) : false;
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
function shghUpdateViewing(id, patch) {
  var arr = shghViewings();
  arr.forEach(function (v) {
    if (v.id === id) Object.keys(patch).forEach(function (k) { v[k] = patch[k]; });
  });
  shghSave(SHGH_VIEWINGS_KEY, arr);
}
function shghViewingStatus(v) { return v.status || "pending"; }

/* --- search alerts (per account, full filter set) --- */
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
function shghUpdateAlert(id, patch) {
  shghSaveAlerts(shghAlerts().map(function (a) {
    if (a.id === id) Object.keys(patch).forEach(function (k) { a[k] = patch[k]; });
    return a;
  }));
}
function shghCountForAlert(a) {
  return shghVisibleListings().filter(function (l) { return shghListingMatches(l, a); }).length;
}
function shghSeedAlertsFor(email) {}
function shghAlertLabel(a) {
  if (a.label) return a.label;
  var bits = [];
  if (a.q) bits.push(a.q);
  if (a.area && a.area !== a.q) bits.push(a.area);
  if (a.type && a.type !== "all") {
    bits.push(a.type === "sale" ? "to buy" : a.type === "land" ? "plots & land" : "to rent");
  }
  if (a.minBeds) bits.push(a.minBeds + "+ bed");
  if (a.landUse) bits.push(a.landUse);
  if (a.titleStatus) bits.push(a.titleStatus);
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
function shghSeedNotifs() {}

/* --- notification bell (live-style dropdown) --- */
function shghRenderBell() {
  var badge = document.getElementById("bellBadge");
  var list = document.getElementById("bellList");
  var head = document.getElementById("bellHead");
  if (!badge || !list) return;
  var notifs = shghNotifs();
  var unread = 0;
  notifs.forEach(function (n) { if (!n.read) unread++; });
  badge.hidden = unread === 0;
  badge.textContent = unread > 9 ? "9+" : String(unread);
  var btn = document.getElementById("bellBtn");
  if (btn) btn.setAttribute("aria-label", unread > 0 ? "Notifications, " + unread + " unread" : "Notifications");
  if (head) {
    head.innerHTML = '<h2>Notifications</h2>'
      + (unread > 0 ? '<span class="tag amber">' + unread + ' new</span>'
        + '<button type="button" id="bellMarkAll" class="bell-mark">Mark all seen</button>' : "");
    var mark = document.getElementById("bellMarkAll");
    if (mark) mark.addEventListener("click", function (e) {
      e.stopPropagation();
      shghMarkAllRead();
    });
  }
  if (!notifs.length) {
    list.innerHTML = '<div class="bell-empty"><span class="bell-empty-icon">' + shghIcon("bell", 20) + '</span>'
      + '<p class="bell-empty-title">No notifications yet</p>'
      + '<p>New matches for your saved searches, viewing updates and support replies will show up here.</p></div>';
    return;
  }
  list.innerHTML = notifs.map(function (n) {
    return '<a class="bell-item' + (n.read ? "" : " unread") + '" data-nid="' + n.id + '" href="' + shghEsc(n.href) + '">'
      + '<span class="bell-item-icon">' + shghIcon("bell", 17) + '</span>'
      + '<span class="bell-item-main"><span class="bell-item-title">' + shghEsc(n.title)
      + (n.read ? "" : '<span class="bell-dot" aria-label="Unread"></span>') + '</span>'
      + '<span class="bell-body">' + shghEsc(n.body) + '</span>'
      + '<span class="bell-time">' + shghTimeAgo(n.createdAt)
      + '</span></span></a>';
  }).join("");
}
function shghInitBell() {
  var wrap = document.getElementById("bellWrap");
  if (!wrap || wrap.dataset.wired) return;
  wrap.dataset.wired = "1";
  var btn = document.getElementById("bellBtn");
  var drop = document.getElementById("bellDrop");
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    var open = drop.hidden;
    drop.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) shghRenderBell();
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

/* --- recently viewed (per signed-in account; guest fallback) --- */
function shghRecentIds() {
  var email = shghSessionEmail() || "guest";
  var all = shghLoad(SHGH_RECENT_KEY, {});
  return all[email] || [];
}
function shghRecordRecent(id) {
  var email = shghSessionEmail() || "guest";
  if (!id) return;
  var all = shghLoad(SHGH_RECENT_KEY, {});
  var arr = (all[email] || []).filter(function (x) { return x !== id; });
  arr.unshift(id);
  all[email] = arr.slice(0, 12);
  shghSave(SHGH_RECENT_KEY, all);
}
function shghClearRecent() {
  var email = shghSessionEmail() || "guest";
  var all = shghLoad(SHGH_RECENT_KEY, {});
  delete all[email];
  shghSave(SHGH_RECENT_KEY, all);
}

/* --- listing views (this browser) --- */
function shghListingViews(id, bump) {
  var all = shghLoad(SHGH_VIEWS_KEY, {});
  if (bump) {
    all[id] = (all[id] || 0) + 1;
    shghSave(SHGH_VIEWS_KEY, all);
  }
  return all[id] || 0;
}

/* --- reports --- */
function shghReports() { return shghLoad(SHGH_REPORTS_KEY, []); }
function shghAddReport(r) {
  var a = shghReports();
  a.unshift(r);
  shghSave(SHGH_REPORTS_KEY, a);
  return r;
}
function shghUpdateReport(id, patch) {
  shghSave(SHGH_REPORTS_KEY, shghReports().map(function (r) {
    if (r.id === id) Object.keys(patch).forEach(function (k) { r[k] = patch[k]; });
    return r;
  }));
}
function shghResolveReport(id) { shghUpdateReport(id, { status: "reviewed" }); }

/* --- verification (live 5-item checklist, no ID photos) --- */
var SHGH_VERIF_ITEMS = [
  "My phone and WhatsApp numbers reach me",
  "My photos show the actual place I am offering",
  "I can show proof I own it or have the owner's permission, in person",
  "My prices and details are accurate",
  "I will meet seekers myself or send a named representative"
];
function shghVerifications() { return shghLoad(SHGH_VERIF_KEY, {}); }
function shghGetVerification(email) {
  if (!email) return null;
  return shghVerifications()[String(email).toLowerCase()] || null;
}
function shghSaveVerification(email, v) {
  var all = shghVerifications();
  all[String(email).toLowerCase()] = v;
  shghSave(SHGH_VERIF_KEY, all);
}

/* --- diaspora details (landlords abroad) --- */
function shghGetDiaspora(email) {
  if (!email) return null;
  return shghLoad(SHGH_DIASPORA_KEY, {})[String(email).toLowerCase()] || null;
}
function shghSaveDiaspora(email, d) {
  var all = shghLoad(SHGH_DIASPORA_KEY, {});
  all[String(email).toLowerCase()] = d;
  shghSave(SHGH_DIASPORA_KEY, all);
}

/* --- search-alert notifications (fired when a listing is approved) --- */
function shghNotifyAlertMatches(listing) {
  var all = shghLoad(SHGH_ALERTS_KEY, {});
  Object.keys(all).forEach(function (em) {
    (all[em] || []).forEach(function (a) {
      if (a.active !== false && shghListingMatches(listing, a)) {
        shghAddNotif("New match for your saved search", listing.title + " matches your saved search.", "listing.html?id=" + listing.id);
      }
    });
  });
}

/* --- delete an account and everything it created in this browser --- */
function shghDeleteAccount(email) {
  email = String(email).toLowerCase();
  var accounts = shghLoadAccounts();
  delete accounts[email];
  shghSave(SHGH_ACCOUNTS_KEY, accounts);
  try { if (shghSessionEmail() === email) localStorage.removeItem(SHGH_SESSION_KEY); } catch (e) {}
  var p = shghProfiles(); delete p[email]; shghSave(SHGH_PROFILES_KEY, p);
  shghSaveUserListings(shghUserListings().filter(function (l) { return (l.ownerEmail || "").toLowerCase() !== email; }));
  var saved = shghLoad(SHGH_SAVED_KEY, {}); delete saved[email]; shghSave(SHGH_SAVED_KEY, saved);
  shghSave(SHGH_VIEWINGS_KEY, shghViewings().filter(function (v) {
    return (v.requesterEmail || "").toLowerCase() !== email && (v.ownerEmail || "").toLowerCase() !== email;
  }));
  var alerts = shghLoad(SHGH_ALERTS_KEY, {}); delete alerts[email]; shghSave(SHGH_ALERTS_KEY, alerts);
  shghSave(SHGH_SUPPORT_KEY, shghLoad(SHGH_SUPPORT_KEY, []).filter(function (m) { return (m.email || "").toLowerCase() !== email; }));
  shghSave(SHGH_MESSAGES_KEY, shghLoad(SHGH_MESSAGES_KEY, []).filter(function (m) { return (m.ownerEmail || "").toLowerCase() !== email; }));
  shghSave(SHGH_REPORTS_KEY, shghReports().filter(function (r) { return (r.reporterEmail || "").toLowerCase() !== email; }));
  var v = shghVerifications(); delete v[email]; shghSave(SHGH_VERIF_KEY, v);
  var d = shghLoad(SHGH_DIASPORA_KEY, {}); delete d[email]; shghSave(SHGH_DIASPORA_KEY, d);
  var r = shghLoad(SHGH_RECENT_KEY, {}); delete r[email]; shghSave(SHGH_RECENT_KEY, r);
}

/* --- clear all locally created data (test-data panel) --- */
function shghClearLocalData() {
  try {
    [SHGH_USER_LISTINGS_KEY, SHGH_PROFILES_KEY, SHGH_SAVED_KEY, SHGH_VIEWINGS_KEY,
     SHGH_ALERTS_KEY, SHGH_NOTIFS_KEY, SHGH_NOTIFS_SEEDED_KEY, SHGH_SUPPORT_KEY,
     SHGH_MESSAGES_KEY, SHGH_REPORTS_KEY, SHGH_VERIF_KEY, SHGH_DIASPORA_KEY,
     SHGH_RECENT_KEY, SHGH_OVERRIDES_KEY, SHGH_VIEWS_KEY]
      .forEach(function (k) { localStorage.removeItem(k); });
  } catch (e) {}
  return true;
}

/* ============================================================
   Shared chrome: header + banner + footer + mobile tab bar.
   Injected once here so all 16 pages match the live app.
   Bottom tab bar is MOBILE ONLY (<768px) via CSS; desktop keeps
   the top navigation only.
   ============================================================ */
function shghPageName() {
  var path = window.location.pathname.split("/").pop() || "index.html";
  return path === "" ? "index.html" : path;
}
function shghInitChrome() {
  if (document.getElementById("siteHeader")) return;
  var page = shghPageName();
  var acc = shghCurrentAccount();
  var isAuth = page === "login.html" || page === "signup.html";

  var navItem = function (label, href, active) {
    return '<a class="nav-link' + (active ? " active" : "") + '" href="' + href + '"'
      + (active ? ' aria-current="page"' : "") + ">" + label + "</a>";
  };
  var desktopNav = navItem("Explore", "browse.html", page === "browse.html")
    + navItem("Agents", "agents.html", page === "agents.html" || page === "agent.html")
    + navItem("Diaspora", "diaspora.html", page === "diaspora.html")
    + navItem("Saved", "saved.html", page === "saved.html")
    + navItem("Support", "support.html", page === "support.html")
    + (acc
      ? navItem("Dashboard", "dashboard.html", page === "dashboard.html")
        + navItem("Admin", "admin.html", page === "admin.html")
      : navItem("Log in", "login.html", page === "login.html")
        + navItem("Sign up", "signup.html", page === "signup.html"));

  var header = document.createElement("header");
  header.className = "site-header";
  header.id = "siteHeader";
  header.innerHTML = '<div class="wrap header-in">'
    + '<a class="brand" href="index.html" aria-label="StayHome GH home">'
    + '<img class="brand-pin" src="assets/img/logo-pin.png" alt="" aria-hidden="true">'
    + '<span class="brand-text"><span class="brand-name">StayHome GH</span>'
    + '<span class="brand-tag">Find your place in Ghana.</span></span></a>'
    + '<nav class="main-nav" aria-label="Main">' + desktopNav + "</nav>"
    + '<a class="btn-primary add-place" href="list-property.html" aria-label="Add a place">'
    + shghIcon("plus", 16) + '<span class="add-place-text">Add a place</span></a>'
    + (!acc
      ? '<a class="mobile-login' + (page === "login.html" ? " active" : "") + '" href="login.html"'
        + (page === "login.html" ? ' aria-current="page"' : "") + ">Log in</a>"
        + '<a class="btn-ghost mobile-signup" href="signup.html">Sign up</a>'
      : "")
    + (isAuth || !acc ? "" :
      '<div class="bell-wrap" id="bellWrap">'
      + '<button class="bell-btn" id="bellBtn" type="button" aria-label="Notifications" aria-haspopup="true" aria-expanded="false">'
      + shghIcon("bell", 18) + '<span class="bell-badge" id="bellBadge" hidden></span></button>'
      + '<section class="bell-drop" id="bellDrop" aria-label="Notifications" hidden>'
      + '<div class="bell-head" id="bellHead"></div>'
      + '<div class="bell-list" id="bellList"></div>'
      + '<a class="bell-foot" href="saved.html">Saved searches &amp; alerts</a>'
      + "</section></div>")
    + (acc
      ? '<a class="name-chip" href="dashboard.html" aria-label="Signed in as ' + shghEsc(acc.name) + ", " + shghRoleLabel(acc.role) + '">'
        + shghIcon("user", 17) + " " + shghEsc(String(acc.name || "").split(" ")[0]) + "</a>"
      : "")
    + "</div>";

  var banner = null;
  var dismissed = false;
  try { dismissed = sessionStorage.getItem("stayhome-gh-banner-dismissed") === "1"; } catch (e) {}
  if (!dismissed) {
    banner = document.createElement("div");
    banner.className = "banner";
    banner.id = "siteBanner";
    banner.setAttribute("role", "note");
    banner.setAttribute("aria-label", "What StayHome GH does not do");
    banner.innerHTML = '<div class="wrap banner-in">'
      + '<span class="banner-icon">' + shghIcon("shield", 17) + "</span>"
      + '<p>' + shghEsc(SHGH_BANNER) + "</p>"
      + '<button type="button" class="banner-x" id="bannerDismiss" aria-label="Dismiss this notice">'
      + shghIcon("x", 16) + "</button></div>";
  }

  var footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = '<div class="wrap footer-in">'
    + '<p class="footer-brand"><img src="assets/img/logo-pin.png" alt="" aria-hidden="true">StayHome GH</p>'
    + '<p class="footer-tag">Find your place in Ghana.</p>'
    + '<p class="footer-ig">' + shghIcon("atSign", 16) + " @stayhomegh on Instagram</p>"
    + '<p class="footer-disclaimer">' + shghEsc(SHGH_DISCLAIMER) + "</p>"
    + '<div class="footer-links">'
    + '<a href="browse.html?type=rent">To rent</a>'
    + '<a href="browse.html?type=sale">To buy</a>'
    + '<a href="browse.html?type=land">Plots &amp; land</a>'
    + '<a href="agents.html">Agents &amp; landlords</a>'
    + '<a href="diaspora.html">Living abroad?</a>'
    + '<a href="support.html">Support</a>'
    + '<a href="list-property.html">Add your place</a>'
    + '<a href="signup.html">Create account</a>'
    + (acc ? "" : '<a href="login.html">Log in</a>')
    + "</div>"
    + '<div class="footer-bottom"><span>© 2026 StayHome GH</span><span aria-hidden="true">·</span>'
    + '<a href="privacy.html">Privacy policy</a><span aria-hidden="true">·</span>'
    + '<a href="terms.html">Terms of service</a><span aria-hidden="true">·</span>'
    + "<span>Prices in GH₵ only</span></div>"
    + "</div>";

  var tabs = [
    { label: "Home", icon: "home", href: "index.html", active: page === "index.html" },
    { label: "Search", icon: "search", href: "browse.html", active: page === "browse.html" || page === "listing.html" },
    { label: "Saved", icon: "heart", href: "saved.html", active: page === "saved.html" },
    { label: "Agents", icon: "users", href: "agents.html", active: page === "agents.html" || page === "agent.html" },
    { label: "Dashboard", icon: "dashboard", href: "dashboard.html",
      active: ["dashboard.html", "admin.html", "signup.html", "login.html", "list-property.html", "profile.html"].indexOf(page) !== -1 }
  ];
  var tabBar = document.createElement("nav");
  tabBar.className = "tab-bar";
  tabBar.setAttribute("aria-label", "Mobile");
  tabBar.innerHTML = '<div class="tab-grid">' + tabs.map(function (t) {
    return '<a class="tab-item' + (t.active ? " active" : "") + '" href="' + t.href + '"'
      + (t.active ? ' aria-current="page"' : "") + ">" + shghIcon(t.icon, 21)
      + "<span>" + t.label + "</span></a>";
  }).join("") + "</div>";

  document.body.insertBefore(header, document.body.firstChild);
  if (banner) header.insertAdjacentElement("afterend", banner);
  document.body.appendChild(footer);
  document.body.appendChild(tabBar);

  var dismiss = document.getElementById("bannerDismiss");
  if (dismiss) dismiss.addEventListener("click", function () {
    var b = document.getElementById("siteBanner");
    if (b) b.remove();
    try { sessionStorage.setItem("stayhome-gh-banner-dismissed", "1"); } catch (e) {}
  });
  shghInitBell();

  /* one-time welcome toast after log in / sign up / log out */
  try {
    var welcome = sessionStorage.getItem("stayhome-gh-welcome");
    if (welcome) {
      sessionStorage.removeItem("stayhome-gh-welcome");
      shghToast(welcome);
    }
  } catch (e) {}
}
document.addEventListener("DOMContentLoaded", shghInitChrome);

async function shghHashPassword(pw) {
  if (window.crypto && crypto.subtle && crypto.subtle.digest) {
    var data = new TextEncoder().encode(pw);
    var buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf)).map(function (b) {
      return ("0" + b.toString(16)).slice(-2);
    }).join("");
  }
  var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (var i = 0; i < pw.length; i++) {
    var ch = pw.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return "fb-" + (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16);
}
