/* StayHome GH — static preview behaviour.
   Search/filter run fully in the browser. Account, saving and
   contact actions are placeholders: they show a clear note that
   they arrive with the database version. Nothing is submitted. */

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* Browser-local auth (test version, no backend).
   Accounts live in localStorage under shgh_accounts_v1, keyed by
   lowercase email. The session is just the signed-in email. */
var SHGH_ACCOUNTS_KEY = "shgh_accounts_v1";
var SHGH_SESSION_KEY = "shgh_session_v1";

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

function renderHeaderAuth() {
  var actions = document.querySelector(".header-actions");
  if (!actions) return;
  var acc = shghCurrentAccount();
  if (!acc) return; // signed-out header is already in the HTML
  var first = String(acc.name || "there").split(" ")[0];
  actions.innerHTML =
    '<span class="user-chip" title="' + esc(acc.name || "") + '">Hi, ' + esc(first) + '</span>'
    + '<button class="btn small" type="button" id="logoutBtn">Log out</button>'
    + '<a class="btn light" href="list-property.html">List your property</a>';
  var out = document.getElementById("logoutBtn");
  if (out) out.addEventListener("click", function () {
    try { localStorage.removeItem(SHGH_SESSION_KEY); } catch (e) {}
    window.location.href = "index.html";
  });
}

function listingCard(l) {
  var a = agentById(l.agentId);
  var badges = '<span class="badge sample">Sample listing</span><span class="badge type">' + typeLabel(l) + '</span>';
  if (l.verified) badges += '<span class="badge verified">Verified listing</span>';
  var size = l.type === "land" ? "Residential plot" : l.beds + " bed" + (l.beds > 1 ? "s" : "") + " · " + l.baths + " bath";
  var lister = a ? a.name : "—";
  if (a && a.verified) lister += " (verified)";
  return '<article class="card">'
    + '<a href="listing.html?id=' + l.id + '"><div class="thumb"><img src="' + l.img + '" alt="' + esc(l.title) + '" loading="lazy"></div></a>'
    + '<div class="body"><div class="badges">' + badges + '</div>'
    + '<div class="price">' + priceOf(l) + ' <span>' + (l.priceSuffix || "") + '</span></div>'
    + '<h3><a href="listing.html?id=' + l.id + '" style="color:inherit">' + esc(l.title) + '</a></h3>'
    + '<p class="meta">' + esc(l.area) + ', ' + esc(l.city) + ' · ' + esc(l.region) + ' · ' + size + '</p>'
    + '<p class="muted small">' + esc(l.blurb) + '</p>'
    + '<div class="spacer"></div>'
    + '<div class="foot"><span class="small muted">Listed by ' + esc(lister) + '</span><a href="listing.html?id=' + l.id + '">View details</a></div>'
    + '</div></article>';
}

function params() {
  var p = {};
  var q = new URLSearchParams(window.location.search);
  q.forEach(function (v, k) { p[k] = v; });
  return p;
}

function applyBrowse() {
  var p = params();
  var type = p.type || "all";
  var q = (p.q || "").trim().toLowerCase();
  var min = p.min ? parseFloat(p.min) : null;
  var max = p.max ? parseFloat(p.max) : null;
  var sort = p.sort || "new";
  var onlyVerified = p.verified === "1";
  var onlyVLister = p.vlister === "1";
  var agent = p.agent || "";

  var out = LISTINGS.filter(function (l) {
    if (type !== "all") {
      if (type === "sale" && l.type !== "sale") return false;
      if (type === "rent" && l.type !== "rent") return false;
      if (type === "land" && l.type !== "land") return false;
    }
    if (agent && l.agentId !== agent) return false;
    if (q) {
      var hay = (l.title + " " + l.area + " " + l.city + " " + l.region + " " + l.kind).toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    if (min !== null && !isNaN(min) && l.price < min) return false;
    if (max !== null && !isNaN(max) && l.price > max) return false;
    if (onlyVerified && !l.verified) return false;
    if (onlyVLister) {
      var a = agentById(l.agentId);
      if (!a || !a.verified) return false;
    }
    return true;
  });

  if (sort === "price-asc") out.sort(function (a, b) { return a.price - b.price; });
  if (sort === "price-desc") out.sort(function (a, b) { return b.price - a.price; });

  var grid = document.getElementById("results");
  var count = document.getElementById("resultsCount");
  var countText = out.length + (out.length === 1 ? " place found" : " places found") + " · all samples";
  if (agent) {
    var ag = agentById(agent);
    countText = "Places by " + (ag ? ag.name : "this lister") + " · " + countText;
  }
  if (count) count.textContent = countText;
  if (grid) {
    grid.innerHTML = out.length
      ? out.map(listingCard).join("")
      : '<div class="empty"><h3>No places match that search</h3><p>Try a wider area, a bigger price range, or clear the verified filters.</p><p><a href="browse.html">Clear all filters</a></p></div>';
  }

  // reflect state in controls
  var set = function (id, v) { var el = document.getElementById(id); if (el) el.value = v; };
  set("fQ", p.q || ""); set("fMin", p.min || ""); set("fMax", p.max || "");
  set("fSort", sort);
  var v1 = document.getElementById("fVerified"); if (v1) v1.checked = onlyVerified;
  var v2 = document.getElementById("fVLister"); if (v2) v2.checked = onlyVLister;
  var tabs = document.querySelectorAll(".tab[data-type]");
  tabs.forEach(function (t) { t.classList.toggle("active", t.getAttribute("data-type") === type); });
}

function renderDetail() {
  var root = document.getElementById("detailRoot");
  if (!root) return;
  var id = params().id;
  var l = null;
  for (var i = 0; i < LISTINGS.length; i++) if (LISTINGS[i].id === id) l = LISTINGS[i];
  if (!l) {
    root.innerHTML = '<div class="empty"><h3>That listing was not found</h3><p>It may have been removed, or the link is wrong.</p><p><a href="browse.html">Back to browse</a></p></div>';
    return;
  }
  var a = agentById(l.agentId);
  var badges = '<span class="badge sample">Sample listing</span><span class="badge type">' + typeLabel(l) + '</span>';
  if (l.verified) badges += '<span class="badge verified">Verified listing</span>';
  var size = l.type === "land" ? "Residential plot" : l.beds + " bedroom" + (l.beds > 1 ? "s" : "") + " · " + l.baths + " bathroom" + (l.baths > 1 ? "s" : "");
  var feats = l.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("");
  root.innerHTML =
    '<div><div class="photo"><img src="' + l.img + '" alt="' + esc(l.title) + '"></div>'
    + '<div class="badges" style="margin-top:14px">' + badges + '</div>'
    + '<h1>' + esc(l.title) + '</h1>'
    + '<p class="muted">' + esc(l.area) + ', ' + esc(l.city) + ' · ' + esc(l.region) + '</p>'
    + '<div class="price" style="font-size:1.6rem;margin:10px 0">' + priceOf(l) + ' <span>' + (l.priceSuffix || "") + '</span></div>'
    + '<div class="facts">'
    + '<div class="fact"><b>' + esc(l.kind) + '</b><span>Property type</span></div>'
    + '<div class="fact"><b>' + size + '</b><span>Size</span></div>'
    + '<div class="fact"><b>' + (l.verified ? "Verified" : "Not verified") + '</b><span>Listing check</span></div>'
    + '</div>'
    + '<h2>About this place</h2><p>' + esc(l.blurb) + '</p>'
    + '<p class="illus-note">Photo is an AI illustration of a sample listing, not a photo of a real home.</p>'
    + '<h2 style="margin-top:18px">What it has</h2><ul>' + feats + '</ul></div>'
    + '<div class="side"><div class="panel"><h3>Listed by ' + esc(a ? a.name : "—") + '</h3>'
    + '<p class="muted small">' + esc(a ? a.bio : "") + '</p>'
    + '<p class="small">Areas: ' + esc(a ? a.areas : "") + '</p>'
    + '<p>' + (a && a.verified ? '<span class="badge verified">Verified lister</span>' : '<span class="badge">Lister not verified</span>') + '</p>'
    + '<p style="margin-top:10px"><a class="btn block" href="agents.html">See all agents</a></p></div>'
    + '<div class="panel"><h3>Contact the lister</h3>'
    + '<form class="demo-form"><label for="cName">Your name</label><input id="cName" required>'
    + '<label for="cPhone">Phone or WhatsApp</label><input id="cPhone" required>'
    + '<label for="cMsg">Message</label><textarea id="cMsg" placeholder="Hi, I would like to view this place."></textarea>'
    + '<p style="margin-top:14px"><button class="btn block" type="submit">Send message</button></p></form>'
    + '<div class="notice info form-note" hidden>Thanks — but messages are not sent in this preview. Contact and viewing requests arrive with the database version.</div></div>'
    + '<div class="panel"><button class="btn light block demo-save" type="button">Save this place</button>'
    + '<p class="save-note small muted" hidden>Saving arrives with the database version — sign in will keep your saved places.</p></div>'
    + '</div>';
  wireDemo(root);
}

function wireDemo(scope) {
  scope = scope || document;
  scope.querySelectorAll("form.demo-form").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = f.parentElement.querySelector(".form-note");
      if (note) { note.hidden = false; note.scrollIntoView({ block: "nearest" }); }
    });
  });
  scope.querySelectorAll(".demo-save").forEach(function (b) {
    b.addEventListener("click", function () {
      var note = b.parentElement.querySelector(".save-note");
      if (note) note.hidden = false;
    });
  });
}

document.addEventListener("DOMContentLoaded", function () {
  renderHeaderAuth();

  var btn = document.getElementById("menuBtn");
  var nav = document.getElementById("mainNav");
  if (btn && nav) btn.addEventListener("click", function () { nav.classList.toggle("open"); });

  // featured listings on home
  var feat = document.getElementById("featured");
  if (feat) feat.innerHTML = LISTINGS.map(listingCard).join("");

  // browse page
  if (document.getElementById("results")) {
    applyBrowse();
    var form = document.getElementById("filterForm");
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var q = new URLSearchParams();
        var v = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; };
        var type = document.querySelector(".tab.active");
        q.set("type", type ? type.getAttribute("data-type") : "all");
        var qv = v("fQ"); if (qv) q.set("q", qv);
        var mn = v("fMin"); if (mn) q.set("min", mn);
        var mx = v("fMax"); if (mx) q.set("max", mx);
        var so = v("fSort"); if (so && so !== "new") q.set("sort", so);
        if (document.getElementById("fVerified").checked) q.set("verified", "1");
        if (document.getElementById("fVLister").checked) q.set("vlister", "1");
        var ag = params().agent; if (ag) q.set("agent", ag);
        window.location.search = q.toString();
      });
      document.querySelectorAll(".tab[data-type]").forEach(function (t) {
        t.addEventListener("click", function () {
          document.querySelectorAll(".tab[data-type]").forEach(function (x) { x.classList.remove("active"); });
          t.classList.add("active");
          form.requestSubmit();
        });
      });
    }
  }

  // detail page
  renderDetail();

  // sign-up role preselect (?role=agent|landlord|renter)
  var role = params().role;
  if (role) {
    var r = document.querySelector('input[name="role"][value="' + role + '"]');
    if (r) r.checked = true;
  }

  wireDemo(document);
});
