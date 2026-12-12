/* StayHome GH — static test version behaviour, visual parity with live.
   Search/filter, sign-up/log-in, listing upload, profiles, saving,
   viewing requests, alerts and notifications all run in the browser
   on localStorage. No network, no backend. */

function esc(s) { return shghEsc(s); }
function params() {
  var p = {};
  new URLSearchParams(window.location.search).forEach(function (v, k) { p[k] = v; });
  return p;
}
function verifiedTag() {
  return '<span class="tag ok">' + shghIcon("badgeCheck", 12) + " Verified</span>";
}
function typeIconName(type) {
  return type === "land" ? "land" : type === "sale" ? "tag" : "key";
}
function statusTag(l) {
  var map = {
    pending: ["Pending review", "warn"], approved: ["Live", "ok"],
    rejected: ["Rejected", "bad"], paused: ["Paused", ""], sold: ["Sold / rented", ""]
  };
  var s = map[shghListingStatus(l)] || map.approved;
  return '<span class="tag ' + s[1] + '">' + s[0] + "</span>";
}
function listerOf(l) {
  var a = null;
  var prof = l.ownerEmail ? shghGetProfile(l.ownerEmail) : null;
  return {
    agent: a, profile: prof,
    name: a ? (a.agency || a.name) : (prof && prof.agency) || l.ownerName || "—",
    person: a ? a.name : (prof ? prof.name : l.ownerName || ""),
    role: a ? a.role : (prof ? prof.role : l.ownerRole || "landlord"),
    bio: a ? a.bio : (prof ? prof.bio || "" : ""),
    phone: a ? a.phone : (prof ? prof.phone || "" : l.ownerPhone || ""),
    whatsapp: a ? a.phone : (prof ? prof.whatsapp || prof.phone || "" : l.ownerWhatsapp || l.ownerPhone || "")
  };
}
function listingCard(l, layout) {
  var acc = shghCurrentAccount();
  var mine = !!(l.ownerEmail && acc && l.ownerEmail === acc.email);
  var lister = listerOf(l);
  var saved = shghIsSaved(l.id);
  var location = [l.area, l.city, l.region].filter(Boolean).join(", ");
  var media = l.img
    ? '<img src="' + esc(l.img) + '" alt="' + esc(l.title + " in " + location) + '" loading="lazy" decoding="async">'
    : '<span class="card-media-ph">' + shghIcon(l.type === "land" ? "land" : "building", 44) + "</span>";
  var facts = "";
  if (l.type !== "land" && l.beds) facts += '<span>' + shghIcon("bed", 15) + " " + l.beds + " bed</span>";
  if (l.type !== "land" && l.baths) facts += '<span>' + shghIcon("bath", 15) + " " + l.baths + " bath</span>";
  if (l.plotSizeText) facts += '<span>' + shghIcon("ruler", 15) + " " + esc(l.plotSizeText) + "</span>";
  if (l.landUse) facts += "<span>" + esc(l.landUse) + " land</span>";
  if (l.titleStatus) facts += "<span>" + esc(l.titleStatus) + "</span>";
  facts += '<span class="cap">' + esc(l.kind || "") + "</span>";
  if (shghListingHasVideo(l)) facts += '<span>' + shghIcon("video", 15) + " Video</span>";
  var bottomTags = "";
  if (l.featured) bottomTags += '<span class="tag amber">' + shghIcon("star", 12) + " Featured</span>";
  if (mine && shghListingStatus(l) !== "approved") bottomTags += statusTag(l);
  return '<article class="card' + (layout === "list" ? " list-card" : "") + '">'
    + '<div class="card-media">'
    + '<a class="card-media-link" href="listing.html?id=' + encodeURIComponent(l.id) + '" aria-label="View ' + esc(l.title) + '">' + media + "</a>"
    + '<span class="tag card-type-badge">' + shghIcon(typeIconName(l.type), 12) + " " + typeLabel(l) + "</span>"
    + (bottomTags ? '<span class="card-bottom-tags">' + bottomTags + "</span>" : "")
    + '<button type="button" class="heart-btn' + (saved ? " saved" : "") + '" data-save="' + esc(l.id) + '"'
    + ' aria-label="' + (saved ? "Remove " : "Save ") + esc(l.title) + (saved ? " from" : " to") + ' saved places" aria-pressed="' + saved + '">'
    + shghIcon("heart", 19) + "</button>"
    + "</div>"
    + '<div class="card-body">'
    + '<p class="card-price">' + esc(priceOf(l)) + "</p>"
    + '<a class="card-title" href="listing.html?id=' + encodeURIComponent(l.id) + '">' + esc(l.title) + "</a>"
    + '<p class="card-loc">' + shghIcon("pin", 14) + " " + esc(location) + "</p>"
    + '<div class="card-facts">' + facts + "</div>"
    + '<p class="card-lister"><span>' + esc(lister.name) + "</span>"
    + ((shghListingVerified(l) || shghListerVerified(l)) ? verifiedTag() : "")
    + "</p>"
    + (mine ? '<div class="card-actions"><button type="button" class="btn-ghost btn-sm" data-del-listing="' + esc(l.id) + '">'
      + shghIcon("trash", 15) + " Delete</button></div>" : "")
    + "</div></article>";
}
function emptyState(title, body, actionLabel, actionHref) {
  return '<div class="empty-state"><h3>' + esc(title) + "</h3><p>" + esc(body) + "</p>"
    + (actionLabel ? '<a class="btn-primary" href="' + actionHref + '">' + esc(actionLabel) + "</a>" : "")
    + "</div>";
}
function sectionHead(title, sub, actionHtml) {
  return '<div class="section-head"><h2>' + title + "</h2>"
    + (sub ? '<span class="sub">' + sub + "</span>" : "")
    + (actionHtml ? '<span class="action">' + actionHtml + "</span>" : "") + "</div>";
}

/* ---------------- homepage ---------------- */
function renderHome() {
  var root = document.getElementById("homeRoot");
  if (!root) return;
  var acc = shghCurrentAccount();
  var visible = shghVisibleListings();
  var featured = visible.filter(function (l) { return l.featured; }).slice(0, 6);
  var latest = visible.slice(0, 6);
  var counts = {
    total: visible.length,
    rent: visible.filter(function (l) { return l.type === "rent"; }).length,
    sale: visible.filter(function (l) { return l.type === "sale"; }).length,
    land: visible.filter(function (l) { return l.type === "land"; }).length
  };
  var recentIds = shghRecentIds();
  var recent = recentIds.map(function (id) { return shghFindListing(id); })
    .filter(function (l) { return l && shghListingStatus(l) === "approved"; }).slice(0, 3);

  var places = ["Accra", "Kumasi", "Tamale", "Takoradi", "Cape Coast", "Ho"];
  var h = '<section class="hero"><div class="hero-grid"><div class="hero-copy">'
    + '<p class="hero-pill">' + shghIcon("pin", 14) + " Rooms, homes &amp; plots all over Ghana</p>"
    + '<h1>Where will you<br>stay <span class="accent">next?</span></h1>'
    + '<p class="hero-lede">Tell us the town. We&rsquo;ll show what&rsquo;s on offer there — a room to rent, '
    + "a house to buy, or a plot to build on — and you talk straight to the person offering it. "
    + "No money passes through StayHome GH.</p>"
    + '<form class="search-bar" role="search" action="browse.html" method="get">'
    + '<label class="sr-only" for="home-search">Search by town or neighbourhood</label>'
    + '<div class="search-input-wrap">' + shghIcon("search", 19)
    + '<input id="home-search" name="q" placeholder="Try a town or neighbourhood — Osu, Kumasi, Tamale…" aria-label="Search by town or neighbourhood"></div>'
    + '<button type="submit" class="btn-primary">Search</button></form>'
    + '<div class="popular"><span class="popular-label">Popular:</span>'
    + places.map(function (p) {
      return '<a class="popular-pill" href="browse.html?q=' + encodeURIComponent(p) + '">' + p + "</a>";
    }).join("") + "</div>";
  if (counts.total > 0) {
    h += '<p class="hero-counts">' + counts.total + (counts.total === 1 ? " place" : " places")
      + " on offer right now · " + counts.rent + " to rent · " + counts.sale + " to buy · "
      + counts.land + (counts.land === 1 ? " plot" : " plots") + "</p>";
  }
  if (!acc) {
    h += '<div class="hero-auth">'
      + '<a class="btn-primary" href="signup.html">' + shghIcon("userPlus", 17) + " Create account</a>"
      + '<a class="btn-ghost" href="login.html">' + shghIcon("login", 17) + " Log in</a>"
      + '<span class="hero-auth-note">as a renter, landlord or agent</span></div>';
  }
  h += '</div><img class="hero-img" src="assets/img/hero.jpg" loading="lazy" decoding="async" '
    + 'alt="Illustration of homes, an apartment building, and a marked plot of land under palm trees"></div></section>';

  if (featured.length) {
    h += sectionHead("In the spotlight", "Hand-picked by our team")
      + '<div class="card-grid">' + featured.map(function (l) { return listingCard(l); }).join("") + "</div>";
  }
  h += sectionHead("Just added", "", '<a class="btn-ghost btn-sm" href="browse.html">See all</a>');
  h += latest.length
    ? '<div class="card-grid">' + latest.map(function (l) { return listingCard(l); }).join("") + "</div>"
    : emptyState("Nothing here yet — be the first",
      "We are just opening our doors. If you have a room, a house or a plot to offer, put it up — our team looks over every listing before anyone sees it.",
      "Add your place", "list-property.html");

  if (recent.length) {
    h += sectionHead("You looked at these")
      + '<div class="card-grid">' + recent.map(function (l) { return listingCard(l); }).join("") + "</div>";
  }

  var roleCards = [
    { role: "Renters", icon: "key", chip: "green", title: "Looking for your next place",
      body: "Search single rooms, apartments, family homes and plots in towns all over Ghana. Save the ones you like, set an alert, and message the owner yourself.",
      cta: "Browse places", href: "browse.html", signup: "signup.html?role=renter", signupLabel: "Create a renter account" },
    { role: "Landlords", icon: "home", chip: "amber", title: "Have a place to offer?",
      body: "Put up a room or house to rent, a home to buy, or a plot of land. You set the price, seekers reach you on WhatsApp, and you manage it all from your dashboard.",
      cta: "Add your place", href: "list-property.html", signup: "signup.html?role=landlord", signupLabel: "Create a landlord account" },
    { role: "Agents", icon: "handshake", chip: "green", title: "Grow the areas you cover",
      body: "Build a public profile with the towns you know, list places for owners, and let renters and buyers come to you — viewing requests land in your dashboard.",
      cta: acc && acc.role === "agent" ? "Open my dashboard" : "Join as an agent",
      href: acc && acc.role === "agent" ? "dashboard.html" : "signup.html?role=agent", signup: "", signupLabel: "" },
    { role: "Diaspora families", icon: "globe", chip: "amber", title: "Back home, from abroad",
      body: "Own a house or plot in Ghana while you live outside? List it from where you are, name someone on the ground for viewings, and stay in charge of every deal.",
      cta: "Listing from abroad", href: "diaspora.html", signup: "", signupLabel: "" }
  ];
  h += sectionHead("Whoever you are, there&rsquo;s a door for you", "Four ways people use StayHome GH")
    + '<div class="role-grid">' + roleCards.map(function (c) {
      return '<article class="panel role-card"><div class="role-head">'
        + '<span class="icon-chip ' + c.chip + '">' + shghIcon(c.icon, 22) + "</span>"
        + '<p class="role-name">' + c.role + "</p></div>"
        + "<h3>" + c.title + '</h3><p class="body">' + c.body + "</p>"
        + '<div class="role-actions"><a class="btn-primary btn-sm" href="' + c.href + '">' + c.cta + "</a>"
        + (!acc && c.signup ? '<a class="text-link" href="' + c.signup + '">' + c.signupLabel + "</a>" : "")
        + "</div></article>";
    }).join("") + "</div>";

  var steps = [
    { icon: "userPlus", title: "Create your account",
      body: "Pick renter, landlord or agent, add your name and email. A minute, and your dashboard is yours." },
    { icon: "search", title: "Browse or list",
      body: "Start with one search and trim by price, rooms and area — or put your own place up with photos, a price and your WhatsApp number." },
    { icon: "message", title: "Connect directly",
      body: "Every listing talks straight to the person offering it. Ask your questions on WhatsApp and arrange a day to go and see it." },
    { icon: "handshake", title: "Close off-platform",
      body: "Walk the land, have your lawyer check the papers, and pay the owner or agent directly. No money ever passes through StayHome GH." }
  ];
  h += sectionHead("How it works", "We make the introduction — you two do the rest")
    + '<div class="how-grid">' + steps.map(function (s, i) {
      return '<div class="panel how-card"><div class="how-top">' + shghIcon(s.icon, 22)
        + '<span class="how-num" aria-hidden="true">' + (i + 1) + "</span></div>"
        + "<h3>" + s.title + "</h3><p>" + s.body + "</p></div>";
    }).join("") + "</div>";

  var cats = [
    { type: "rent", icon: "key", title: "Somewhere to rent", body: "Single rooms, chamber and hall, apartments and houses." },
    { type: "sale", icon: "building", title: "A home of your own", body: "Houses and apartments put up for sale by their owners and agents." },
    { type: "land", icon: "land", title: "Land to build on", body: "Plots and acres, from a single plot to farmland." }
  ];
  h += '<div class="cat-grid">' + cats.map(function (c) {
    return '<a class="panel link-panel" href="browse.html?type=' + c.type + '">'
      + '<span class="icon-chip green">' + shghIcon(c.icon, 22) + "</span>"
      + '<span class="t">' + c.title + '</span><span class="b">' + c.body + "</span></a>";
  }).join("") + "</div>";

  h += '<div class="duo-grid">'
    + '<a class="panel link-panel" href="browse.html"><span class="icon-chip green">' + shghIcon("bell", 22) + "</span>"
    + '<span class="t">Save a search, get told</span>'
    + '<span class="b">Search once, tap &ldquo;Alert me&rdquo;, and we flag it here the moment a matching place goes live.</span></a>'
    + '<a class="panel link-panel" href="support.html"><span class="icon-chip green">' + shghIcon("lifebuoy", 22) + "</span>"
    + '<span class="t">Need a hand?</span>'
    + '<span class="b">Answers to the common questions, and a direct line to our team if you are stuck.</span></a>'
    + "</div>";

  h += '<div class="cta-band"><h2>Got a place people should see?</h2>'
    + "<p>Put it on StayHome GH with a few good photos and your WhatsApp number. "
    + "Seekers reach you themselves — we just make the introduction.</p>"
    + '<a class="btn-amber" href="list-property.html">Add your place</a></div>';

  root.innerHTML = h;
}

/* ---------------- browse (live-apply filters) ---------------- */
var browseState = null;
function browseInit() {
  var root = document.getElementById("browseRoot");
  if (!root) return;
  var p = params();
  browseState = {
    q: p.q || "", type: ["rent", "sale", "land"].indexOf(p.type) !== -1 ? p.type : "all",
    area: p.area || "", min: p.min || "", max: p.max || "",
    sort: ["price_asc", "price_desc", "price-asc", "price-desc"].indexOf(p.sort) !== -1
      ? p.sort.replace("-", "_") : "newest",
    layout: p.view === "list" ? "list" : "grid",
    minBeds: parseInt(p.beds, 10) || 0,
    amenities: p.amenities ? p.amenities.split(",").filter(Boolean) : [],
    hasVideo: p.video === "1",
    verifiedOnly: p.verified === "1",
    verifiedListerOnly: p.vlister === "1",
    landUse: p.landUse || "", titleStatus: p.titleStatus || "",
    minPlotSqm: p.plot ? parseInt(p.plot, 10) : null,
    agent: p.agent || "", owner: p.owner || "",
    page: 1, filtersOpen: false, alertOpen: false
  };
  renderBrowse();
}
function browseActiveCount(s) {
  return (s.area ? 1 : 0) + (s.min ? 1 : 0) + (s.max ? 1 : 0)
    + (s.type !== "land" && s.minBeds ? 1 : 0)
    + (s.type !== "land" ? s.amenities.length : 0)
    + (s.hasVideo ? 1 : 0) + (s.verifiedOnly ? 1 : 0) + (s.verifiedListerOnly ? 1 : 0)
    + (s.sort !== "newest" ? 1 : 0)
    + (s.type === "land" && s.landUse ? 1 : 0)
    + (s.type === "land" && s.titleStatus ? 1 : 0)
    + (s.type === "land" && s.minPlotSqm ? 1 : 0);
}
function pillHtml(label, active, attrs) {
  return '<button type="button" class="pill" aria-pressed="' + !!active + '" ' + attrs + ">"
    + (active ? shghIcon("check", 14) : "") + esc(label) + "</button>";
}
function renderBrowse() {
  var root = document.getElementById("browseRoot");
  if (!root || !browseState) return;
  var s = browseState;
  var acc = shghCurrentAccount();
  var active = browseActiveCount(s);
  var tabs = [["all", "All"], ["rent", "Rent"], ["sale", "Homes for sale"], ["land", "Land"]];

  var h = '<div class="tabs" role="group" aria-label="What are you looking for">'
    + tabs.map(function (t) {
      return '<button type="button" class="chip" data-browse-type="' + t[0] + '" aria-pressed="'
        + (s.type === t[0]) + '">' + t[1] + "</button>";
    }).join("") + "</div>";

  h += '<div class="browse-search-row">'
    + '<form class="browse-search-form" role="search" id="browseSearchForm">'
    + '<label for="search-q">Area, city or region</label>'
    + '<div class="search-bar bordered"><div class="search-input-wrap">' + shghIcon("search", 19)
    + '<input id="search-q" value="' + esc(s.q) + '" placeholder="e.g. Osu, Kumasi, Northern"></div>'
    + '<button type="submit" class="btn-primary">Search</button></div></form>'
    + '<button type="button" class="btn-ghost adv-toggle" id="advancedToggle" aria-expanded="' + s.filtersOpen
    + '" aria-controls="advanced-filters">' + shghIcon("sliders", 16) + " Advanced filters"
    + (!s.filtersOpen && active > 0
      ? '<span class="adv-count"><span aria-hidden="true">·</span><span class="adv-count-badge" id="advancedCount">'
        + active + "</span></span>" : "")
    + '<span class="adv-chevron">' + shghIcon("chevDown", 16) + "</span></button></div>";

  if (s.filtersOpen) {
    h += '<aside id="advanced-filters" class="adv-panel" aria-label="Advanced filters"><div class="adv-grid">'
      + '<div class="field"><label for="f-area">Area or region</label>'
      + '<input id="f-area" value="' + esc(s.area) + '" placeholder="Osu, Spintex, Ahodwo…"></div>'
      + '<div class="field"><label for="f-min">Min price (GH₵)</label>'
      + '<input id="f-min" type="number" inputmode="numeric" value="' + esc(s.min) + '" placeholder="0"></div>'
      + '<div class="field"><label for="f-max">Max price (GH₵)</label>'
      + '<input id="f-max" type="number" inputmode="numeric" value="' + esc(s.max) + '" placeholder="No max"></div>'
      + '<div class="field"><label for="f-sort">Sort by</label><select id="f-sort">'
      + '<option value="newest"' + (s.sort === "newest" ? " selected" : "") + ">Newest first</option>"
      + '<option value="price_asc"' + (s.sort === "price_asc" ? " selected" : "") + ">Cheapest first</option>"
      + '<option value="price_desc"' + (s.sort === "price_desc" ? " selected" : "") + ">Highest price first</option>"
      + "</select></div>"
      + '<fieldset><legend>Trust</legend>'
      + '<label class="check-row" for="f-verified-listings"><input id="f-verified-listings" type="checkbox"'
      + (s.verifiedOnly ? " checked" : "") + "> Verified listings only</label>"
      + '<label class="check-row" for="f-verified-listers"><input id="f-verified-listers" type="checkbox"'
      + (s.verifiedListerOnly ? " checked" : "") + "> Verified listers only</label>"
      + '<div class="pill-row">' + pillHtml("Have a video tour", s.hasVideo, 'data-browse-video="1"') + "</div>"
      + '<p class="trust-note">One badge, one meaning: &ldquo;Verified&rdquo; means our admin team checked '
      + "the listing or the person offering it. Nobody can award it to themselves.</p></fieldset>";

    if (s.type !== "land") {
      h += '<fieldset><legend>Bedrooms, at least</legend><div class="pill-row">'
        + [0, 1, 2, 3, 4, 5].map(function (n) {
          return pillHtml(n === 0 ? "Any" : n + "+", s.minBeds === n, 'data-browse-beds="' + n + '"');
        }).join("") + "</div></fieldset>";
    } else {
      h += '<fieldset><legend>Land use</legend><div class="pill-row">'
        + pillHtml("Any use", s.landUse === "", 'data-browse-landuse=""')
        + SHGH_LAND_USES.map(function (u) {
          return pillHtml(u, s.landUse === u, 'data-browse-landuse="' + esc(u) + '"');
        }).join("") + "</div></fieldset>"
        + '<fieldset><legend>Title status</legend><div class="pill-row">'
        + pillHtml("Any papers", s.titleStatus === "", 'data-browse-title=""')
        + SHGH_TITLE_STATUSES.map(function (t) {
          return pillHtml(t, s.titleStatus === t, 'data-browse-title="' + esc(t) + '"');
        }).join("") + "</div>"
        + '<p class="trust-note">This is what the seller says about the papers — always have your own '
        + "lawyer confirm it before you pay.</p></fieldset>"
        + '<fieldset><legend>Plot size, at least</legend><div class="pill-row">'
        + pillHtml("Any size", s.minPlotSqm === null, 'data-browse-plot=""')
        + [[300, "300 m²+"], [600, "600 m²+"], [1000, "1,000 m²+"], [4047, "An acre+"]].map(function (o) {
          return pillHtml(o[1], s.minPlotSqm === o[0], 'data-browse-plot="' + o[0] + '"');
        }).join("") + "</div></fieldset>";
    }

    if (s.type !== "land") {
      h += '<fieldset><legend>Must have</legend><div class="pill-row">'
        + SHGH_AMENITIES.map(function (a) {
          return pillHtml(a, s.amenities.indexOf(a) !== -1, 'data-browse-amenity="' + esc(a) + '"');
        }).join("") + "</div></fieldset>";
    }

    h += '<fieldset><legend>View</legend><div class="view-toggle" role="group" aria-label="Results layout">'
      + '<button type="button" aria-label="Grid view" aria-pressed="' + (s.layout === "grid")
      + '" data-browse-view="grid">' + shghIcon("grid", 17) + "</button>"
      + '<button type="button" aria-label="List view" aria-pressed="' + (s.layout === "list")
      + '" data-browse-view="list">' + shghIcon("list", 17) + "</button>"
      + "</div></fieldset></div>";

    h += '<div class="adv-actions">'
      + '<button type="button" class="btn-primary" id="applyFilters">Apply filters</button>'
      + '<button type="button" class="btn-ghost" id="clearFilters">Clear all filters</button>'
      + '<button type="button" class="btn-ghost" id="alertToggle" aria-expanded="' + s.alertOpen + '">'
      + shghIcon("bell", 15) + " Alert me</button></div>";

    if (s.alertOpen) {
      h += '<div class="panel alert-panel"><h3>' + shghIcon("bell", 17) + " Save this search</h3>"
        + '<p class="sub">We will flag it in the app — bell at the top, and under Saved — the moment '
        + "a place matching this search goes live.</p>";
      if (!acc) {
        h += '<p class="sub"><strong>Sign in first:</strong> in this test version saved searches live '
          + 'with your account in this browser. <a href="login.html">Log in</a> or '
          + '<a href="signup.html">sign up</a>, then tap Alert me again.</p>'
          + '<div class="alert-row"><button type="button" class="btn-ghost" id="alertCancel">Cancel</button></div>';
      } else {
        h += '<div class="alert-row"><div class="field"><label for="alert-email">Email (optional)</label>'
          + '<input id="alert-email" type="email" value="' + esc(acc.email) + '" placeholder="you@example.com"></div>'
          + '<button type="button" class="btn-primary" id="alertSave">Save search alert</button>'
          + '<button type="button" class="btn-ghost" id="alertCancel">Cancel</button></div>'
          + '<p class="sub">The email is only stored with the alert in this browser — alerts flag in the bell and under Saved, no email is sent.</p>';
      }
      h += "</div>";
    }
    h += '<p class="adv-disclaimer">' + esc(SHGH_DISCLAIMER) + "</p></aside>";
  }

  /* results */
  var out = shghVisibleListings().filter(function (l) { return shghListingMatches(l, s); });
  if (s.sort === "price_asc") out.sort(function (a, b) { return a.price - b.price; });
  if (s.sort === "price_desc") out.sort(function (a, b) { return b.price - a.price; });
  var pageCount = Math.max(1, Math.ceil(out.length / 12));
  if (s.page > pageCount) s.page = pageCount;
  var pageItems = out.slice((s.page - 1) * 12, s.page * 12);

  h += '<section class="results" aria-label="Search results"><div class="results-head">'
    + "<h2>" + (s.q.trim() ? "Places in &ldquo;" + esc(s.q.trim()) + "&rdquo;" : "What&rsquo;s on offer") + "</h2>"
    + '<span class="results-count" id="resultsCount">' + out.length + (out.length === 1 ? " place" : " places") + "</span>"
    + "</div>";
  if (s.agent || s.owner) {
    var who = s.agent ? (agentById(s.agent) || {}).agency || (agentById(s.agent) || {}).name
      : (shghGetProfile(s.owner) || {}).name || s.owner;
    h += '<p class="note-line">Showing places by ' + esc(who || "this lister")
      + '. <a href="browse.html">Show everything</a></p>';
  }
  if (!out.length) {
    if (!shghVisibleListings().length && !s.q.trim() && active === 0 && !s.agent && !s.owner) {
      h += emptyState("No places yet — be the first",
        "StayHome GH is just opening. If you have a room, a house or a plot to offer, add it and our team will look it over before it goes live.",
        "Add your place", "list-property.html");
    } else {
      h += '<div class="empty-state"><h3>Nothing matches that yet</h3>'
        + "<p>Try another town, loosen the budget, or clear the filters. Or open Advanced filters "
        + "and tap Alert me, and we will flag it when a match lands.</p>"
        + '<button type="button" class="btn-primary" id="emptyClear">'
        + (active > 0 ? "Clear all filters" : "Show everything") + "</button></div>";
    }
  } else {
    h += '<div class="card-grid browse' + (s.layout === "list" ? " list-layout" : "") + '" id="results">'
      + pageItems.map(function (l) { return listingCard(l, s.layout); }).join("") + "</div>";
    if (pageCount > 1) {
      h += '<nav class="pagination" aria-label="Search pages">'
        + '<button type="button" class="btn-ghost btn-sm" aria-label="Previous page" data-browse-page="prev"'
        + (s.page <= 1 ? " disabled" : "") + ">" + shghIcon("chevLeft", 17) + "</button>";
      for (var i = 1; i <= pageCount; i++) {
        h += '<button type="button" class="page-btn" aria-label="Page ' + i + '" data-browse-page="' + i + '"'
          + (s.page === i ? ' aria-current="page"' : "") + ">" + i + "</button>";
      }
      h += '<button type="button" class="btn-ghost btn-sm" aria-label="Next page" data-browse-page="next"'
        + (s.page >= pageCount ? " disabled" : "") + ">" + shghIcon("chevRight", 17) + "</button></nav>";
    }
  }
  h += "</section>";
  root.innerHTML = h;
  wireBrowse();
}
function browseResetPage() { browseState.page = 1; }
function wireBrowse() {
  var s = browseState;
  var root = document.getElementById("browseRoot");
  var rerender = function (keepFocusId) {
    var val = null, start = null;
    if (keepFocusId) {
      var el = document.getElementById(keepFocusId);
      if (el) { val = el.value; try { start = el.selectionStart; } catch (e) {} }
    }
    renderBrowse();
    if (keepFocusId) {
      var el2 = document.getElementById(keepFocusId);
      if (el2) {
        el2.focus();
        if (start !== null && el2.setSelectionRange) {
          try { el2.setSelectionRange(start, start); } catch (e) {}
        }
      }
    }
  };
  root.querySelectorAll("[data-browse-type]").forEach(function (b) {
    b.addEventListener("click", function () {
      s.type = b.getAttribute("data-browse-type");
      browseResetPage(); rerender();
    });
  });
  var q = document.getElementById("search-q");
  if (q) q.addEventListener("input", function () {
    s.q = q.value; browseResetPage(); rerender("search-q");
  });
  var form = document.getElementById("browseSearchForm");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault(); browseResetPage(); rerender();
  });
  var toggle = document.getElementById("advancedToggle");
  if (toggle) toggle.addEventListener("click", function () {
    s.filtersOpen = !s.filtersOpen; rerender();
  });
  var bindInput = function (id, key) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("input", function () {
      s[key] = el.value; browseResetPage(); rerender(id);
    });
  };
  bindInput("f-area", "area");
  bindInput("f-min", "min");
  bindInput("f-max", "max");
  var sort = document.getElementById("f-sort");
  if (sort) sort.addEventListener("change", function () {
    s.sort = sort.value; browseResetPage(); rerender();
  });
  var bindCheck = function (id, key) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("change", function () {
      s[key] = el.checked; browseResetPage(); rerender();
    });
  };
  bindCheck("f-verified-listings", "verifiedOnly");
  bindCheck("f-verified-listers", "verifiedListerOnly");
  root.querySelectorAll("[data-browse-video]").forEach(function (b) {
    b.addEventListener("click", function () { s.hasVideo = !s.hasVideo; browseResetPage(); rerender(); });
  });
  root.querySelectorAll("[data-browse-beds]").forEach(function (b) {
    b.addEventListener("click", function () {
      s.minBeds = parseInt(b.getAttribute("data-browse-beds"), 10) || 0;
      browseResetPage(); rerender();
    });
  });
  root.querySelectorAll("[data-browse-amenity]").forEach(function (b) {
    b.addEventListener("click", function () {
      var a = b.getAttribute("data-browse-amenity");
      var i = s.amenities.indexOf(a);
      if (i === -1) s.amenities.push(a); else s.amenities.splice(i, 1);
      browseResetPage(); rerender();
    });
  });
  root.querySelectorAll("[data-browse-landuse]").forEach(function (b) {
    b.addEventListener("click", function () {
      s.landUse = b.getAttribute("data-browse-landuse"); browseResetPage(); rerender();
    });
  });
  root.querySelectorAll("[data-browse-title]").forEach(function (b) {
    b.addEventListener("click", function () {
      s.titleStatus = b.getAttribute("data-browse-title"); browseResetPage(); rerender();
    });
  });
  root.querySelectorAll("[data-browse-plot]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-browse-plot");
      s.minPlotSqm = v ? parseInt(v, 10) : null;
      browseResetPage(); rerender();
    });
  });
  root.querySelectorAll("[data-browse-view]").forEach(function (b) {
    b.addEventListener("click", function () { s.layout = b.getAttribute("data-browse-view"); rerender(); });
  });
  var clearAll = function () {
    s.area = ""; s.min = ""; s.max = ""; s.minBeds = 0; s.amenities = [];
    s.hasVideo = false; s.verifiedOnly = false; s.verifiedListerOnly = false;
    s.landUse = ""; s.titleStatus = ""; s.minPlotSqm = null; s.sort = "newest";
    browseResetPage();
  };
  var apply = document.getElementById("applyFilters");
  if (apply) apply.addEventListener("click", function () {
    browseResetPage(); s.filtersOpen = false; rerender();
  });
  var clear = document.getElementById("clearFilters");
  if (clear) clear.addEventListener("click", function () { clearAll(); rerender(); });
  var emptyClear = document.getElementById("emptyClear");
  if (emptyClear) emptyClear.addEventListener("click", function () {
    if (browseActiveCount(s) > 0) clearAll();
    else { s.q = ""; s.type = "all"; s.agent = ""; s.owner = ""; browseResetPage(); }
    rerender();
  });
  root.querySelectorAll("[data-browse-page]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-browse-page");
      if (v === "prev") s.page = Math.max(1, s.page - 1);
      else if (v === "next") s.page = s.page + 1;
      else s.page = parseInt(v, 10) || 1;
      rerender();
    });
  });
  var alertToggle = document.getElementById("alertToggle");
  if (alertToggle) alertToggle.addEventListener("click", function () {
    s.alertOpen = !s.alertOpen; rerender();
  });
  var alertCancel = document.getElementById("alertCancel");
  if (alertCancel) alertCancel.addEventListener("click", function () {
    s.alertOpen = false; rerender();
  });
  var alertSave = document.getElementById("alertSave");
  if (alertSave) alertSave.addEventListener("click", function () {
    var acc = shghCurrentAccount();
    if (!acc) return;
    var emailEl = document.getElementById("alert-email");
    var alert = {
      id: shghUid("al"), email: acc.email,
      alertEmail: emailEl ? emailEl.value.trim() : "",
      q: s.q.trim(), type: s.type, area: s.area.trim(),
      min: s.min, max: s.max,
      minBeds: s.type === "land" ? 0 : s.minBeds,
      amenities: s.type === "land" ? [] : s.amenities.slice(),
      hasVideo: s.hasVideo, verifiedOnly: s.verifiedOnly,
      verifiedListerOnly: s.verifiedListerOnly,
      landUse: s.type === "land" ? s.landUse : "",
      titleStatus: s.type === "land" ? s.titleStatus : "",
      minPlotSqm: s.type === "land" ? s.minPlotSqm : null,
      active: true, createdAt: Date.now()
    };
    alert.label = shghAlertLabel(alert);
    var dupe = shghAlerts().some(function (a) {
      return JSON.stringify([a.q, a.type, a.area, a.min, a.max, a.minBeds, a.amenities,
        a.hasVideo, a.verifiedOnly, a.verifiedListerOnly, a.landUse, a.titleStatus, a.minPlotSqm])
        === JSON.stringify([alert.q, alert.type, alert.area, alert.min, alert.max, alert.minBeds,
          alert.amenities, alert.hasVideo, alert.verifiedOnly, alert.verifiedListerOnly,
          alert.landUse, alert.titleStatus, alert.minPlotSqm]);
    });
    if (dupe) { shghToast("This search is already saved."); return; }
    shghAddAlert(alert);
    s.alertOpen = false;
    rerender();
    shghToast("Saved. We will flag it here when a matching place goes live.");
  });
}

/* ---------------- listing detail ---------------- */
function renderDetail() {
  var root = document.getElementById("detailRoot");
  if (!root) return;
  var id = params().id;
  var l = shghFindListing(id);
  if (!l) {
    root.innerHTML = emptyState("That place is gone",
      "It may have been taken down, or it is still waiting for our team to look it over. Have a look at what else is on offer.",
      "See what’s on offer", "browse.html");
    return;
  }
  var acc = shghCurrentAccount();
  var mine = !!(l.ownerEmail && acc && l.ownerEmail === acc.email);
  var status = shghListingStatus(l);
  if (status !== "approved" && !mine) {
    root.innerHTML = emptyState("That place is gone",
      "It may have been taken down, or it is still waiting for our team to look it over. Have a look at what else is on offer.",
      "See what’s on offer", "browse.html");
    return;
  }
  shghRecordRecent(l.id);
  var views = shghListingViews(l.id, true);
  var lister = listerOf(l);
  var location = [l.area, l.city, l.region].filter(Boolean).join(", ");
  var images = (l.images && l.images.length) ? l.images : (l.img ? [l.img] : []);
  var saved = shghIsSaved(l.id);
  var wa = shghWhatsappLink(lister.whatsapp,
    'Hello, I saw your listing on StayHome GH: "' + l.title + '" in ' + location
    + " (" + priceOf(l) + "). Is it still available?");

  var h = '<a class="btn-ghost back-btn" href="browse.html?type=' + l.type + '">'
    + shghIcon("arrowLeft", 16) + " Back to the list</a>";
  if (status !== "approved") {
    h += '<p class="notice warn" style="margin-top:16px" role="status">This listing is '
      + esc(status) + " — only you and the StayHome GH admin can see it.</p>";
  }

  h += '<div class="detail-grid">';
  if (images.length) {
    h += '<div class="gallery"><img class="detail-photo" id="detailPhoto" src="' + esc(images[0]) + '" alt="'
      + esc(l.title + " in " + location) + '">';
    if (images.length > 1) {
      h += '<button type="button" class="gallery-arrow prev" id="galleryPrev" aria-label="Previous photo">&#8249;</button>'
        + '<button type="button" class="gallery-arrow next" id="galleryNext" aria-label="Next photo">&#8250;</button>'
        + '<span class="gallery-count" id="galleryCount">1 of ' + images.length + "</span>";
    }
    h += "</div>";
    if (images.length > 1) {
      h += '<div class="thumb-row">' + images.map(function (src, i) {
        return '<button type="button" data-photo="' + esc(src) + '" data-photo-i="' + i + '" aria-label="Photo ' + (i + 1)
          + " of " + esc(l.title) + '" aria-pressed="' + (i === 0) + '"><img src="' + esc(src)
          + '" alt="" loading="lazy" decoding="async"></button>';
      }).join("") + "</div>";
    }
  } else {
    h += '<div class="detail-photo-ph">' + shghIcon(l.type === "land" ? "land" : "building", 72) + "</div>";
  }

  /* about */
  h += '<div class="panel about-panel"><h2>About this ' + (l.type === "land" ? "plot" : "place") + "</h2>";
  h += l.blurb
    ? '<p class="desc">' + esc(l.blurb) + "</p>"
    : '<p class="desc">No write-up from the lister yet — ask them on WhatsApp and they can fill you in.</p>';
  var amenities = l.amenities || [];
  if (amenities.length) {
    h += "<h3>What&rsquo;s included</h3>" + '<div class="amenity-tags">'
      + amenities.map(function (a) {
        return '<span class="tag">' + shghIcon("check", 13) + " " + esc(a) + "</span>";
      }).join("") + "</div>";
  }
  if ((l.features || []).length) {
    h += "<h3>More details</h3>" + '<div class="amenity-tags">'
      + l.features.map(function (f) {
        return '<span class="tag">' + shghIcon("check", 13) + " " + esc(f) + "</span>";
      }).join("") + "</div>";
  }
  if (l.videoKey) {
    h += '<div class="video-tour"><h3>Video tour</h3>'
      + '<video class="tour-video" id="tourVideo" controls playsinline preload="metadata"'
      + (images.length ? ' poster="' + esc(images[0]) + '"' : "") + "></video>"
      + '<p class="sub" id="tourVideoNote">Loading the video tour…</p></div>';
  } else if (l.videoUrl && String(l.videoUrl).trim()) {
    h += '<p class="video-link"><a href="' + esc(l.videoUrl) + '" target="_blank" rel="noreferrer">'
      + shghIcon("video", 18) + " Watch the video tour</a></p>";
  }
  h += '<p class="about-disclaimer">' + esc(SHGH_DISCLAIMER) + "</p></div>";

  /* info panel */
  var facts = "";
  if (l.type !== "land" && l.beds) facts += '<span>' + shghIcon("bed", 16) + " " + l.beds + " bedrooms</span>";
  if (l.type !== "land" && l.baths) facts += '<span>' + shghIcon("bath", 16) + " " + l.baths + " bathrooms</span>";
  if (l.plotSizeText) facts += '<span>' + shghIcon("ruler", 16) + " " + esc(l.plotSizeText) + "</span>";
  if (l.plotSizeSqm != null) facts += "<span>" + Number(l.plotSizeSqm).toLocaleString("en-US") + " m²</span>";
  if (l.landUse) facts += "<span>" + esc(l.landUse) + " land</span>";
  if (l.titleStatus) facts += "<span>Papers: " + esc(l.titleStatus) + "</span>";
  facts += '<span class="cap">' + esc(l.kind || "") + "</span>";
  facts += '<span>' + shghIcon("eye", 16) + " " + views + " views</span>";

  h += '<div class="info-col"><div class="panel info-panel">'
    + '<div class="tag-row"><span class="tag">' + shghIcon(typeIconName(l.type), 12) + " " + typeLabel(l) + "</span>"
    + (l.featured ? '<span class="tag amber">' + shghIcon("star", 12) + " Spotlight</span>" : "")
    + ((shghListingVerified(l) || shghListerVerified(l)) ? verifiedTag() : "")
    + (mine && status !== "approved" ? statusTag(l) : "")
    + "</div>"
    + "<h1>" + esc(l.title) + "</h1>"
    + '<p class="info-loc">' + shghIcon("pin", 16) + " " + esc(location) + "</p>"
    + '<p class="info-price">' + esc(priceOf(l)) + "</p>"
    + '<div class="info-facts">' + facts + "</div>"
    + '<div class="lister-block"><p class="lister-name">' + esc(lister.name) + "</p>"
    + '<p class="lister-sub">' + esc(lister.role)
    + (lister.person && lister.person !== lister.name ? " · " + esc(lister.person) : "")
    + "</p>"
    + (lister.bio ? '<p class="lister-bio">' + esc(lister.bio) + "</p>" : "")
    + (l.ownerEmail
      ? '<p style="margin-top:8px"><a class="text-link" href="agent.html?u=' + encodeURIComponent(l.ownerEmail)
        + '">View agent profile</a></p>' : "")
    + "</div>"
    + '<div class="info-actions">';
  if (lister.phone) {
    h += '<a class="btn-ghost" href="tel:' + esc(String(lister.phone).replace(/\s/g, "")) + '">'
      + shghIcon("phone", 17) + " Call " + esc(lister.phone) + "</a>";
  }
  h += '<div class="row">'
    + '<button type="button" class="btn-ghost" data-save-detail="' + esc(l.id) + '" aria-pressed="' + saved + '">'
    + '<span class="heart-inline' + (saved ? " saved" : "") + '">' + shghIcon("heart", 17) + "</span> "
    + '<span data-save-label>' + (saved ? "Saved" : "Save") + "</span></button>"
    + '<button type="button" class="btn-ghost" id="reportOpen">' + shghIcon("flag", 17) + " Report</button>"
    + "</div>";
  if (!mine && status === "approved") {
    h += '<div id="viewingWrap"><button type="button" class="btn-ghost" id="viewingOpen" style="width:100%">'
      + shghIcon("eye", 17) + " Request a viewing</button></div>";
  }
  if (mine) {
    h += '<a class="btn-primary" href="dashboard.html">Manage my listing</a>'
      + '<button type="button" class="btn-ghost" data-del-listing="' + esc(l.id) + '">'
      + shghIcon("trash", 15) + " Delete this listing</button>";
  }
  if (!mine) {
    h += '<div id="messageWrap"><button type="button" class="btn-ghost" id="messageOpen" style="width:100%">'
      + shghIcon("mail", 17) + " Message the lister</button></div>";
  }
  h += "</div>"
    + '<p class="ref-line">Ref: ' + esc(l.id)
    + ". Go and see it first, and check the papers, before any money changes hands.</p>"
    + "</div></div></div>";

  var similar = shghVisibleListings().filter(function (x) {
    return x.id !== l.id && (x.type === l.type || x.city === l.city);
  }).slice(0, 3);
  if (similar.length) {
    h += sectionHead("More like this")
      + '<div class="card-grid">' + similar.map(function (x) { return listingCard(x); }).join("") + "</div>";
  }
  root.innerHTML = h;

  var galleryI = 0;
  var showPhoto = function (i) {
    if (!images.length) return;
    galleryI = (i + images.length) % images.length;
    var img = document.getElementById("detailPhoto");
    if (img) img.src = images[galleryI];
    var count = document.getElementById("galleryCount");
    if (count) count.textContent = (galleryI + 1) + " of " + images.length;
    root.querySelectorAll("[data-photo]").forEach(function (x) {
      x.setAttribute("aria-pressed",
        Number(x.getAttribute("data-photo-i")) === galleryI ? "true" : "false");
    });
  };
  root.querySelectorAll("[data-photo]").forEach(function (b) {
    b.addEventListener("click", function () {
      showPhoto(Number(b.getAttribute("data-photo-i")) || 0);
    });
  });
  var gPrev = document.getElementById("galleryPrev");
  var gNext = document.getElementById("galleryNext");
  if (gPrev) gPrev.addEventListener("click", function () { showPhoto(galleryI - 1); });
  if (gNext) gNext.addEventListener("click", function () { showPhoto(galleryI + 1); });
  var galleryEl = root.querySelector(".gallery");
  if (galleryEl && images.length > 1) {
    var touchX = null;
    galleryEl.addEventListener("touchstart", function (e) {
      touchX = e.changedTouches[0].clientX;
    }, { passive: true });
    galleryEl.addEventListener("touchend", function (e) {
      if (touchX == null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      touchX = null;
      if (Math.abs(dx) > 40) showPhoto(galleryI + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }
  if (l.videoKey) {
    shghVideoGet(l.videoKey).then(function (blob) {
      var v = document.getElementById("tourVideo");
      var note = document.getElementById("tourVideoNote");
      if (blob && v) {
        v.src = URL.createObjectURL(blob);
        if (note) note.hidden = true;
      } else if (note) {
        note.textContent = "The video tour file is saved in the lister's browser in this test version, so it cannot play here.";
      }
    });
  }

  var viewingOpen = document.getElementById("viewingOpen");
  if (viewingOpen) viewingOpen.addEventListener("click", function () {
    var wrap = document.getElementById("viewingWrap");
    wrap.innerHTML = '<form class="viewing-form" id="vForm"><h3>Request a viewing</h3>'
      + '<div class="field"><label for="v-name">Your name</label>'
      + '<input id="v-name" value="' + esc(acc ? acc.name : "") + '"></div>'
      + '<div class="field"><label for="v-phone">Phone / WhatsApp</label>'
      + '<input id="v-phone" type="tel" placeholder="e.g. 024 000 0000"></div>'
      + '<div class="two"><div class="field"><label for="v-date">Preferred date</label>'
      + '<input id="v-date" type="date"></div>'
      + '<div class="field"><label for="v-time">Preferred time</label>'
      + '<input id="v-time" type="time"></div></div>'
      + '<div class="field"><label for="v-message">Message (optional)</label>'
      + '<textarea id="v-message" rows="2" placeholder="Anything the lister should know?"></textarea></div>'
      + '<p class="form-error" id="vError" role="alert" hidden></p>'
      + '<div class="row-actions"><button type="submit" class="btn-primary btn-sm">Send request</button>'
      + '<button type="button" class="btn-ghost btn-sm" id="vCancel">Cancel</button></div></form>';
    document.getElementById("vCancel").addEventListener("click", function () { renderDetail(); });
    document.getElementById("vForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("v-name").value.trim();
      var phone = document.getElementById("v-phone").value.trim();
      var err = document.getElementById("vError");
      if (name.length < 2) { err.textContent = "Enter your name."; err.hidden = false; return; }
      if (phone.length < 7) {
        err.textContent = "Enter a phone number the lister can reach."; err.hidden = false; return;
      }
      shghAddViewing({
        id: shghUid("vw"), listingId: l.id, listingTitle: l.title, listingType: l.type,
        area: l.area + ", " + l.city,
        ownerEmail: l.ownerEmail || "", ownerName: lister.name,
        requesterEmail: acc ? acc.email : "", requesterName: name, phone: phone,
        date: document.getElementById("v-date").value,
        time: document.getElementById("v-time").value,
        message: document.getElementById("v-message").value.trim(),
        status: "pending", createdAt: Date.now()
      });
      shghAddNotif("Viewing requested", "You asked to view " + l.title + ".", "dashboard.html");
      if (l.ownerEmail) {
        shghAddNotif("New viewing request", name + " wants to view " + l.title + ".", "dashboard.html");
      }
      wrap.innerHTML = '<p class="success-line" role="status">' + shghIcon("check", 16)
        + " Viewing requested — track it in your dashboard.</p>";
      shghToast("Viewing request saved — see it in your dashboard.");
    });
  });

  var messageOpen = document.getElementById("messageOpen");
  if (messageOpen) messageOpen.addEventListener("click", function () {
    var wrap = document.getElementById("messageWrap");
    wrap.innerHTML = '<form class="viewing-form" id="cForm"><h3>Message the lister</h3>'
      + '<div class="field"><label for="c-name">Your name</label>'
      + '<input id="c-name" required value="' + esc(acc ? acc.name : "") + '"></div>'
      + '<div class="field"><label for="c-phone">Phone or WhatsApp</label><input id="c-phone" required></div>'
      + '<div class="field"><label for="c-msg">Message</label>'
      + '<textarea id="c-msg" rows="2" placeholder="Hi, I would like to view this place."></textarea></div>'
      + '<div class="row-actions"><button type="submit" class="btn-primary btn-sm">Send message</button>'
      + '<button type="button" class="btn-ghost btn-sm" id="cCancel">Cancel</button></div></form>';
    document.getElementById("cCancel").addEventListener("click", function () { renderDetail(); });
    document.getElementById("cForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var msgs = shghLoad(SHGH_MESSAGES_KEY, []);
      msgs.unshift({
        id: shghUid("m"), listingId: l.id, listingTitle: l.title,
        ownerEmail: l.ownerEmail || "", ownerName: lister.name,
        name: document.getElementById("c-name").value.trim(),
        phone: document.getElementById("c-phone").value.trim(),
        message: document.getElementById("c-msg").value.trim(),
        createdAt: Date.now()
      });
      shghSave(SHGH_MESSAGES_KEY, msgs);
      shghAddNotif("Message sent", "Your message about " + l.title + " is saved in this browser.", "dashboard.html");
      wrap.innerHTML = '<p class="success-line" role="status">' + shghIcon("check", 16)
        + " Message saved in this browser. The lister will see it in their dashboard here.</p>";
    });
  });

  var reportOpen = document.getElementById("reportOpen");
  if (reportOpen) reportOpen.addEventListener("click", function () {
    var backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="report-title">'
      + '<h2 id="report-title">Report this listing</h2>'
      + '<p class="sub">Tell our team what looks off. A person reads every report.</p>'
      + '<div class="field"><label for="report-reason">Reason</label><select id="report-reason">'
      + "<option>Misleading photos or details</option><option>Property does not exist</option>"
      + "<option>Wrong price</option><option>Already rented or sold</option>"
      + "<option>Scam or fraud</option><option>Other</option></select></div>"
      + '<div class="field"><label for="report-details">Details (optional)</label>'
      + '<textarea id="report-details" rows="3" placeholder="What happened?"></textarea></div>'
      + '<div class="modal-actions"><button type="button" class="btn-primary" id="reportSend">Send report</button>'
      + '<button type="button" class="btn-ghost" id="reportCancel">Cancel</button></div></div>';
    document.body.appendChild(backdrop);
    var close = function () { backdrop.remove(); };
    backdrop.addEventListener("click", function (e) { if (e.target === backdrop) close(); });
    document.getElementById("reportCancel").addEventListener("click", close);
    document.getElementById("reportSend").addEventListener("click", function () {
      shghAddReport({
        id: shghUid("rp"), listingId: l.id, listingTitle: l.title,
        reporterEmail: acc ? acc.email : "", reporterName: acc ? acc.name : "A visitor",
        reason: document.getElementById("report-reason").value,
        details: document.getElementById("report-details").value.trim(),
        status: "open", createdAt: Date.now()
      });
      shghAddNotif("Report sent", "Your report about " + l.title + " is saved for review.", "admin.html");
      close();
      shghToast("Thanks — our team will review this listing.");
    });
  });
}

/* ---------------- agents ---------------- */
function agentItems() {
  var items = [];
  shghAllUserProfiles().forEach(function (pr) {
    if (pr.role !== "agent" && pr.role !== "landlord") return;
    var d = shghGetDiaspora(pr.email) || {};
    items.push({
      id: "", email: pr.email, name: pr.name, agency: pr.agency || "", role: pr.role,
      area: pr.area || [pr.city, pr.region].filter(Boolean).join(", "),
      areas: pr.areas || "", bio: pr.bio || "", phone: pr.phone || "",
      whatsapp: pr.whatsapp || pr.phone || "", photo: pr.photo || "",
      colour: pr.colour || "", verified: !!pr.verified,
      isDiaspora: !!(pr.isDiaspora || d.country),
      basedIn: pr.basedIn || d.country || "",
      representative: pr.representative || d.contact || "",
      listingCount: shghVisibleListings().filter(function (l) { return l.ownerEmail === pr.email; }).length
    });
  });
  return items;
}
function avatarHtml(p, lg) {
  if (p.photo) {
    return '<span class="avatar' + (lg ? " lg" : "") + '"><img src="' + esc(p.photo) + '" alt=""></span>';
  }
  return '<span class="avatar' + (lg ? " lg" : "") + '" aria-hidden="true">'
    + esc(String(p.agency || p.name || "?").trim().charAt(0).toUpperCase())
    + "</span>";
}
function agentCardHtml(p) {
  var href = p.email ? "agent.html?u=" + encodeURIComponent(p.email) : "agent.html?id=" + p.id;
  var wa = shghWhatsappLink(p.whatsapp,
    "Hello " + p.name + ", I found you on StayHome GH. I am looking for a property — can you help?");
  var areas = String(p.areas || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
  return '<article class="panel"><div class="agent-card-head">' + avatarHtml(p)
    + '<div style="min-width:0"><h2>' + esc(p.agency || p.name)
    + (p.verified ? " " + verifiedTag() : "") + "</h2>"
    + '<p class="agent-sub">' + esc(p.role) + (p.agency ? " · " + esc(p.name) : "")
    + " · " + p.listingCount + " live " + (p.listingCount === 1 ? "listing" : "listings") + "</p>"
    + (p.area ? '<p class="agent-area">' + shghIcon("pin", 13) + " " + esc(p.area) + "</p>" : "")
    + "</div></div>"
    + (p.bio ? '<p class="agent-bio">' + esc(p.bio) + "</p>" : "")
    + (areas.length ? '<p class="area-tags">' + areas.map(function (a) {
      return '<span class="tag">' + esc(a) + "</span>";
    }).join("") + "</p>" : "")
    + '<div class="agent-actions"><a class="btn-primary btn-sm" href="' + href + '">View profile</a>'
    + (wa ? '<a class="btn-wa btn-sm" href="' + esc(wa) + '" target="_blank" rel="noreferrer">'
        + shghIcon("message", 16) + " WhatsApp</a>" : "")
    + (p.phone ? '<a class="btn-ghost btn-sm" href="tel:' + esc(String(p.phone).replace(/\s/g, "")) + '">'
        + shghIcon("phone", 15) + " " + esc(p.phone) + "</a>" : "")
    + "</div></article>";
}
var agentsState = { q: "", role: "all", verifiedOnly: false };
function renderAgents() {
  var root = document.getElementById("agentsRoot");
  if (!root) return;
  var all = agentItems();
  var s = agentsState;
  var filtered = all.filter(function (a) {
    if (s.role !== "all" && a.role !== s.role) return false;
    if (s.verifiedOnly && !a.verified) return false;
    var hay = (a.name + " " + a.agency + " " + a.bio + " " + a.area + " " + a.areas).toLowerCase();
    return s.q.trim().toLowerCase().split(/\s+/).filter(Boolean)
      .every(function (w) { return hay.indexOf(w) !== -1; });
  });
  var h = '<h1 class="page-h1">Agents &amp; landlords</h1>'
    + '<p class="page-intro">The people putting places up on StayHome GH. One badge, one meaning: '
    + "&ldquo;Verified&rdquo; means our admin team checked them — nobody can give it to themselves.</p>"
    + '<div class="agent-tools">'
    + '<label class="sr-only" for="agent-search">Search agents by name or area</label>'
    + '<div class="agent-search">' + shghIcon("search", 17)
    + '<input id="agent-search" value="' + esc(s.q) + '" placeholder="Name, agency or area…"></div>'
    + [["all", "Everyone"], ["agent", "Agents"], ["landlord", "Landlords"]].map(function (t) {
      return '<button type="button" class="chip" data-agent-role="' + t[0] + '" aria-pressed="'
        + (s.role === t[0]) + '">' + t[1] + "</button>";
    }).join("")
    + '<button type="button" class="chip" id="agentVerified" aria-pressed="' + s.verifiedOnly + '">Verified only</button>'
    + "</div>";
  if (!all.length) {
    h += '<div style="margin-top:24px">' + emptyState("No agents yet",
      "Landlords and agents will show up here once they join and put a place up.",
      "Add your place", "list-property.html") + "</div>";
  } else if (!filtered.length) {
    h += '<div style="margin-top:24px">' + emptyState("Nobody matches that",
      "Try another name or area, or clear the filters.") + "</div>";
  } else {
    h += '<div class="agent-grid">' + filtered.map(agentCardHtml).join("") + "</div>";
  }
  var acc = shghCurrentAccount();
  h += '<p class="note-line" style="margin-top:24px">'
    + (acc
      ? (shghGetProfile(acc.email)
        ? 'Your profile is live in this browser. <a href="profile.html">Edit your profile</a> · <a href="dashboard.html">Go to your dashboard</a>'
        : "You are signed in as " + esc(acc.name) + '. <a href="profile.html">Create your agent profile</a> — it will show here in this browser.')
      : 'Are you an agent or landlord? <a href="signup.html?role=agent">Create an account</a>, then create your profile — it shows here in this browser.')
    + "</p>";
  root.innerHTML = h;
  var input = document.getElementById("agent-search");
  input.addEventListener("input", function () {
    s.q = input.value;
    var pos = input.selectionStart;
    renderAgents();
    var el = document.getElementById("agent-search");
    el.focus();
    try { el.setSelectionRange(pos, pos); } catch (e) {}
  });
  root.querySelectorAll("[data-agent-role]").forEach(function (b) {
    b.addEventListener("click", function () { s.role = b.getAttribute("data-agent-role"); renderAgents(); });
  });
  document.getElementById("agentVerified").addEventListener("click", function () {
    s.verifiedOnly = !s.verifiedOnly; renderAgents();
  });
}

/* ---------------- agent profile ---------------- */
function renderAgentPage() {
  var root = document.getElementById("agentRoot");
  if (!root) return;
  var p = params();
  var person = agentItems().filter(function (a) {
    return p.u ? a.email === p.u : a.id === p.id;
  })[0];
  var h = '<a class="btn-ghost back-btn" href="agents.html">' + shghIcon("arrowLeft", 16)
    + " All agents &amp; landlords</a>";
  if (!person) {
    h += '<div style="margin-top:24px">' + emptyState("That profile is gone",
      "This agent or landlord is no longer listed here.", "See all agents", "agents.html") + "</div>";
    root.innerHTML = h;
    return;
  }
  var listings = shghVisibleListings().filter(function (l) {
    return person.email ? l.ownerEmail === person.email : l.agentId === person.id;
  });
  var wa = shghWhatsappLink(person.whatsapp,
    "Hello " + person.name + ", I found your profile on StayHome GH. I am looking for a property — can you help?");
  var areas = String(person.areas || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
  h += '<section class="panel profile-panel"><div class="profile-head">' + avatarHtml(person, true)
    + '<div style="min-width:220px;flex:1"><h1>' + esc(person.agency || person.name)
    + (person.verified ? " " + verifiedTag() : "") + "</h1>"
    + '<p class="agent-sub" style="font-size:16px">' + esc(person.role)
    + (person.agency ? " · " + esc(person.name) : "")
    + (person.area ? " · " + esc(person.area) : "") + "</p>"
    + (person.isDiaspora
      ? '<p class="diaspora-line">' + shghIcon("globe", 15) + " Based in " + esc(person.basedIn || "abroad")
        + (person.representative ? " · On the ground: " + esc(person.representative) : "") + "</p>" : "")
    + (person.bio ? '<p class="agent-bio" style="font-size:16px;max-width:64ch">' + esc(person.bio) + "</p>" : "")
    + (areas.length ? '<p class="area-tags">' + areas.map(function (a) {
      return '<span class="tag">' + esc(a) + "</span>";
    }).join("") + "</p>" : "")
    + "</div>"
    + '<div class="agent-actions" style="margin-top:0">'
    + (wa ? '<a class="btn-wa" href="' + esc(wa) + '" target="_blank" rel="noreferrer">'
        + shghIcon("message", 17) + " WhatsApp</a>" : "")
    + (person.phone ? '<a class="btn-ghost" href="tel:' + esc(String(person.phone).replace(/\s/g, "")) + '">'
        + shghIcon("phone", 16) + " " + esc(person.phone) + "</a>" : "")
    + "</div></div>"
    + '<p class="profile-banner">' + esc(SHGH_BANNER) + "</p></section>";
  h += sectionHead("Places from this lister");
  h += listings.length
    ? '<div class="card-grid">' + listings.map(function (l) { return listingCard(l); }).join("") + "</div>"
    : emptyState("Nothing live right now",
      "This lister has no approved places on offer at the moment. Message them on WhatsApp — they may know of something coming.");
  root.innerHTML = h;
}

/* ---------------- saved + alerts ---------------- */
function alertsSectionHtml() {
  var acc = shghCurrentAccount();
  var alerts = acc ? shghAlerts() : [];
  var h = '<section aria-label="Search alerts">'
    + '<div class="section-head"><h2 style="display:flex;align-items:center;gap:8px">'
    + '<span style="color:var(--accent);display:flex">' + shghIcon("bell", 22) + "</span> Search alerts</h2></div>";
  if (!acc) {
    h += emptyState("Sign in to save searches",
      "Search alerts live with your account in this browser. Log in, tap Alert me on a search, and we will flag matches here.",
      "Log in", "login.html");
    return h + "</section>";
  }
  if (!alerts.length) {
    h += emptyState("No saved searches yet",
      "Search for what you want, tap Alert me, and we will flag it here when a matching place goes live.",
      "Start a search", "browse.html");
    return h + "</section>";
  }
  h += '<div class="list-stack">' + alerts.map(function (a) {
    var count = shghCountForAlert(a);
    var typeText = !a.type || a.type === "all" ? "Everything"
      : a.type === "land" ? "Plots & land" : a.type === "rent" ? "To rent" : "To buy";
    var sub = typeText
      + (a.area ? " · " + esc(a.area) : "")
      + (a.landUse ? " · " + esc(a.landUse) : "")
      + (a.titleStatus ? " · " + esc(a.titleStatus) : "")
      + (a.minBeds ? " · " + a.minBeds + "+ bed" : "")
      + ((a.amenities || []).length ? " · " + esc(a.amenities.join(", ")) : "")
      + (a.hasVideo ? " · video tour" : "")
      + (a.max ? " · up to " + shghFormatPrice(a.max) : "")
      + " · " + count + " matching " + (count === 1 ? "place" : "places") + " right now";
    var runHref = "browse.html?q=" + encodeURIComponent(a.q || a.area || "")
      + "&type=" + (a.type || "all")
      + (a.area ? "&area=" + encodeURIComponent(a.area) : "")
      + (a.min ? "&min=" + a.min : "") + (a.max ? "&max=" + a.max : "")
      + (a.minBeds ? "&beds=" + a.minBeds : "")
      + ((a.amenities || []).length ? "&amenities=" + encodeURIComponent(a.amenities.join(",")) : "")
      + (a.hasVideo ? "&video=1" : "")
      + (a.verifiedOnly ? "&verified=1" : "") + (a.verifiedListerOnly ? "&vlister=1" : "")
      + (a.landUse ? "&landUse=" + encodeURIComponent(a.landUse) : "")
      + (a.titleStatus ? "&titleStatus=" + encodeURIComponent(a.titleStatus) : "")
      + (a.minPlotSqm ? "&plot=" + a.minPlotSqm : "");
    return '<article class="panel alert-card"><div class="alert-main">'
      + '<p class="alert-title">' + esc(shghAlertLabel(a))
      + (a.active === false ? ' <span class="tag">Paused</span>' : "")
      + (count > 0 ? ' <span class="tag amber">' + count + " matching</span>" : "")
      + '</p><p class="alert-sub">' + sub + "</p></div>"
      + '<div class="row-actions"><a class="btn-ghost btn-sm" href="' + runHref + '">Run search</a>'
      + '<button type="button" class="btn-ghost btn-sm" data-alert-toggle="' + a.id + '" aria-pressed="'
      + (a.active !== false) + '">' + (a.active === false ? "Resume" : "Pause") + "</button>"
      + '<button type="button" class="btn-ghost btn-sm" data-del-alert="' + a.id
      + '" aria-label="Delete saved search ' + esc(shghAlertLabel(a)) + '">'
      + shghIcon("trash", 15) + " Delete</button></div></article>";
  }).join("") + "</div></section>";
  return h;
}
function renderSaved() {
  var root = document.getElementById("savedRoot");
  if (!root) return;
  var saved = allListings().filter(function (l) { return shghIsSaved(l.id); });
  var recent = shghRecentIds().map(function (id) { return shghFindListing(id); })
    .filter(function (l) { return l && shghListingStatus(l) === "approved"; });
  var h = '<h1 class="page-h1">Places you&rsquo;ve saved</h1>'
    + '<p class="page-intro">Everything you tapped the heart on, plus the places you opened lately.</p>'
    + '<div style="margin-top:24px">'
    + (saved.length
      ? '<div class="card-grid">' + saved.map(function (l) { return listingCard(l); }).join("") + "</div>"
      : emptyState("Nothing saved yet",
        "Tap the heart on any place and it will wait for you here while you compare.",
        "See what’s on offer", "browse.html"))
    + "</div>";
  if (recent.length) {
    h += sectionHead("You looked at these")
      + '<div class="card-grid">' + recent.map(function (l) { return listingCard(l); }).join("") + "</div>";
  }
  h += alertsSectionHtml();
  root.innerHTML = h;
}

/* ---------------- profile form (dashboard + profile page) ---------------- */
function profileFormHtml(acc, prof, opts) {
  opts = opts || {};
  prof = prof || {};
  var role = prof.role || acc.role || "renter";
  var d = shghGetDiaspora(acc.email) || {};
  var isDiaspora = !!(prof.isDiaspora || d.country);
  var regionOptions = '<option value="">Select your region</option>'
    + SHGH_SIGNUP_REGIONS.map(function (r) {
      return '<option value="' + r + '"' + ((prof.region || acc.region || "") === r ? " selected" : "") + ">" + r + "</option>";
    }).join("");
  var roleOptions = [["renter", "Renter — looking for a place"], ["landlord", "Landlord / owner"], ["agent", "Agent"]]
    .map(function (o) {
      return '<option value="' + o[0] + '"' + (role === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
    }).join("");
  return '<form class="panel" id="profileForm">'
    + '<h2 style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:18px;font-weight:900">Your profile'
    + (prof.verified ? " " + verifiedTag() : "") + "</h2>"
    + '<p class="sub" style="margin-top:6px;font-size:14px;line-height:1.65;color:var(--dim)">'
    + (role === "renter"
      ? "Your account details. Switch to landlord or agent here if you start listing places."
      : "This is what seekers see on your listings.")
    + " Saved in this browser only.</p>"
    + '<div class="form-grid two">'
    + '<div class="field"><label for="pfName">Name</label><input id="pfName" value="'
    + esc(prof.name || acc.name) + '"></div>'
    + '<div class="field"><label for="pfEmail">Email</label><input id="pfEmail" type="email" value="'
    + esc(acc.email) + '" readonly></div>'
    + '<div class="field"><label for="pfRole">I am a</label><select id="pfRole">' + roleOptions + "</select></div>"
    + '<div class="field"><label for="pfPhone">Phone</label><input id="pfPhone" type="tel" value="'
    + esc(prof.phone || "") + '" placeholder="e.g. 024 000 0000"></div>'
    + '<div class="field"><label for="pfWhatsapp">WhatsApp</label><input id="pfWhatsapp" type="tel" value="'
    + esc(prof.whatsapp || "") + '" placeholder="e.g. 024 000 0000"></div>'
    + '<div class="field"><label for="pfAgency">Agency / business name (optional)</label>'
    + '<input id="pfAgency" value="' + esc(prof.agency || "") + '"></div>'
    + '<div class="field span2"><label for="pfBio">About you (optional)</label>'
    + '<textarea id="pfBio" rows="3" placeholder="Areas you cover, years of experience…">'
    + esc(prof.bio || "") + "</textarea></div>"
    + '<div class="field"><label for="pfArea">Main area you cover (optional)</label>'
    + '<input id="pfArea" value="' + esc(prof.area || [prof.city, prof.region].filter(Boolean).join(", "))
    + '" placeholder="e.g. Osu, Accra"></div>'
    + '<div class="field"><label for="pfAreas">Areas you cover</label>'
    + '<input id="pfAreas" value="' + esc(prof.areas || "") + '" placeholder="e.g. Ahodwo, Asokwa, Nhyiaeso"></div>'
    + '<div class="field"><label for="pfRegion">Region</label><select id="pfRegion">' + regionOptions + "</select></div>"
    + '<div class="field"><label for="pfCity">City / town</label><input id="pfCity" value="'
    + esc(prof.city || acc.city || "") + '" placeholder="e.g. Tamale"></div>'
    + '<div class="field span2"><label for="pfPhoto">Photo — upload one, or leave it and we use your initial</label>'
    + '<input id="pfPhoto" type="file" accept="image/*">'
    + '<div id="pfPreview" style="margin-top:10px">'
    + (prof.photo ? '<img src="' + esc(prof.photo) + '" alt="Profile photo" style="width:64px;height:64px;border-radius:999px;object-fit:cover">'
      : '<span class="avatar lg">' + esc(String(prof.name || acc.name || "?").charAt(0).toUpperCase()) + "</span>")
    + "</div></div>"
    + '<div class="field span2"><label for="pfPassword">Change password (leave blank to keep yours)</label>'
    + '<input id="pfPassword" type="password" autocomplete="new-password" placeholder="8 or more characters"></div>'
    + '<label class="check-row span2" id="pfDiasporaRow"'
    + (role === "renter" ? ' hidden' : "") + '><input type="checkbox" id="pfDiaspora"'
    + (isDiaspora ? " checked" : "") + "> I live abroad and list from there (diaspora)</label>"
    + '<div class="field" id="pfBasedWrap"' + (isDiaspora && role !== "renter" ? "" : " hidden")
    + '><label for="pfBased">Based in</label><input id="pfBased" value="'
    + esc(prof.basedIn || d.country || "") + '" placeholder="e.g. London, United Kingdom"></div>'
    + '<div class="field" id="pfRepWrap"' + (isDiaspora && role !== "renter" ? "" : " hidden")
    + '><label for="pfRep">Person on the ground in Ghana</label><input id="pfRep" value="'
    + esc(prof.representative || d.contact || "")
    + '" placeholder="e.g. My sister in Accra opens the gate"></div>'
    + "</div>"
    + '<p class="form-error" id="pfError" role="alert" hidden style="margin-top:16px"></p>'
    + '<button type="submit" class="btn-primary" style="margin-top:20px">Save profile</button>'
    + "</form>";
}
function wireProfileForm(acc, onSaved) {
  var form = document.getElementById("profileForm");
  if (!form) return;
  var roleSel = document.getElementById("pfRole");
  var syncDiaspora = function () {
    var isLister = roleSel.value !== "renter";
    var checked = document.getElementById("pfDiaspora").checked;
    document.getElementById("pfDiasporaRow").hidden = !isLister;
    document.getElementById("pfBasedWrap").hidden = !(isLister && checked);
    document.getElementById("pfRepWrap").hidden = !(isLister && checked);
  };
  roleSel.addEventListener("change", syncDiaspora);
  document.getElementById("pfDiaspora").addEventListener("change", syncDiaspora);
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    var err = document.getElementById("pfError");
    var name = document.getElementById("pfName").value.trim();
    var password = document.getElementById("pfPassword").value;
    if (name.length < 2) { err.textContent = "Enter your name."; err.hidden = false; return; }
    if (password && password.length < 8) {
      err.textContent = "Choose a password of 8 or more characters."; err.hidden = false; return;
    }
    var pr = shghGetProfile(acc.email) || {};
    var file = document.getElementById("pfPhoto").files[0];
    var photo = pr.photo || "";
    if (file) { try { photo = await shghReadPhotoFile(file); } catch (e2) {} }
    var role = roleSel.value;
    var profile = {
      email: acc.email, name: name, role: role,
      phone: document.getElementById("pfPhone").value.trim(),
      whatsapp: document.getElementById("pfWhatsapp").value.trim(),
      agency: document.getElementById("pfAgency").value.trim(),
      bio: document.getElementById("pfBio").value.trim(),
      area: document.getElementById("pfArea").value.trim(),
      areas: document.getElementById("pfAreas").value.trim(),
      city: document.getElementById("pfCity").value.trim(),
      region: document.getElementById("pfRegion").value.trim(),
      photo: photo, colour: pr.colour || shghColourFor(acc.email),
      verified: !!pr.verified, verificationStatus: pr.verificationStatus || "none",
      isDiaspora: role !== "renter" && document.getElementById("pfDiaspora").checked,
      basedIn: document.getElementById("pfBased").value.trim(),
      representative: document.getElementById("pfRep").value.trim(),
      updatedAt: Date.now()
    };
    shghSaveProfile(acc.email, profile);
    /* keep account name/role (and password) in step */
    var accounts = shghLoadAccounts();
    if (accounts[acc.email]) {
      accounts[acc.email].name = name;
      accounts[acc.email].role = role;
      accounts[acc.email].region = profile.region;
      accounts[acc.email].city = profile.city;
      if (password && typeof shghHashPassword === "function") {
        accounts[acc.email].passHash = await shghHashPassword(password);
      }
      shghSave(SHGH_ACCOUNTS_KEY, accounts);
    }
    if (profile.isDiaspora) {
      var d = shghGetDiaspora(acc.email) || {};
      d.country = profile.basedIn; d.contact = profile.representative;
      d.email = acc.email; d.updatedAt = Date.now();
      shghSaveDiaspora(acc.email, d);
    }
    shghToast(password
      ? "Profile saved. Your password is set — log in with your email and this password."
      : "Profile saved.");
    if (onSaved) onSaved();
  });
}
function deleteAccountHtml() {
  return '<section class="panel danger-zone" aria-label="Delete account">'
    + "<h2>Delete account</h2>"
    + '<p class="sub">This removes your profile, your listings and their photos, your saved places '
    + "and your search alerts — for good. There is no undo. Type <strong>DELETE</strong> to confirm.</p>"
    + '<div class="danger-row"><div class="field"><label for="delInput">Type DELETE to confirm</label>'
    + '<input id="delInput" placeholder="DELETE" autocomplete="off"></div>'
    + '<button type="button" class="btn-ghost btn-danger-ghost" id="delBtn" disabled>Delete my account</button></div>'
    + '<p class="form-error" id="delError" role="alert" hidden style="margin-top:12px"></p></section>';
}
function wireDeleteAccount(acc) {
  var input = document.getElementById("delInput");
  var btn = document.getElementById("delBtn");
  if (!input || !btn) return;
  input.addEventListener("input", function () { btn.disabled = input.value !== "DELETE"; });
  btn.addEventListener("click", function () {
    if (input.value !== "DELETE") return;
    shghDeleteAccount(acc.email);
    try { sessionStorage.setItem("stayhome-gh-welcome", "Your account was deleted."); } catch (e) {}
    window.location.href = "index.html";
  });
}
function renderProfilePage() {
  var root = document.getElementById("profileRoot");
  if (!root) return;
  var acc = shghCurrentAccount();
  if (!acc) {
    root.innerHTML = '<h1 class="page-h1">Your profile</h1><div style="margin-top:24px">'
      + emptyState("Sign in first", "You need an account first — it takes a minute, in this browser.",
        "Sign up", "signup.html") + "</div>";
    return;
  }
  var prof = shghGetProfile(acc.email);
  root.innerHTML = '<h1 class="page-h1">Your profile</h1>'
    + '<p class="page-intro">Signed in as ' + esc(acc.name) + " (" + shghRoleLabel(acc.role) + ").</p>"
    + (params().setup
      ? '<p class="notice info" style="margin-top:16px">Finish your profile so renters and buyers can find you — it shows on the Agents page as soon as you save it.</p>' : "")
    + '<div style="margin-top:24px;display:grid;gap:24px">'
    + profileFormHtml(acc, prof) + deleteAccountHtml() + "</div>";
  wireProfileForm(acc, function () { renderProfilePage(); });
  wireDeleteAccount(acc);
}

/* ---------------- dashboard ---------------- */
function viewingTag(v) {
  var map = {
    pending: ["Waiting", "warn"], confirmed: ["Confirmed", "ok"],
    declined: ["Declined", "bad"], cancelled: ["Cancelled", ""]
  };
  var s = map[shghViewingStatus(v)] || map.pending;
  return '<span class="tag ' + s[1] + '">' + s[0] + "</span>";
}
function viewingRowsHtml(list, direction) {
  return '<div class="list-stack">' + list.map(function (v) {
    var st = shghViewingStatus(v);
    return '<article class="panel viewing-card"><p class="viewing-title">' + esc(v.listingTitle)
      + " " + viewingTag(v) + "</p>"
      + '<p class="viewing-sub">' + esc(v.area || "")
      + (v.date ? " · " + esc(v.date) : "") + (v.time ? " at " + esc(v.time) : "")
      + (direction === "incoming" ? " · " + esc(v.requesterName) + " · " + esc(v.phone || "") : "")
      + "</p>"
      + (v.message ? '<p class="viewing-msg">' + esc(v.message) + "</p>" : "")
      + '<div class="viewing-actions">'
      + '<a class="btn-ghost btn-sm" href="listing.html?id=' + encodeURIComponent(v.listingId) + '">View listing</a>'
      + (direction === "incoming" && st === "pending"
        ? '<button type="button" class="btn-primary btn-sm" data-viewing-status="confirmed" data-viewing-id="' + v.id + '">Confirm viewing</button>'
          + '<button type="button" class="btn-ghost btn-sm" data-viewing-status="declined" data-viewing-id="' + v.id + '">Decline</button>' : "")
      + (direction === "mine" && (st === "pending" || st === "confirmed")
        ? '<button type="button" class="btn-ghost btn-sm" data-viewing-status="cancelled" data-viewing-id="' + v.id + '">Cancel request</button>' : "")
      + "</div></article>";
  }).join("") + "</div>";
}
function viewingsSectionHtml(title, incoming, mine, emptyTitle, emptyBody) {
  var h = '<div class="section-head flush"><h2>' + esc(title) + "</h2></div>";
  if (!incoming.length && !mine.length) {
    return h + emptyState(emptyTitle, emptyBody, "See what's on offer", "browse.html");
  }
  if (incoming.length) {
    h += '<p style="margin-bottom:12px;font-weight:700;color:var(--dim)">People asking to see your places:</p>'
      + viewingRowsHtml(incoming, "incoming");
  }
  if (mine.length) {
    h += '<p style="margin:24px 0 12px;font-weight:700;color:var(--dim)">Viewings you&rsquo;ve asked for:</p>'
      + viewingRowsHtml(mine, "mine");
  }
  return h;
}
function verificationHtml(acc, prof) {
  var verif = shghGetVerification(acc.email);
  var submitted = verif && verif.status === "pending";
  var h = '<section class="panel" aria-label="Verification checklist">'
    + '<h2 style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:18px;font-weight:900">'
    + '<span style="color:var(--accent);display:flex">' + shghIcon("shield", 20) + "</span> Get Verified — the checklist"
    + (prof && prof.verified ? " " + verifiedTag() : "")
    + ((!prof || !prof.verified) && submitted ? ' <span class="tag warn">With our team</span>' : "")
    + "</h2>"
    + '<p style="margin-top:6px;max-width:68ch;font-size:14px;line-height:1.65;color:var(--dim)">'
    + "Five plain promises. Tick each one honestly and send it in — our admin team reviews it and "
    + "decides on the Verified badge. We never ask for a photo of your ID, here or anywhere else.</p>";
  if (prof && prof.verified) {
    h += '<p style="margin-top:12px;font-size:14px;color:var(--dim)">Your listings carry the Verified badge seekers look for.</p>';
  } else if (!prof) {
    h += '<p style="margin-top:12px;font-size:14px;color:var(--dim)">Create your profile first, then come back here.</p>'
      + '<p style="margin-top:12px"><a class="btn-primary" href="dashboard.html?section=profile">Create your profile</a></p>';
  } else {
    if (verif && verif.status === "rejected") {
      h += '<p class="notice warn" style="margin-top:12px">Your last verification was not approved. You can check the list and try again.</p>';
    }
    h += '<form id="verifForm"><div style="margin-top:12px">'
      + SHGH_VERIF_ITEMS.map(function (item, i) {
        return '<label class="check-row"><input type="checkbox" class="verif-item" value="' + i + '"> '
          + esc(item) + "</label>";
      }).join("") + "</div>"
      + '<p class="form-error" id="verifError" role="alert" hidden style="margin-top:12px"></p>'
      + '<div style="margin-top:16px;display:flex;flex-wrap:wrap;align-items:center;gap:12px">'
      + '<button type="submit" class="btn-primary">'
      + (submitted ? "Send checklist again" : "Send checklist for review") + "</button>"
      + (submitted && verif.submittedAt
        ? '<span style="font-size:14px;font-weight:700;color:var(--dim)">Sent '
          + new Date(verif.submittedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
          + "</span>" : "")
      + "</div></form>";
  }
  return h + "</section>";
}
function renderDashboard() {
  var root = document.getElementById("dashRoot");
  if (!root) return;
  var acc = shghCurrentAccount();
  var section = params().section || "overview";
  if (!acc) {
    var guestViewings = shghViewings().filter(function (v) { return !v.requesterEmail; });
    root.innerHTML = '<div class="dash-head"><h1 class="page-h1">Dashboard</h1>'
      + '<span class="spacer"><a class="btn-primary" href="list-property.html">'
      + shghIcon("plus", 17) + " Add a place</a></span></div>"
      + '<p class="dash-welcome">Log in, or create an account as a renter, landlord or agent — then this page is yours.</p>'
      + '<div class="admin-banner" style="margin-top:24px"><p>New here? Create your account</p>'
      + '<p class="sub">Choose renter, landlord or agent — it takes a minute.</p>'
      + '<a class="btn-ghost btn-sm" href="login.html">' + shghIcon("login", 16) + " Log in</a>"
      + '<a class="btn-primary btn-sm" href="signup.html">' + shghIcon("userPlus", 16) + " Sign up</a></div>"
      + viewingsSectionHtml("Viewing requests", [], guestViewings,
        "No viewing requests yet",
        "When you ask to see a place, it lands here so you can track whether the lister confirmed.");
    return;
  }
  var email = acc.email;
  var role = acc.role || "renter";
  var isRenter = role === "renter";
  var prof = shghGetProfile(email);
  var myListings = shghUserListings().filter(function (l) { return l.ownerEmail === email; });
  var live = myListings.filter(function (l) { return shghListingStatus(l) === "approved"; }).length;
  var pending = myListings.filter(function (l) { return shghListingStatus(l) === "pending"; }).length;
  var incoming = shghViewings().filter(function (v) { return v.ownerEmail === email; });
  var mine = shghViewings().filter(function (v) { return v.requesterEmail === email; });
  var typeOf = function (v) {
    var l = shghFindListing(v.listingId);
    return v.listingType || (l ? l.type : "");
  };
  var pendingRental = incoming.filter(function (v) {
    return shghViewingStatus(v) === "pending" && typeOf(v) === "rent";
  }).length;
  var pendingInquiries = incoming.filter(function (v) {
    return shghViewingStatus(v) === "pending" && typeOf(v) !== "rent";
  }).length;
  var pendingMine = mine.filter(function (v) { return shghViewingStatus(v) === "pending"; }).length;
  var alerts = shghAlerts();
  var unreadAlerts = alerts.filter(function (a) { return a.active !== false && shghCountForAlert(a) > 0; }).length;

  var valid = isRenter
    ? ["overview", "profile", "viewings"]
    : ["overview", "profile", "places", "bookings", "inquiries", "verified", "spotlight"];
  if (valid.indexOf(section) === -1) section = "overview";

  var navItems = isRenter ? [
    { key: "overview", label: "Overview", icon: "dashboard", section: "overview" },
    { key: "saved", label: "Saved & alerts", icon: "heart", badge: unreadAlerts, href: "saved.html" },
    { key: "viewings", label: "Viewing requests", icon: "calendar", badge: pendingMine, section: "viewings" },
    { key: "agents", label: "Agents & landlords", icon: "users", href: "agents.html" },
    { key: "profile", label: "Profile", icon: "user", section: "profile" },
    { key: "support", label: "Support", icon: "lifebuoy", href: "support.html" },
    { key: "logout", label: "Log out", icon: "logout", logout: true }
  ] : [
    { key: "overview", label: "Overview", icon: "dashboard", section: "overview" },
    { key: "profile", label: "Profile", icon: "user", section: "profile" },
    { key: "public", label: "Public profile", icon: "eye", href: "agent.html?u=" + encodeURIComponent(email) },
    { key: "places", label: "My places", icon: "building", badge: pending, section: "places" },
    { key: "add", label: "Add a place", icon: "plus", href: "list-property.html" },
    { key: "bookings", label: "Rental viewings", icon: "calendar", badge: pendingRental, section: "bookings" },
    { key: "inquiries", label: "Sale & land inquiries", icon: "inbox", badge: pendingInquiries, section: "inquiries" },
    { key: "verified", label: "Get verified", icon: "shield", section: "verified" },
    { key: "spotlight", label: "Spotlight", icon: "megaphone", section: "spotlight" },
    { key: "logout", label: "Log out", icon: "logout", logout: true }
  ];

  var adminBanner = '<div class="admin-banner"><p>Admin is open in this test version</p>'
    + '<p class="sub">Anyone signed in on this browser can open it — there is no separate admin password yet.</p>'
    + '<a class="btn-primary btn-sm" href="admin.html">Open admin</a></div>';

  var content = "";
  if (section === "overview") {
    content = adminBanner;
    if (isRenter) {
      content += '<div class="overview-cards">'
        + '<a class="panel link-panel overview-card" href="saved.html"><span class="icon-chip green">'
        + shghIcon("heart", 22) + '</span><span class="t">Saved places &amp; alerts</span>'
        + '<span class="b">Places you hearted, places you opened lately, and searches we watch for you.'
        + (unreadAlerts ? " " + unreadAlerts + " new " + (unreadAlerts === 1 ? "match" : "matches") + " waiting." : "")
        + "</span></a>"
        + '<a class="panel link-panel overview-card" href="agents.html"><span class="icon-chip green">'
        + shghIcon("users", 22) + '</span><span class="t">Agents &amp; landlords</span>'
        + '<span class="b">People listing places near you — message them straight on WhatsApp.</span></a>'
        + '<a class="panel link-panel overview-card" href="dashboard.html?section=viewings"><span class="icon-chip green">'
        + shghIcon("calendar", 22) + '</span><span class="t">Viewing requests</span>'
        + '<span class="b">' + (pendingMine
          ? pendingMine + " " + (pendingMine === 1 ? "request" : "requests") + " waiting for the lister to confirm."
          : "Places you have asked to see, and whether the lister confirmed.") + "</span></a>"
        + "</div>";
      if (myListings.length) {
        content += '<p class="notice info" style="margin-top:16px" role="status">You also have '
          + myListings.length + " " + (myListings.length === 1 ? "listing" : "listings")
          + " on StayHome GH. Switch your role to landlord or agent in your profile to manage "
          + (myListings.length === 1 ? "it" : "them") + ".</p>";
      }
    } else {
      content += '<div class="stat-grid">'
        + [["Your listings", myListings.length], ["Live now", live], ["Pending review", pending]]
          .map(function (s) {
            return '<div class="panel stat-panel"><p class="stat-value">' + s[1]
              + '</p><p class="stat-label">' + s[0] + "</p></div>";
          }).join("") + "</div>"
        + '<div class="overview-cards">'
        + '<a class="panel link-panel overview-card" href="dashboard.html?section=bookings"><span class="icon-chip green">'
        + shghIcon("calendar", 22) + '</span><span class="t">Rental viewings</span><span class="b">'
        + (pendingRental
          ? pendingRental + " " + (pendingRental === 1 ? "person is" : "people are") + " waiting for you to confirm a viewing."
          : "People asking to see your rentals will land here.") + "</span></a>"
        + '<a class="panel link-panel overview-card" href="dashboard.html?section=inquiries"><span class="icon-chip green">'
        + shghIcon("inbox", 22) + '</span><span class="t">Sale &amp; land inquiries</span><span class="b">'
        + (pendingInquiries
          ? pendingInquiries + " " + (pendingInquiries === 1 ? "inquiry" : "inquiries") + " on your homes or land waiting for an answer."
          : "Interest in your homes and plots for sale will land here.") + "</span></a>"
        + '<a class="panel link-panel overview-card" href="dashboard.html?section=verified"><span class="icon-chip green">'
        + shghIcon("shield", 22) + '</span><span class="t">Get verified '
        + (prof && prof.verified ? verifiedTag() : "") + '</span><span class="b">'
        + (prof && prof.verified
          ? "Your listings carry the Verified badge seekers look for."
          : "Five plain promises, reviewed by our team, for the Verified badge.") + "</span></a>"
        + '<a class="panel link-panel overview-card" href="dashboard.html?section=spotlight"><span class="icon-chip green">'
        + shghIcon("megaphone", 22) + '</span><span class="t">Spotlight</span>'
        + '<span class="b">How a place earns a hand-picked spot on the homepage.</span></a>'
        + "</div>";
    }
    var mySupport = shghLoad(SHGH_SUPPORT_KEY, []).filter(function (m) {
      return (m.email || "").toLowerCase() === email.toLowerCase();
    });
    if (mySupport.length) {
      content += sectionHead("Your support messages")
        + '<div class="list-stack">' + mySupport.map(function (m) {
          return '<article class="panel viewing-card"><p class="viewing-title">' + esc(m.topic || "Support message")
            + ' <span class="tag ' + (m.status === "reviewed" || (m.replies || []).length ? "ok" : "warn") + '">'
            + (m.status === "reviewed" || (m.replies || []).length ? "answered" : "open") + "</span></p>"
            + '<p class="viewing-sub">' + shghTimeAgo(m.createdAt) + "</p>"
            + '<p class="viewing-msg">' + esc(m.message) + "</p>"
            + ((m.replies || []).map(function (rp) {
              return '<p class="ticket-reply"><strong>Our reply:</strong> ' + esc(rp.text) + "</p>";
            }).join(""))
            + "</article>";
        }).join("") + "</div>";
    }
  } else if (section === "places") {
    content = '<div class="section-head flush"><h2>Places you&rsquo;ve put up</h2></div>';
    if (!myListings.length) {
      content += emptyState("You haven’t put anything up yet",
        "Add a room or house to rent, a home to buy, or a plot of land. It goes live once our team has looked it over.",
        "Add your first place", "list-property.html");
    } else {
      content += '<div class="list-stack">' + myListings.map(function (l) {
        var st = shghListingStatus(l);
        return '<article class="my-place">'
          + (l.img ? '<img src="' + esc(l.img) + '" alt="" loading="lazy" decoding="async">'
            : '<span class="my-place-ph">' + shghIcon(l.type === "land" ? "land" : "building", 26) + "</span>")
          + '<div class="my-place-main"><p class="my-place-title">' + esc(l.title) + " " + statusTag(l)
          + (shghListingVerified(l) ? " " + verifiedTag() : "")
          + (l.featured ? ' <span class="tag amber">' + shghIcon("star", 12) + " Spotlight</span>" : "")
          + '</p><p class="my-place-sub">' + esc(priceOf(l)) + " · " + esc(l.area) + ", " + esc(l.city)
          + " · " + shghListingViews(l.id) + " views</p></div>"
          + '<div class="row-actions">'
          + '<a class="btn-ghost btn-sm" href="listing.html?id=' + encodeURIComponent(l.id) + '">'
          + shghIcon("eye", 15) + " View</a>"
          + '<a class="btn-ghost btn-sm" href="list-property.html?edit=' + encodeURIComponent(l.id) + '">'
          + shghIcon("pencil", 15) + " Edit</a>"
          + (st === "approved"
            ? '<button type="button" class="btn-ghost btn-sm" data-place-status="paused" data-place-id="' + l.id + '">'
              + shghIcon("pause", 15) + " Pause</button>" : "")
          + (st === "paused" || st === "rejected"
            ? '<button type="button" class="btn-ghost btn-sm" data-place-status="pending" data-place-id="' + l.id + '">'
              + shghIcon("play", 15) + " Resubmit</button>" : "")
          + (st !== "sold"
            ? '<button type="button" class="btn-ghost btn-sm" data-place-status="sold" data-place-id="' + l.id + '">Mark sold / rented</button>' : "")
          + '<span data-delete-wrap="' + l.id + '"><button type="button" class="btn-ghost btn-sm" data-place-delete="'
          + l.id + '" aria-label="Delete ' + esc(l.title) + '">' + shghIcon("trash", 15) + " Delete</button></span>"
          + "</div></article>";
      }).join("") + "</div>";
    }
  } else if (section === "bookings") {
    content = viewingsSectionHtml("Rental viewings",
      incoming.filter(function (v) { return typeOf(v) === "rent"; }),
      mine.filter(function (v) { return typeOf(v) === "rent"; }),
      "No rental viewings yet",
      "When someone asks through the site to see one of your rentals, it lands here for you to confirm or decline. Chats that start on WhatsApp stay in WhatsApp.");
  } else if (section === "inquiries") {
    content = viewingsSectionHtml("Sale & land inquiries",
      incoming.filter(function (v) { return typeOf(v) !== "rent"; }),
      mine.filter(function (v) { return typeOf(v) !== "rent"; }),
      "No sale or land inquiries yet",
      "When a buyer asks through the site to see one of your homes or plots for sale, it lands here. Chats that start on WhatsApp stay in WhatsApp.");
  } else if (section === "viewings") {
    content = viewingsSectionHtml("Viewing requests", incoming, mine,
      "No viewing requests yet",
      "When you ask to see a place, it lands here so you can track whether the lister confirmed.");
  } else if (section === "verified") {
    content = verificationHtml(acc, prof);
  } else if (section === "spotlight") {
    var featuredMine = myListings.filter(function (l) { return l.featured; });
    content = '<section class="panel" aria-label="Spotlight and advertising">'
      + '<h2 style="display:flex;align-items:center;gap:8px;font-size:18px;font-weight:900">'
      + '<span style="color:var(--accent);display:flex">' + shghIcon("megaphone", 20)
      + "</span> Spotlight &amp; advertising</h2>"
      + '<p style="margin-top:6px;font-size:14px;line-height:1.65;color:var(--dim)">'
      + "A few places earn a hand-picked spot in &ldquo;In the spotlight&rdquo; on the homepage, chosen by our team. "
      + "There are no paid ads to buy here right now, and no payment is ever taken on StayHome GH — "
      + "if that changes, it will be announced plainly on this page.</p>"
      + (featuredMine.length
        ? '<div class="spotlight-list"><p style="font-weight:700;color:var(--dim)">Your places in the spotlight:</p>'
          + featuredMine.map(function (l) {
            return '<div class="spotlight-row"><span class="tag amber">' + shghIcon("star", 12)
              + ' Spotlight</span><span class="grow">' + esc(l.title) + "</span>"
              + '<a class="btn-ghost btn-sm" href="listing.html?id=' + encodeURIComponent(l.id) + '">View listing</a></div>';
          }).join("") + "</div>"
        : '<p style="margin-top:16px;font-size:14px;line-height:1.65;color:var(--dim)">'
          + "None of your places is in the spotlight yet. Clear photos of the actual place, an honest price, "
          + "and a WhatsApp number that reaches you are what our team looks for — the same promises as the Verified checklist.</p>")
      + '<div style="margin-top:20px;display:flex;flex-wrap:wrap;gap:10px">'
      + '<a class="btn-ghost" href="support.html">Ask our team about the spotlight</a>'
      + '<a class="btn-ghost" href="dashboard.html?section=places">Review my places</a></div></section>';
  } else if (section === "profile") {
    content = "";
    if (!isRenter) {
      content += '<div class="admin-banner"><p class="sub" style="color:var(--accent);font-weight:700">'
        + "Seekers see a public page with your name, areas and listings.</p>"
        + '<a class="btn-ghost btn-sm" href="agent.html?u=' + encodeURIComponent(email)
        + '">See my public profile</a></div>';
    }
    content += '<div style="display:grid;gap:24px">' + profileFormHtml(acc, prof)
      + deleteAccountHtml() + "</div>";
  }

  root.innerHTML = '<div class="dash-head"><h1 class="page-h1">' + shghRoleLabel(role) + " dashboard</h1>"
    + '<span class="spacer">' + (isRenter
      ? '<a class="btn-primary" href="browse.html">' + shghIcon("search", 17) + " Find a place</a>"
      : '<a class="btn-primary" href="list-property.html">' + shghIcon("plus", 17) + " Add a place</a>")
    + "</span></div>"
    + '<p class="dash-welcome">Welcome, ' + esc(acc.name) + ". "
    + (isRenter
      ? "Your saved places, alerts and viewing requests live here."
      : "Your listings, viewing requests and profile live here.")
    + "</p>"
    + '<div class="dash-layout"><aside class="panel dash-side" aria-label="' + shghRoleLabel(role) + ' dashboard menu">'
    + '<div class="dash-side-head"><p class="dash-side-role">' + shghRoleLabel(role) + "</p>"
    + '<p class="dash-side-name">' + esc(acc.name)
    + (prof && prof.verified ? " " + verifiedTag() : "")
    + (prof && prof.isDiaspora ? ' <span class="tag">Diaspora</span>' : "")
    + "</p></div>"
    + '<nav class="dash-nav" aria-label="Dashboard sections">'
    + navItems.map(function (item) {
      var current = item.section && item.section === section;
      var inner = shghIcon(item.icon, 18) + "<span>" + item.label + "</span>"
        + (item.badge ? '<span class="badge-count" aria-label="' + item.badge + ' waiting">'
          + item.badge + "</span>" : "");
      if (item.logout) {
        return '<button type="button" class="dash-nav-item" id="dashLogout">' + inner + "</button>";
      }
      var href = item.section
        ? "dashboard.html" + (item.section === "overview" ? "" : "?section=" + item.section)
        : item.href;
      return '<a class="dash-nav-item' + (current ? " active" : "") + '" href="' + href + '"'
        + (current ? ' aria-current="page"' : "") + ">" + inner + "</a>";
    }).join("") + "</nav></aside>"
    + '<div style="min-width:0">' + content + "</div></div>";

  var logout = document.getElementById("dashLogout");
  if (logout) logout.addEventListener("click", function () {
    try {
      localStorage.removeItem(SHGH_SESSION_KEY);
      sessionStorage.setItem("stayhome-gh-welcome", "You are logged out. See you soon.");
    } catch (e) {}
    window.location.href = "index.html";
  });
  root.querySelectorAll("[data-viewing-status]").forEach(function (b) {
    b.addEventListener("click", function () {
      var status = b.getAttribute("data-viewing-status");
      shghUpdateViewing(b.getAttribute("data-viewing-id"), { status: status });
      shghToast(status === "confirmed" ? "Viewing confirmed."
        : status === "declined" ? "Viewing declined." : "Viewing request cancelled.");
      renderDashboard();
    });
  });
  root.querySelectorAll("[data-place-status]").forEach(function (b) {
    b.addEventListener("click", function () {
      var status = b.getAttribute("data-place-status");
      shghUpdateUserListing(b.getAttribute("data-place-id"), { status: status });
      shghToast(status === "pending" ? "Sent back for review."
        : status === "paused" ? "Listing paused." : "Marked as sold / rented.");
      renderDashboard();
    });
  });
  root.querySelectorAll("[data-place-delete]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-place-delete");
      var wrap = root.querySelector('[data-delete-wrap="' + id + '"]');
      wrap.innerHTML = '<button type="button" class="btn-primary btn-sm" data-place-delete-confirm="' + id
        + '">Confirm delete</button> <button type="button" class="btn-ghost btn-sm" data-place-delete-keep="1">Keep</button>';
      wrap.querySelector("[data-place-delete-confirm]").addEventListener("click", function () {
        shghDeleteUserListing(id);
        shghToast("Listing deleted.");
        renderDashboard();
      });
      wrap.querySelector("[data-place-delete-keep]").addEventListener("click", renderDashboard);
    });
  });
  var vf = document.getElementById("verifForm");
  if (vf) vf.addEventListener("submit", function (e) {
    e.preventDefault();
    var checked = vf.querySelectorAll(".verif-item:checked").length;
    var err = document.getElementById("verifError");
    if (checked < SHGH_VERIF_ITEMS.length) {
      err.textContent = "Tick every item before sending the checklist.";
      err.hidden = false;
      return;
    }
    shghSaveVerification(email, {
      email: email, name: acc.name, items: SHGH_VERIF_ITEMS.slice(),
      status: "pending", submittedAt: Date.now()
    });
    var pr2 = shghGetProfile(email) || { email: email, name: acc.name, role: role };
    pr2.verificationStatus = "pending";
    shghSaveProfile(email, pr2);
    shghAddNotif("Verification sent", "Your checklist is waiting for review.", "dashboard.html");
    shghToast("Checklist sent. Our admin team will review it.");
    renderDashboard();
  });
  if (section === "profile") {
    wireProfileForm(acc, function () { renderDashboard(); });
    wireDeleteAccount(acc);
  }
}

/* ---------------- photo helper ---------------- */
function shghReadPhotoFile(file) {
  return new Promise(function (resolve) {
    if (!file || !file.type || file.type.indexOf("image/") !== 0) return resolve("");
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 1280;
        var w = img.width, h = img.height;
        var scale = Math.min(1, max / Math.max(w, h));
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));
        var c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        try { resolve(c.toDataURL("image/jpeg", 0.82)); } catch (e) { resolve(""); }
      };
      img.onerror = function () { resolve(""); };
      img.src = reader.result;
    };
    reader.onerror = function () { resolve(""); };
    reader.readAsDataURL(file);
  });
}

/* Video files live in IndexedDB (browser-local, like everything else in
   this test version) — localStorage is too small for video. */
var SHGH_VIDEO_MAX = 25 * 1024 * 1024;
function shghVideoDb() {
  return new Promise(function (resolve, reject) {
    if (!window.indexedDB) return reject(new Error("no-idb"));
    var req = indexedDB.open("stayhome-gh-videos", 1);
    req.onupgradeneeded = function () { req.result.createObjectStore("videos"); };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error); };
  });
}
function shghVideoPut(key, blob) {
  return shghVideoDb().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction("videos", "readwrite");
      tx.objectStore("videos").put(blob, key);
      tx.oncomplete = function () { resolve(true); };
      tx.onerror = function () { reject(tx.error); };
    });
  });
}
function shghVideoGet(key) {
  return shghVideoDb().then(function (db) {
    return new Promise(function (resolve) {
      var req = db.transaction("videos").objectStore("videos").get(key);
      req.onsuccess = function () { resolve(req.result || null); };
      req.onerror = function () { resolve(null); };
    });
  }).catch(function () { return null; });
}
function shghVideoDelete(key) {
  return shghVideoDb().then(function (db) {
    db.transaction("videos", "readwrite").objectStore("videos").delete(key);
  }).catch(function () {});
}

/* ---------------- add / edit a place ---------------- */
function renderListForm() {
  var root = document.getElementById("listRoot");
  if (!root) return;
  var acc = shghCurrentAccount();
  var editId = params().edit || "";
  var existing = editId ? shghFindListing(editId) : null;
  if (editId && (!existing || !acc || existing.ownerEmail !== acc.email)) {
    root.innerHTML = '<h1 class="page-h1">Edit your listing</h1><div style="margin-top:24px">'
      + emptyState("That place is gone", "That listing could not be loaded for editing.",
        "Go to dashboard", "dashboard.html") + "</div>";
    return;
  }
  var prof = acc ? shghGetProfile(acc.email) : null;
  var f = existing ? {
    type: existing.type, kind: existing.kind, title: existing.title,
    desc: existing.blurb || "", price: existing.price,
    period: existing.pricePeriod || (existing.type === "rent" ? "month" : "total"),
    area: existing.area, city: existing.city, region: existing.region,
    beds: existing.beds || "", baths: existing.baths || "",
    plotSizeText: existing.plotSizeText || "", landUse: existing.landUse || "",
    titleStatus: existing.titleStatus || "",
    plotSizeSqm: existing.plotSizeSqm == null ? "" : existing.plotSizeSqm,
    amenities: existing.amenities || [], videoUrl: existing.videoUrl || ""
  } : {
    type: "rent", kind: "apartment", title: "", desc: "", price: "", period: "month",
    area: "", city: "", region: "Greater Accra", beds: "", baths: "",
    plotSizeText: "", landUse: "", titleStatus: "", plotSizeSqm: "",
    amenities: [], videoUrl: ""
  };

  var h = '<h1 class="page-h1">' + (existing ? "Edit your listing" : "Add your place") + "</h1>"
    + '<p class="page-intro">A room, a house, a plot — whatever you are offering, it starts here.</p>';
  if (!acc) {
    h += '<p class="notice warn" style="margin-top:16px" id="lpGate">You need an account to list a place. '
      + '<a href="signup.html">Sign up</a> or <a href="login.html">log in</a> — it takes a minute, '
      + "and it works in this browser.</p>";
  }
  h += '<form id="lpForm" class="form-sections">'
    + '<section class="panel form-section" aria-label="Listing type"><h2>What are you putting up?</h2>'
    + '<div class="type-tabs" role="group" aria-label="Listing type">'
    + [["rent", "To rent"], ["sale", "To buy"], ["land", "Plot / land"]].map(function (t) {
      return '<button type="button" class="chip" data-lp-type="' + t[0] + '" aria-pressed="'
        + (f.type === t[0]) + '">' + t[1] + "</button>";
    }).join("") + "</div>"
    + '<div class="form-grid two">'
    + '<div class="field"><label for="lpKind">Property type</label><select id="lpKind"></select></div>'
    + '<div class="field"><label for="lpTitle">Listing title</label>'
    + '<input id="lpTitle" value="' + esc(f.title) + '" placeholder="'
    + (f.type === "land" ? "e.g. Titled plot near the main road" : "e.g. Two-bedroom flat with a balcony")
    + '"></div></div></section>'

    + '<section class="panel form-section" aria-label="Price and location"><h2>Price &amp; location</h2>'
    + '<div class="form-grid two">'
    + '<div class="field"><label for="lpPrice">Price (GHS)</label>'
    + '<input id="lpPrice" type="number" inputmode="numeric" min="0" value="' + esc(f.price)
    + '" placeholder="e.g. 2500"></div>'
    + '<div class="field" id="lpPeriodWrap"><label for="lpPeriod">Rent period</label>'
    + '<select id="lpPeriod"><option value="month"' + (f.period === "month" ? " selected" : "")
    + '>Per month</option><option value="year"' + (f.period === "year" ? " selected" : "")
    + ">Per year</option></select></div>"
    + '<div class="field"><label for="lpArea">Neighbourhood</label>'
    + '<input id="lpArea" value="' + esc(f.area) + '" placeholder="e.g. Osu"></div>'
    + '<div class="field"><label for="lpCity">Town / city</label>'
    + '<input id="lpCity" value="' + esc(f.city) + '" placeholder="e.g. Accra"></div>'
    + '<div class="field"><label for="lpRegion">Region</label><select id="lpRegion">'
    + SHGH_REGIONS.map(function (r) {
      return '<option value="' + r + '"' + (f.region === r ? " selected" : "") + ">" + r + " Region</option>";
    }).join("") + "</select></div>"
    + '<div class="field" id="lpBedsWrap"><label for="lpBeds">Bedrooms</label>'
    + '<input id="lpBeds" type="number" inputmode="numeric" min="0" value="' + esc(f.beds) + '"></div>'
    + '<div class="field" id="lpBathsWrap"><label for="lpBaths">Bathrooms</label>'
    + '<input id="lpBaths" type="number" inputmode="numeric" min="0" value="' + esc(f.baths) + '"></div>'
    + '<div class="field"><label for="lpPlot" id="lpPlotLabel">'
    + (f.type === "land" ? "Plot size" : "Plot / floor size (optional)") + "</label>"
    + '<input id="lpPlot" value="' + esc(f.plotSizeText) + '" placeholder="e.g. 100 x 70 ft, or 1 acre"></div>'
    + '<div class="field" id="lpLandUseWrap"><label for="lpLandUse">Land use</label>'
    + '<select id="lpLandUse"><option value="">Choose land use</option>'
    + SHGH_LAND_USES.map(function (u) {
      return '<option value="' + u + '"' + (f.landUse === u ? " selected" : "") + ">" + u + "</option>";
    }).join("") + "</select></div>"
    + '<div class="field" id="lpTitleStatusWrap"><label for="lpTitleStatus">Title status</label>'
    + '<select id="lpTitleStatus"><option value="">Choose title status</option>'
    + SHGH_TITLE_STATUSES.map(function (t) {
      return '<option value="' + t + '"' + (f.titleStatus === t ? " selected" : "") + ">" + t + "</option>";
    }).join("") + "</select></div>"
    + '<div class="field" id="lpSqmWrap"><label for="lpSqm">Size in square metres (optional)</label>'
    + '<input id="lpSqm" type="number" inputmode="numeric" min="0" value="' + esc(f.plotSizeSqm)
    + '" placeholder="e.g. 650 — one plot is about 650"></div>'
    + "</div></section>"

    + '<section class="panel form-section" aria-label="Details"><h2>Details</h2>'
    + '<div class="field" style="margin-top:16px"><label for="lpDesc">Description</label>'
    + '<textarea id="lpDesc" rows="5" placeholder="'
    + (f.type === "land"
      ? "Title documents, road access, water and electricity nearby, landmarks…"
      : "Rooms, condition, water and electricity, nearby landmarks, viewing times…")
    + '">' + esc(f.desc) + "</textarea></div>"
    + '<fieldset id="lpAmenitiesWrap" style="border:0;padding:0;margin:20px 0 0">'
    + '<legend style="font-size:15px;font-weight:900">What&rsquo;s included</legend>'
    + '<div class="amenity-checks">'
    + SHGH_AMENITIES.map(function (a) {
      return '<label class="check-row"><input type="checkbox" class="lp-amenity" value="' + esc(a) + '"'
        + (f.amenities.indexOf(a) !== -1 ? " checked" : "") + "> " + esc(a) + "</label>";
    }).join("") + "</div></fieldset>"
    + '<div class="field" style="margin-top:20px"><label for="lpVideoFile">Video tour (optional)</label>'
    + '<input id="lpVideoFile" type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov" aria-label="Upload a video tour file">'
    + '<p class="sub" id="lpVideoNote">Upload a short video file (MP4, WebM or MOV, up to 25 MB) — no link needed. '
    + "Saved in this browser in this test version.</p>"
    + '<div id="lpVideoCurrent"></div></div>'
    + '<div class="field" style="margin-top:20px"><label for="lpPhoto">Photos (up to 6)</label>'
    + '<input id="lpPhoto" type="file" accept="image/*" multiple aria-label="Upload listing photos">'
    + '<p class="sub" id="lpPhotoCount" role="status"></p>'
    + '<p class="form-error" id="lpPhotoError" role="alert" hidden></p>'
    + '<div class="photo-previews" id="lpPreviews"></div>'
    + '<p class="sub">The first photo is the cover. Photos of the actual place, please — borrowed photos get a listing taken down.</p>'
    + "</div></section>";

  if (!existing) {
    h += '<section class="panel form-section" aria-label="Your contact details">'
      + "<h2>Your contact details</h2>"
      + '<p class="sub">People will reach you themselves on WhatsApp or by phone.</p>'
      + '<div class="form-grid two">'
      + '<div class="field"><label for="lpName">Your name</label><input id="lpName" value="'
      + esc(acc ? acc.name : "") + '"></div>'
      + '<div class="field"><label for="lpRole">I am a</label><select id="lpRole">'
      + '<option value="landlord"' + (acc && acc.role !== "agent" ? " selected" : "") + ">Landlord / owner</option>"
      + '<option value="agent"' + (acc && acc.role === "agent" ? " selected" : "") + ">Agent</option></select></div>"
      + '<div class="field"><label for="lpPhone">Phone number</label><input id="lpPhone" type="tel" value="'
      + esc(prof ? prof.phone || "" : "") + '" placeholder="e.g. 024 000 0000"></div>'
      + '<div class="field"><label for="lpWhatsapp">WhatsApp number (if different)</label>'
      + '<input id="lpWhatsapp" type="tel" value="' + esc(prof ? prof.whatsapp || "" : "") + '"></div>'
      + '<div class="field"><label for="lpEmail">Email</label><input id="lpEmail" type="email" value="'
      + esc(acc ? acc.email : "") + '" placeholder="you@example.com"></div>'
      + '<div class="field"><label for="lpAgency">Agency / business name (optional)</label>'
      + '<input id="lpAgency" value="' + esc(prof ? prof.agency || "" : "") + '"></div>'
      + "</div></section>";
  }

  h += '<p class="notice error" id="lpError" role="alert" hidden></p>'
    + '<div class="submit-row"><button type="submit" class="btn-primary" style="padding:14px 28px"'
    + (acc ? "" : " disabled") + ">" + (existing ? "Save changes" : "Send it in for review") + "</button>"
    + '<p class="note">Our team looks over every listing before it goes live, and only an admin can '
    + "add the Verified badge — it never appears on its own. Saved in this browser in this test version.</p></div>"
    + "</form>";
  root.innerHTML = h;

  var syncType = function () {
    var isLand = f.type === "land";
    var kindSel = document.getElementById("lpKind");
    var kinds = SHGH_PROPERTY_TYPES[f.type];
    if (kinds.indexOf(f.kind) === -1) f.kind = kinds[0];
    kindSel.innerHTML = kinds.map(function (k) {
      return '<option value="' + k + '"' + (f.kind === k ? " selected" : "") + ">"
        + k.charAt(0).toUpperCase() + k.slice(1) + "</option>";
    }).join("");
    document.getElementById("lpPeriodWrap").hidden = f.type !== "rent";
    document.getElementById("lpBedsWrap").hidden = isLand;
    document.getElementById("lpBathsWrap").hidden = isLand;
    document.getElementById("lpLandUseWrap").hidden = !isLand;
    document.getElementById("lpTitleStatusWrap").hidden = !isLand;
    document.getElementById("lpSqmWrap").hidden = !isLand;
    document.getElementById("lpAmenitiesWrap").hidden = isLand;
    document.getElementById("lpPlotLabel").textContent =
      isLand ? "Plot size" : "Plot / floor size (optional)";
    root.querySelectorAll("[data-lp-type]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-lp-type") === f.type ? "true" : "false");
    });
  };
  root.querySelectorAll("[data-lp-type]").forEach(function (b) {
    b.addEventListener("click", function () {
      f.type = b.getAttribute("data-lp-type");
      syncType();
    });
  });
  syncType();

  var selectedImages = existing
    ? ((existing.images && existing.images.length) ? existing.images.slice(0, 6)
       : (existing.img ? [existing.img] : []))
    : [];
  var photoInput = document.getElementById("lpPhoto");
  var photoErr = document.getElementById("lpPhotoError");
  var renderPreviews = function () {
    var previews = document.getElementById("lpPreviews");
    document.getElementById("lpPhotoCount").textContent =
      selectedImages.length + " of 6 photos" + (selectedImages.length ? " — first one is the cover" : "");
    previews.innerHTML = selectedImages.map(function (src, i) {
      return '<figure class="photo-thumb"><img src="' + esc(src) + '" alt="">'
        + (i === 0 ? '<span class="cover-badge">Cover</span>' : "")
        + '<button type="button" class="thumb-remove" data-remove-photo="' + i
        + '" aria-label="Remove photo ' + (i + 1) + '">&times;</button>'
        + (i > 0 ? '<button type="button" class="thumb-cover" data-cover-photo="' + i
            + '">Make cover</button>' : "")
        + "</figure>";
    }).join("");
    previews.querySelectorAll("[data-remove-photo]").forEach(function (b) {
      b.addEventListener("click", function () {
        selectedImages.splice(Number(b.getAttribute("data-remove-photo")), 1);
        photoErr.hidden = true;
        renderPreviews();
      });
    });
    previews.querySelectorAll("[data-cover-photo]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = Number(b.getAttribute("data-cover-photo"));
        selectedImages.unshift(selectedImages.splice(i, 1)[0]);
        renderPreviews();
      });
    });
  };
  renderPreviews();
  photoInput.addEventListener("change", async function () {
    var files = Array.prototype.slice.call(photoInput.files);
    photoInput.value = "";
    var room = 6 - selectedImages.length;
    if (files.length > room) {
      photoErr.textContent = "You can add up to 6 photos — "
        + (files.length - room) + " extra " + (files.length - room === 1 ? "photo was" : "photos were")
        + " not added.";
      photoErr.hidden = false;
      files = files.slice(0, Math.max(0, room));
    } else {
      photoErr.hidden = true;
    }
    for (var i = 0; i < files.length; i++) {
      var dataUrl = await shghReadPhotoFile(files[i]);
      if (dataUrl) selectedImages.push(dataUrl);
      else {
        photoErr.textContent = "One photo could not be read — try a JPG or PNG.";
        photoErr.hidden = false;
      }
      renderPreviews();
    }
  });

  var videoFile = null;
  var videoRemoved = false;
  var videoInput = document.getElementById("lpVideoFile");
  var renderVideoCurrent = function () {
    var box = document.getElementById("lpVideoCurrent");
    var label = "";
    if (videoFile) label = videoFile.name;
    else if (!videoRemoved && existing && existing.videoKey) label = existing.videoName || "Video tour added";
    else if (!videoRemoved && existing && existing.videoUrl) label = "Video tour link saved earlier";
    box.innerHTML = label
      ? '<p class="video-current">' + esc(label)
        + ' <button type="button" class="btn-ghost btn-sm" id="lpVideoRemove">Remove video</button></p>'
      : "";
    var rm = document.getElementById("lpVideoRemove");
    if (rm) rm.addEventListener("click", function () {
      videoFile = null;
      videoRemoved = true;
      videoInput.value = "";
      renderVideoCurrent();
    });
  };
  renderVideoCurrent();
  videoInput.addEventListener("change", function () {
    var file = videoInput.files && videoInput.files[0];
    if (!file) return;
    var err = document.getElementById("lpError");
    if (!/^video\/(mp4|webm|quicktime)$/.test(file.type)
        && !/\.(mp4|webm|mov)$/i.test(file.name)) {
      err.textContent = "That video type is not supported — use an MP4, WebM or MOV file.";
      err.hidden = false;
      videoInput.value = "";
      return;
    }
    if (file.size > SHGH_VIDEO_MAX) {
      err.textContent = "That video is too large (over 25 MB). Pick a shorter or smaller video — your listing details are still here.";
      err.hidden = false;
      videoInput.value = "";
      return;
    }
    err.hidden = true;
    videoFile = file;
    videoRemoved = false;
    renderVideoCurrent();
  });

  document.getElementById("lpForm").addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!acc) return;
    var err = document.getElementById("lpError");
    var showErr = function (msg) { err.textContent = msg; err.hidden = false; };
    var title = document.getElementById("lpTitle").value.trim();
    var area = document.getElementById("lpArea").value.trim();
    var city = document.getElementById("lpCity").value.trim();
    var price = parseFloat(document.getElementById("lpPrice").value);
    if (!title || !area || !city || isNaN(price) || price < 0) {
      showErr("Please fill in the title, neighbourhood, town / city and a valid price.");
      return;
    }
    var type = f.type;
    var period = type === "rent" ? document.getElementById("lpPeriod").value : "total";
    var amenities = type === "land" ? []
      : Array.prototype.map.call(
          document.querySelectorAll(".lp-amenity:checked"), function (c) { return c.value; });
    var images = selectedImages.slice(0, 6);
    var listingId = existing ? existing.id : shghUid("u");
    var videoKey = "";
    var videoName = "";
    var videoUrl = "";
    if (videoFile) {
      try {
        await shghVideoPut(listingId, videoFile);
        videoKey = listingId;
        videoName = videoFile.name;
      } catch (e5) {
        showErr("This browser could not save the video file. Try a smaller video, or remove it and send the listing without one — nothing else was lost.");
        return;
      }
    } else if (!videoRemoved && existing) {
      videoKey = existing.videoKey || "";
      videoName = existing.videoName || "";
      videoUrl = existing.videoUrl || "";
    }
    var sqmRaw = document.getElementById("lpSqm").value;
    var listing = {
      id: listingId,
      title: title, type: type,
      kind: document.getElementById("lpKind").value,
      area: area, city: city,
      region: document.getElementById("lpRegion").value,
      price: price, priceText: shghFormatPrice(price),
      priceSuffix: period === "month" ? "/month" : period === "year" ? "/year" : "",
      pricePeriod: period,
      beds: type === "land" ? 0 : parseInt(document.getElementById("lpBeds").value, 10) || 0,
      baths: type === "land" ? 0 : parseInt(document.getElementById("lpBaths").value, 10) || 0,
      img: images[0] || "", images: images,
      verified: existing ? !!existing.verified : false,
      featured: existing ? !!existing.featured : false,
      status: existing ? shghListingStatus(existing) : "pending",
      agentId: "",
      ownerEmail: acc.email, ownerName: acc.name,
      ownerRole: acc.role === "agent" ? "agent" : "landlord",
      blurb: document.getElementById("lpDesc").value.trim() || title,
      features: existing ? existing.features || [] : [],
      amenities: amenities,
      hasVideo: !!(videoKey || videoUrl), videoUrl: videoUrl,
      videoKey: videoKey, videoName: videoName,
      landUse: type === "land" ? document.getElementById("lpLandUse").value : "",
      titleStatus: type === "land" ? document.getElementById("lpTitleStatus").value : "",
      plotSizeText: document.getElementById("lpPlot").value.trim(),
      plotSizeSqm: type === "land" && sqmRaw ? parseFloat(sqmRaw) : null,
      createdAt: existing ? existing.createdAt : Date.now()
    };
    try {
      if (existing) {
        var arr = shghUserListings().map(function (l) { return l.id === listing.id ? listing : l; });
        if (!shghSaveUserListings(arr)) throw new Error("storage");
      } else {
        /* save contact details onto the profile so seekers can reach them */
        var pr = shghGetProfile(acc.email) || { email: acc.email, colour: shghColourFor(acc.email) };
        pr.name = document.getElementById("lpName").value.trim() || acc.name;
        pr.role = document.getElementById("lpRole").value;
        pr.phone = document.getElementById("lpPhone").value.trim();
        pr.whatsapp = document.getElementById("lpWhatsapp").value.trim();
        pr.agency = document.getElementById("lpAgency").value.trim();
        shghSaveProfile(acc.email, pr);
        listing.ownerName = pr.name;
        listing.ownerRole = pr.role;
        shghAddUserListing(listing);
      }
    } catch (e3) {
      if (!existing && videoKey) shghVideoDelete(videoKey);
      showErr("This browser could not save the listing (storage is full). Try fewer or smaller photos — your details are still here.");
      return;
    }
    if (videoRemoved && existing && existing.videoKey && !videoFile) {
      shghVideoDelete(existing.videoKey);
    }
    if (existing) {
      shghToast("Listing updated.");
      window.location.href = "dashboard.html?section=places";
    } else {
      shghAddNotif("Listing sent for approval",
        title + " is waiting for review and will show in Browse once approved.", "dashboard.html");
      try {
        sessionStorage.setItem("stayhome-gh-welcome",
          "Sent in. It goes live once our team approves it.");
      } catch (e4) {}
      window.location.href = "dashboard.html";
    }
  });
}

/* ---------------- admin ---------------- */
var adminState = { tab: "listings", statusFilter: "all", confirmClear: false, confirmDelete: "" };
function renderAdmin() {
  var root = document.getElementById("adminRoot");
  if (!root) return;
  var acc = shghCurrentAccount();
  if (!acc) {
    root.innerHTML = '<h1 class="page-h1">Admin</h1><div style="margin-top:24px">'
      + emptyState("Admin only",
        "This corner is for the team running the site. In this test version, anyone signed in on this browser can open it — sign in first.",
        "Log in", "login.html") + "</div>";
    return;
  }
  var s = adminState;
  var listings = allListings();
  var reports = shghReports();
  var support = shghLoad(SHGH_SUPPORT_KEY, []);
  var viewings = shghViewings();
  var people = agentItems();
  var pendingCount = listings.filter(function (l) { return shghListingStatus(l) === "pending"; }).length;
  var openReports = reports.filter(function (r) { return r.status === "open"; }).length;
  var openTickets = support.filter(function (m) {
    return m.status !== "reviewed" && m.status !== "dismissed" && !(m.replies || []).length;
  }).length;
  var pendingViewings = viewings.filter(function (v) { return shghViewingStatus(v) === "pending"; }).length;
  var localCount = shghUserListings().length + shghAllUserProfiles().length
    + reports.length + support.length + viewings.length;

  var h = '<h1 class="page-h1">Admin</h1>'
    + '<p class="page-intro">Approve listings before they go live, hand out the one Verified badge, '
    + "choose what goes in the spotlight, and work through reports and support messages. "
    + "Verified is only ever set here.</p>"
    + '<p class="notice info" style="margin-top:16px">Test version: you are the admin here because you are signed in as '
    + esc(acc.name) + " (" + esc(acc.email) + "). Anyone signed in on this browser can open this page — "
    + "a real admin role comes with the database version.</p>"
    + '<div class="admin-stats">'
    + [["All listings", listings.length], ["Pending review", pendingCount],
       ["Open reports", openReports], ["Support messages", openTickets],
       ["People", people.length]].map(function (x) {
      return '<div class="panel stat-panel"><p class="stat-value">' + x[1]
        + '</p><p class="stat-label">' + x[0] + "</p></div>";
    }).join("") + "</div>"
    + '<div class="test-banner"><p>'
    + (localCount > 0
      ? localCount + " entries are saved in this browser. Clear them here if you need a clean slate."
      : "Nothing is saved in this browser yet.")
    + "</p>"
    + (s.confirmClear
      ? '<button type="button" class="btn-primary btn-sm" id="confirmClearData">Confirm clear local data</button>'
        + '<button type="button" class="btn-ghost btn-sm" id="keepData">Keep</button>'
      : '<button type="button" class="btn-ghost btn-sm" id="clearDataBtn">Clear local data</button>')
    + "</div>"
    + '<div class="admin-tabs" role="group" aria-label="Admin sections">'
    + [["listings", "Listings" + (pendingCount ? " (" + pendingCount + " pending)" : "")],
       ["reports", "Reports" + (openReports ? " (" + openReports + " open)" : "")],
       ["people", "People"],
       ["support", "Support" + (openTickets ? " (" + openTickets + " open)" : "")],
       ["viewings", "Viewings" + (pendingViewings ? " (" + pendingViewings + " pending)" : "")]
      ].map(function (t) {
      return '<button type="button" class="chip" data-admin-tab="' + t[0] + '" aria-pressed="'
        + (s.tab === t[0]) + '">' + t[1] + "</button>";
    }).join("") + "</div>";

  if (s.tab === "listings") {
    var shown = listings.filter(function (l) {
      return s.statusFilter === "all" || shghListingStatus(l) === s.statusFilter;
    });
    h += '<div class="field admin-filter"><label for="admin-status">Show</label>'
      + '<select id="admin-status">'
      + [["all", "All statuses"], ["pending", "Pending review"], ["approved", "Live"],
         ["rejected", "Rejected"], ["paused", "Paused"], ["sold", "Sold / rented"]].map(function (o) {
        return '<option value="' + o[0] + '"' + (s.statusFilter === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
      }).join("") + "</select></div>";
    h += shown.length ? '<div class="admin-list">' + shown.map(function (l) {
      var lister = listerOf(l);
      return '<article class="panel admin-row"><div class="admin-row-head">'
        + (l.img ? '<img src="' + esc(l.img) + '" alt="" loading="lazy" decoding="async">'
          : '<span class="my-place-ph">' + shghIcon(l.type === "land" ? "land" : "building", 26) + "</span>")
        + '<div class="my-place-main"><p class="my-place-title">' + esc(l.title) + " " + statusTag(l)
        + ' <span class="tag">' + typeLabel(l) + "</span>"
        + ((shghListingVerified(l) || shghListerVerified(l)) ? " " + verifiedTag() : "")
        + (l.featured ? ' <span class="tag amber">' + shghIcon("star", 12) + " Spotlight</span>" : "")
        + '</p><p class="my-place-sub">' + esc(priceOf(l)) + " · " + esc(l.area) + ", " + esc(l.city)
        + ", " + esc(l.region) + " · by " + esc(lister.name) + " (" + esc(lister.role) + ")</p></div>"
        + '<a class="btn-ghost btn-sm" href="listing.html?id=' + encodeURIComponent(l.id) + '">View</a>'
        + '</div><div class="row-actions" style="margin-top:14px">'
        + (shghListingStatus(l) !== "approved"
          ? '<button type="button" class="btn-primary btn-sm" data-admin-listing="approved" data-id="' + l.id + '">Approve &amp; publish</button>' : "")
        + (shghListingStatus(l) !== "rejected"
          ? '<button type="button" class="btn-ghost btn-sm" data-admin-listing="rejected" data-id="' + l.id + '">Reject</button>' : "")
        + '<button type="button" class="btn-ghost btn-sm" data-admin-verified="' + l.id + '">'
        + (l.verified ? "Remove Verified badge" : "Mark Verified") + "</button>"
        + '<button type="button" class="btn-ghost btn-sm" data-admin-featured="' + l.id + '">'
        + (l.featured ? "Take out of spotlight" : "Put in spotlight") + "</button>"
        + (s.confirmDelete === l.id
          ? '<button type="button" class="btn-primary btn-sm" data-admin-delete-confirm="' + l.id + '">Confirm delete</button>'
            + '<button type="button" class="btn-ghost btn-sm" data-admin-delete-keep="1">Keep</button>'
          : '<button type="button" class="btn-ghost btn-sm" data-admin-delete="' + l.id + '">Delete</button>')
        + "</div></article>";
    }).join("") + "</div>"
      : '<div style="margin-top:20px">' + emptyState("Nothing here", "No listings with this status right now.") + "</div>";
  } else if (s.tab === "reports") {
    h += reports.length ? '<div class="admin-list">' + reports.map(function (r) {
      return '<article class="panel admin-row"><p class="viewing-title">' + esc(r.reason)
        + ' <span class="tag ' + (r.status === "open" ? "warn" : r.status === "reviewed" ? "ok" : "") + '">'
        + esc(r.status) + "</span></p>"
        + '<p class="viewing-sub">Listing: ' + esc(r.listingTitle) + " · "
        + new Date(r.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
        + " · by " + esc(r.reporterName || "A visitor") + "</p>"
        + (r.details ? '<p class="viewing-msg">' + esc(r.details) + "</p>" : "")
        + '<div class="viewing-actions">'
        + '<a class="btn-ghost btn-sm" href="listing.html?id=' + encodeURIComponent(r.listingId) + '">View listing</a>'
        + (r.status !== "reviewed"
          ? '<button type="button" class="btn-primary btn-sm" data-admin-report="reviewed" data-id="' + r.id + '">Mark reviewed</button>' : "")
        + (r.status !== "dismissed"
          ? '<button type="button" class="btn-ghost btn-sm" data-admin-report="dismissed" data-id="' + r.id + '">Dismiss</button>' : "")
        + "</div></article>";
    }).join("") + "</div>"
      : '<div style="margin-top:20px">' + emptyState("No reports",
        "When seekers report a listing, it will show up here for review.") + "</div>";
  } else if (s.tab === "people") {
    var verifs = shghVerifications();
    h += people.length ? '<div class="admin-list">' + people.map(function (p) {
      var verif = p.email ? verifs[p.email.toLowerCase()] : null;
      return '<article class="panel admin-row"><div class="admin-row-head">' + avatarHtml(p)
        + '<div class="my-place-main"><p class="my-place-title">' + esc(p.agency || p.name)
        + ' <span class="tag" style="text-transform:capitalize">' + esc(p.role) + "</span>"
        + (p.isDiaspora ? ' <span class="tag">Diaspora' + (p.basedIn ? " · " + esc(p.basedIn) : "") + "</span>" : "")
        + (p.verified ? " " + verifiedTag() : "")
        + (verif && verif.status === "pending" ? ' <span class="tag warn">Checklist sent</span>' : "")
        + '</p><p class="my-place-sub">' + esc(p.name)
        + (p.email ? " · " + esc(p.email) : "") + (p.phone ? " · " + esc(p.phone) : "")
        + (p.area ? " · " + esc(p.area) : "")
        + " · " + p.listingCount + " " + (p.listingCount === 1 ? "listing" : "listings")
        + (p.representative ? " · On the ground: " + esc(p.representative) : "") + "</p>"
        + (verif && verif.items && verif.items.length
          ? '<ul class="checklist-display">' + verif.items.map(function (item) {
            return "<li>" + shghIcon("check", 13) + " " + esc(item) + "</li>";
          }).join("") + "</ul>" : "")
        + '</div></div><div class="row-actions" style="margin-top:14px">'
        + '<button type="button" class="btn-ghost btn-sm" data-admin-person-verified="'
        + esc(p.email || "") + '">'
        + (p.verified ? "Remove Verified badge" : "Mark Verified") + "</button>"
        + (verif && verif.status === "pending"
          ? '<button type="button" class="btn-primary btn-sm" data-admin-verif="approved" data-id="'
            + esc(p.email) + '">Approve checklist</button>'
            + '<button type="button" class="btn-ghost btn-sm" data-admin-verif="rejected" data-id="'
            + esc(p.email) + '">Reject checklist</button>' : "")
        + "</div></article>";
    }).join("") + "</div>"
      : '<div style="margin-top:20px">' + emptyState("No profiles yet", "People will appear here as they join.") + "</div>";
  } else if (s.tab === "support") {
    h += support.length ? '<div class="admin-list">' + support.map(function (m) {
      var status = m.status || ((m.replies || []).length ? "reviewed" : "open");
      return '<article class="panel admin-row"><p class="viewing-title">' + esc(m.topic || "General question")
        + ' <span class="tag ' + (status === "open" ? "warn" : status === "reviewed" ? "ok" : "") + '">'
        + (status === "reviewed" ? "answered" : status) + "</span></p>"
        + '<p class="viewing-sub">' + (m.name ? esc(m.name) + " · " : "") + esc(m.email) + " · "
        + new Date(m.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) + "</p>"
        + '<p class="viewing-msg">' + esc(m.message) + "</p>"
        + ((m.replies || []).map(function (rp) {
          return '<p class="ticket-reply"><strong>Our reply:</strong> ' + esc(rp.text) + "</p>";
        }).join(""))
        + '<div class="field reply-field"><label for="ticket-reply-' + m.id + '">Reply in the app</label>'
        + '<textarea id="ticket-reply-' + m.id + '" rows="2" placeholder="Write the answer they will see under Support…"></textarea></div>'
        + '<div class="viewing-actions">'
        + '<button type="button" class="btn-primary btn-sm" data-admin-reply="' + m.id + '">Send reply &amp; mark answered</button>'
        + '<a class="btn-ghost btn-sm" href="mailto:' + esc(m.email) + '">' + shghIcon("mail", 15) + " Reply by email</a>"
        + (status !== "dismissed"
          ? '<button type="button" class="btn-ghost btn-sm" data-admin-dismiss-ticket="' + m.id + '">Dismiss</button>' : "")
        + "</div></article>";
    }).join("") + "</div>"
      : '<div style="margin-top:20px">' + emptyState("No support messages",
        "Messages from the support page will show up here.") + "</div>";
  } else if (s.tab === "viewings") {
    h += viewings.length ? '<div class="admin-list">' + viewings.map(function (v) {
      var st = shghViewingStatus(v);
      return '<article class="panel admin-row"><p class="viewing-title">' + esc(v.listingTitle)
        + " " + viewingTag(v) + "</p>"
        + '<p class="viewing-sub">' + esc(v.requesterName) + " · " + esc(v.phone || "")
        + (v.date ? " · " + esc(v.date) : "") + (v.time ? " at " + esc(v.time) : "")
        + " · " + new Date(v.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
        + "</p>"
        + (v.message ? '<p class="viewing-msg">' + esc(v.message) + "</p>" : "")
        + '<div class="viewing-actions">'
        + '<a class="btn-ghost btn-sm" href="listing.html?id=' + encodeURIComponent(v.listingId) + '">View listing</a>'
        + (st === "pending"
          ? '<button type="button" class="btn-primary btn-sm" data-admin-viewing="confirmed" data-id="' + v.id + '">Confirm viewing</button>'
            + '<button type="button" class="btn-ghost btn-sm" data-admin-viewing="declined" data-id="' + v.id + '">Decline</button>' : "")
        + "</div></article>";
    }).join("") + "</div>"
      : '<div style="margin-top:20px">' + emptyState("No viewing requests",
        "When seekers ask to see a place, the request will show up here and in the lister's dashboard.") + "</div>";
  }
  root.innerHTML = h;

  root.querySelectorAll("[data-admin-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      s.tab = b.getAttribute("data-admin-tab"); s.confirmDelete = ""; renderAdmin();
    });
  });
  var statusSel = document.getElementById("admin-status");
  if (statusSel) statusSel.addEventListener("change", function () {
    s.statusFilter = statusSel.value; renderAdmin();
  });
  var clearBtn = document.getElementById("clearDataBtn");
  if (clearBtn) clearBtn.addEventListener("click", function () { s.confirmClear = true; renderAdmin(); });
  var keepBtn = document.getElementById("keepData");
  if (keepBtn) keepBtn.addEventListener("click", function () { s.confirmClear = false; renderAdmin(); });
  var confirmClear = document.getElementById("confirmClearData");
  if (confirmClear) confirmClear.addEventListener("click", function () {
    shghClearLocalData();
    shghRenderBell();
    s.confirmClear = false;
    shghToast("Cleared everything saved in this browser.");
    renderAdmin();
  });
  root.querySelectorAll("[data-admin-listing]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-id");
      var status = b.getAttribute("data-admin-listing");
      var l = shghFindListing(id);
      shghUpdateUserListing(id, { status: status });
      if (l && l.ownerEmail) {
        shghAddNotif(status === "approved" ? "Your listing is live" : "Your listing was not approved",
          l.title + (status === "approved" ? " now shows in Browse." : " was not approved by an admin."),
          status === "approved" ? "listing.html?id=" + id : "dashboard.html");
        if (status === "approved") shghNotifyAlertMatches(Object.assign({}, l, { status: status }));
      }
      shghToast("Listing updated.");
      renderAdmin();
    });
  });
  root.querySelectorAll("[data-admin-verified]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-admin-verified");
      var l = shghFindListing(id);
      if (!l) return;
      shghUpdateUserListing(id, { verified: !l.verified });
      shghToast("Listing updated.");
      renderAdmin();
    });
  });
  root.querySelectorAll("[data-admin-featured]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-admin-featured");
      var l = shghFindListing(id);
      if (l) shghUpdateUserListing(id, { featured: !l.featured });
      shghToast("Listing updated.");
      renderAdmin();
    });
  });
  root.querySelectorAll("[data-admin-delete]").forEach(function (b) {
    b.addEventListener("click", function () {
      s.confirmDelete = b.getAttribute("data-admin-delete"); renderAdmin();
    });
  });
  root.querySelectorAll("[data-admin-delete-keep]").forEach(function (b) {
    b.addEventListener("click", function () { s.confirmDelete = ""; renderAdmin(); });
  });
  root.querySelectorAll("[data-admin-delete-confirm]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-admin-delete-confirm");
      var l = shghFindListing(id);
      shghDeleteUserListing(id);
      s.confirmDelete = "";
      shghToast("Listing deleted.");
      renderAdmin();
    });
  });
  root.querySelectorAll("[data-admin-report]").forEach(function (b) {
    b.addEventListener("click", function () {
      shghUpdateReport(b.getAttribute("data-id"), { status: b.getAttribute("data-admin-report") });
      shghToast("Report updated.");
      renderAdmin();
    });
  });
  root.querySelectorAll("[data-admin-person-verified]").forEach(function (b) {
    b.addEventListener("click", function () {
      var key = b.getAttribute("data-admin-person-verified");
      var pr = shghGetProfile(key);
      if (pr) { pr.verified = !pr.verified; shghSaveProfile(key, pr); }
      shghToast("Lister badge updated.");
      renderAdmin();
    });
  });
  root.querySelectorAll("[data-admin-verif]").forEach(function (b) {
    b.addEventListener("click", function () {
      var email = b.getAttribute("data-id");
      var ok = b.getAttribute("data-admin-verif") === "approved";
      var ver = shghGetVerification(email);
      if (ver) { ver.status = ok ? "approved" : "rejected"; shghSaveVerification(email, ver); }
      var pr = shghGetProfile(email);
      if (pr) {
        pr.verified = ok;
        pr.verificationStatus = ok ? "approved" : "rejected";
        shghSaveProfile(email, pr);
      }
      shghAddNotif(ok ? "You are verified" : "Verification not approved",
        ok ? "Your profile now shows the Verified badge."
          : "Your verification was not approved. You can try again from your dashboard.",
        "dashboard.html");
      shghToast("Lister badge updated.");
      renderAdmin();
    });
  });
  root.querySelectorAll("[data-admin-reply]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-admin-reply");
      var ta = document.getElementById("ticket-reply-" + id);
      var text = ta.value.trim();
      if (!text) { shghToast("Write a reply first."); return; }
      var msgs = shghLoad(SHGH_SUPPORT_KEY, []);
      msgs.forEach(function (m) {
        if (m.id === id) {
          m.replies = m.replies || [];
          m.replies.push({ text: text, createdAt: Date.now() });
          m.status = "reviewed";
        }
      });
      shghSave(SHGH_SUPPORT_KEY, msgs);
      shghAddNotif("Support replied",
        "Support answered your message: \"" + text.slice(0, 80) + (text.length > 80 ? "…" : "") + "\"",
        "support.html");
      shghToast("Support message updated.");
      renderAdmin();
    });
  });
  root.querySelectorAll("[data-admin-dismiss-ticket]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-admin-dismiss-ticket");
      var msgs = shghLoad(SHGH_SUPPORT_KEY, []);
      msgs.forEach(function (m) { if (m.id === id) m.status = "dismissed"; });
      shghSave(SHGH_SUPPORT_KEY, msgs);
      shghToast("Support message updated.");
      renderAdmin();
    });
  });
  root.querySelectorAll("[data-admin-viewing]").forEach(function (b) {
    b.addEventListener("click", function () {
      shghUpdateViewing(b.getAttribute("data-id"), { status: b.getAttribute("data-admin-viewing") });
      shghToast("Viewing request updated.");
      renderAdmin();
    });
  });
}

/* ---------------- diaspora ---------------- */
function renderDiaspora() {
  var root = document.getElementById("diasporaRoot");
  if (!root) return;
  var steps = [
    ["1. Set up with your email",
     "One account, one email — the same login whether you are in Accra, London or Toronto. No separate phone login to keep track of."],
    ["2. Put the place up from abroad",
     "Photos, price, area and your WhatsApp number with its country code. Seekers message you directly, wherever you are."],
    ["3. Name someone on the ground",
     "A family member, caretaker or agent in Ghana who can open the gate for viewings. Put their role in your listing so seekers know who they will meet."],
    ["4. Do the verification checklist",
     "Five plain promises — reachable numbers, real photos, papers you can show in person. We never ask you to upload a photo of your ID."]
  ];
  var owners = agentItems().filter(function (p) { return p.isDiaspora; });
  var acc = shghCurrentAccount();
  var h = '<section class="diaspora-hero">'
    + '<p class="hero-pill">' + shghIcon("globe", 14) + " For Ghanaians abroad</p>"
    + '<h1>Your place back home, <span class="accent">working for you</span></h1>'
    + '<p class="lede">A house sitting empty or a plot waiting for a plan helps nobody. List it on '
    + "StayHome GH from wherever you live, talk to seekers yourself on WhatsApp, and let someone "
    + "you trust handle viewings on the ground.</p>"
    + '<div class="actions"><a class="btn-primary" href="list-property.html" style="padding-left:24px;padding-right:24px">Add your place</a>'
    + '<a class="btn-ghost" href="agents.html">Find an agent in Ghana</a></div></section>'
    + sectionHead("How it works from abroad")
    + '<div class="steps-grid">' + steps.map(function (s) {
      return '<div class="panel step-card"><h2>' + s[0] + "</h2><p>" + s[1] + "</p></div>";
    }).join("") + "</div>";
  if (owners.length) {
    h += sectionHead("Owners abroad on StayHome GH", "Listing from outside Ghana, with someone on the ground")
      + '<div class="agent-grid" style="margin-top:0">' + owners.map(function (p) {
        var href = p.email ? "agent.html?u=" + encodeURIComponent(p.email) : "agent.html?id=" + p.id;
        return '<article class="panel"><div class="agent-card-head">' + avatarHtml(p)
          + '<div style="min-width:0"><h2>' + esc(p.agency || p.name)
          + (p.verified ? " " + verifiedTag() : "") + "</h2>"
          + '<p class="agent-area">' + shghIcon("globe", 13) + " Based in " + esc(p.basedIn || "abroad")
          + (p.area ? " · place in " + esc(p.area) : "") + "</p></div></div>"
          + (p.bio ? '<p class="agent-bio">' + esc(p.bio) + "</p>" : "")
          + (p.representative
            ? '<p class="diaspora-line" style="margin-top:10px">' + shghIcon("handshake", 15)
              + " On the ground: " + esc(p.representative) + "</p>" : "")
          + '<p class="agent-sub" style="margin-top:8px">' + p.listingCount + " live "
          + (p.listingCount === 1 ? "listing" : "listings")
          + (p.phone ? " · " + esc(p.phone) : "") + "</p>"
          + '<div class="agent-actions"><a class="btn-primary btn-sm" href="' + href + '">View profile</a></div>'
          + "</article>";
      }).join("") + "</div>";
  }
  h += '<div class="panel" style="margin-top:24px"><h2 style="font-size:18px;font-weight:900">What we do — and what we don&rsquo;t</h2>'
    + '<p style="margin-top:8px;max-width:72ch;line-height:1.7;color:var(--dim)">'
    + "We introduce you to people looking for a place. We do not manage your property, collect rent for you, "
    + "hold deposits, or check land titles — anyone who promises that in our name is not us. Agree terms "
    + "directly with your tenant or buyer, keep your papers with your own lawyer, and use a representative "
    + "you personally trust for anything that needs hands on the ground.</p>"
    + '<a class="btn-ghost" href="support.html" style="margin-top:16px">' + shghIcon("lifebuoy", 16)
    + " Questions? Talk to support</a></div>";

  /* existing diaspora-details form (browser-local) */
  h += '<div style="margin-top:24px">';
  if (!acc) {
    h += '<div class="panel"><h2 style="font-size:18px;font-weight:900">Your diaspora details</h2>'
      + '<p style="margin-top:8px;color:var(--dim)">Sign in as a landlord or agent to save where you live '
      + 'and who is on the ground for you. <a href="signup.html?role=landlord">Create an account</a> or '
      + '<a href="login.html">log in</a>.</p></div>';
  } else if (acc.role === "renter") {
    h += '<div class="panel"><h2 style="font-size:18px;font-weight:900">Your diaspora details</h2>'
      + '<p style="margin-top:8px;color:var(--dim)">You are signed in as a renter. Switch to landlord or agent '
      + 'in <a href="dashboard.html?section=profile">your profile</a> to list a place from abroad.</p></div>';
  } else {
    var d = shghGetDiaspora(acc.email) || {};
    h += '<form class="panel" id="diasporaForm"><h2 style="font-size:18px;font-weight:900">Your diaspora details</h2>'
      + '<p style="margin-top:6px;font-size:14px;color:var(--dim)">Saved in this browser, and shown on your public profile.</p>'
      + (d.country
        ? '<p class="notice info" style="margin-top:12px"><strong>Your diaspora details are saved in this browser.</strong><br>'
          + "Living in: " + esc(d.country) + "<br>Phone / WhatsApp: " + esc(d.phone || "—")
          + "<br>Local contact: " + esc(d.contact || "—")
          + (d.contactPhone ? " (" + esc(d.contactPhone) + ")" : "")
          + '<br><a href="list-property.html">Add a place from abroad</a> · <a href="dashboard.html">Go to your dashboard</a></p>' : "")
      + '<div class="form-grid two">'
      + '<div class="field"><label for="dpCountry">Country you live in</label>'
      + '<input id="dpCountry" value="' + esc(d.country || "") + '" placeholder="e.g. United Kingdom"></div>'
      + '<div class="field"><label for="dpPhone">Phone / WhatsApp (with country code)</label>'
      + '<input id="dpPhone" type="tel" value="' + esc(d.phone || "") + '" placeholder="e.g. +44 …"></div>'
      + '<div class="field"><label for="dpContact">Person on the ground in Ghana</label>'
      + '<input id="dpContact" value="' + esc(d.contact || "") + '" placeholder="e.g. My sister in Accra"></div>'
      + '<div class="field"><label for="dpContactPhone">Their phone / WhatsApp</label>'
      + '<input id="dpContactPhone" type="tel" value="' + esc(d.contactPhone || "") + '"></div>'
      + '<div class="field span2"><label for="dpNotes">Notes (optional)</label>'
      + '<textarea id="dpNotes" rows="3">' + esc(d.notes || "") + "</textarea></div>"
      + '</div><button type="submit" class="btn-primary" style="margin-top:20px">Save diaspora details</button></form>';
  }
  h += "</div>";
  root.innerHTML = h;
  var form = document.getElementById("diasporaForm");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var country = document.getElementById("dpCountry").value.trim();
    var contact = document.getElementById("dpContact").value.trim();
    shghSaveDiaspora(acc.email, {
      email: acc.email, country: country,
      phone: document.getElementById("dpPhone").value.trim(),
      contact: contact,
      contactPhone: document.getElementById("dpContactPhone").value.trim(),
      notes: document.getElementById("dpNotes").value.trim(),
      updatedAt: Date.now()
    });
    var pr = shghGetProfile(acc.email);
    if (pr) {
      pr.isDiaspora = !!country;
      pr.basedIn = country;
      pr.representative = contact;
      shghSaveProfile(acc.email, pr);
    }
    shghAddNotif("Diaspora details saved",
      "Your details for managing property from abroad are saved in this browser.", "diaspora.html");
    shghToast("Diaspora details saved.");
    renderDiaspora();
  });
}

/* ---------------- support ---------------- */
function renderSupport() {
  var root = document.getElementById("supportRoot");
  if (!root) return;
  var acc = shghCurrentAccount();
  var faqs = [
    ["Does StayHome GH take rent, deposits or purchase money?",
     "Never. We only introduce you to the owner or agent. Any money changes hands directly between you and them — and only after you have seen the place and checked the papers."],
    ["What does the Verified badge mean?",
     "One badge, one meaning: our admin team checked the listing or the person offering it. A lister can never award it to themselves, and it is not a guarantee — still go and see the place."],
    ["How do search alerts work?",
     "Search for what you want, tap Alert me, and we flag it in the app — the bell at the top and under Saved — when a matching place goes live."],
    ["I am abroad. Can I list my house or land?",
     "Yes. One account with your email, your WhatsApp number with country code, and a named person on the ground for viewings. See the diaspora page for the steps."],
    ["A listing looks wrong or fake. What do I do?",
     "Open the listing and tap Report. A person on our team reads every report and can take the listing down."],
    ["How do I delete my account?",
     "Open your Dashboard, go to Profile, scroll to Delete account, and type DELETE to confirm. Your profile, listings, saved places and alerts are removed for good."]
  ];
  var myTickets = acc
    ? shghLoad(SHGH_SUPPORT_KEY, []).filter(function (m) {
      return (m.email || "").toLowerCase() === acc.email.toLowerCase();
    }) : [];
  var h = '<h1 class="page-h1 support-h1">' + shghIcon("lifebuoy", 27) + " Support</h1>"
    + '<p class="page-intro">Quick answers first — and if you are still stuck, write to us below. '
    + "A person reads every message.</p>"
    + '<div class="faq-list">' + faqs.map(function (f) {
      return '<details class="panel faq"><summary>' + esc(f[0]) + "</summary><p>" + esc(f[1]) + "</p></details>";
    }).join("") + "</div>"
    + '<section class="panel support-form-panel" aria-label="Message support"><h2>Write to us</h2>'
    + '<div id="supportFormWrap"><form class="form-grid two" id="sForm">'
    + '<div class="field"><label for="sName">Your name</label><input id="sName" value="'
    + esc(acc ? acc.name : "") + '"></div>'
    + '<div class="field"><label for="sEmail">Email</label><input id="sEmail" type="email" value="'
    + esc(acc ? acc.email : "") + '" placeholder="you@example.com"></div>'
    + '<div class="field span2"><label for="sTopic">Topic</label><select id="sTopic">'
    + ["General question", "My listing", "Search alerts", "Verification", "Report a problem", "Account"]
      .map(function (t) { return "<option>" + t + "</option>"; }).join("")
    + "</select></div>"
    + '<div class="field span2"><label for="sMsg">Message</label>'
    + '<textarea id="sMsg" rows="5" placeholder="What happened, and what do you need?"></textarea></div>'
    + '<p class="form-error span2" id="sError" role="alert" hidden></p>'
    + '<div class="span2"><button type="submit" class="btn-primary">'
    + shghIcon("mail", 16) + " Send message</button></div>"
    + "</form></div></section>";
  if (myTickets.length) {
    h += '<section aria-label="Your support messages" style="margin-top:32px">'
      + '<h2 style="font-size:20px;font-weight:900;letter-spacing:-.01em">Your messages</h2>'
      + '<div class="ticket-list">' + myTickets.map(function (m) {
        var status = m.status || ((m.replies || []).length ? "reviewed" : "open");
        return '<article class="panel ticket"><p class="ticket-title">' + esc(m.topic || "General question")
            + ' <span class="tag ' + (status === "open" ? "warn" : status === "reviewed" ? "ok" : "") + '">'
          + (status === "reviewed" ? "answered" : status) + "</span></p>"
          + '<p class="ticket-date">' + new Date(m.createdAt)
            .toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) + "</p>"
          + '<p class="ticket-msg">' + esc(m.message) + "</p>"
          + ((m.replies || []).map(function (rp) {
            return '<p class="ticket-reply"><strong>Our reply:</strong> ' + esc(rp.text) + "</p>";
          }).join("")) + "</article>";
      }).join("") + "</div></section>";
  }
  root.innerHTML = h;
  document.getElementById("sForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var email = document.getElementById("sEmail").value.trim();
    var message = document.getElementById("sMsg").value.trim();
    var err = document.getElementById("sError");
    if (!email) { err.textContent = "Enter your email so we can reply."; err.hidden = false; return; }
    if (message.length < 10) { err.textContent = "Tell us a bit more so we can help."; err.hidden = false; return; }
    var msgs = shghLoad(SHGH_SUPPORT_KEY, []);
    msgs.unshift({
      id: shghUid("s"),
      name: document.getElementById("sName").value.trim(),
      email: email,
      topic: document.getElementById("sTopic").value,
      message: message, status: "open", replies: [],
      createdAt: Date.now()
    });
    shghSave(SHGH_SUPPORT_KEY, msgs);
    shghAddNotif("Message sent to Support", "Your message is saved in this browser.", "support.html");
    document.getElementById("supportFormWrap").innerHTML =
      '<p style="margin-top:12px;display:flex;align-items:center;gap:8px;font-weight:700;color:var(--accent)">'
      + shghIcon("check", 18) + " Message received — in this test version it is saved in this browser "
      + "and any reply shows here and in the bell.</p>"
      + '<a class="btn-ghost" href="browse.html" style="margin-top:16px">Back to listings</a>';
    shghToast("Message sent. Our team will reply here in the app.");
  });
}

/* ---------------- global wiring ---------------- */
document.addEventListener("DOMContentLoaded", function () {
  /* save / unsave hearts everywhere */
  document.addEventListener("click", function (e) {
    var heart = e.target.closest ? e.target.closest("[data-save]") : null;
    if (heart) {
      var id = heart.getAttribute("data-save");
      var now = shghToggleSaved(id);
      document.querySelectorAll('[data-save="' + id + '"]').forEach(function (x) {
        x.classList.toggle("saved", now);
        x.setAttribute("aria-pressed", now ? "true" : "false");
      });
      shghToast(now ? "Kept in your saved places." : "Taken out of your saved places.");
      if (document.getElementById("savedRoot")) renderSaved();
      return;
    }
    var detailSave = e.target.closest ? e.target.closest("[data-save-detail]") : null;
    if (detailSave) {
      var did = detailSave.getAttribute("data-save-detail");
      var dnow = shghToggleSaved(did);
      detailSave.setAttribute("aria-pressed", dnow ? "true" : "false");
      var label = detailSave.querySelector("[data-save-label]");
      if (label) label.textContent = dnow ? "Saved" : "Save";
      shghToast(dnow ? "Kept in your saved places." : "Taken out of your saved places.");
      return;
    }
    var del = e.target.closest ? e.target.closest("[data-del-listing]") : null;
    if (del) {
      var delId = del.getAttribute("data-del-listing");
      var l = shghFindListing(delId);
      if (l && window.confirm('Delete "' + l.title + '"? This cannot be undone.')) {
        shghDeleteUserListing(delId);
        shghToast("Listing deleted.");
        if (document.getElementById("detailRoot")) window.location.href = "dashboard.html";
        else if (document.getElementById("browseRoot")) renderBrowse();
        else if (document.getElementById("homeRoot")) renderHome();
        else if (document.getElementById("savedRoot")) renderSaved();
      }
      return;
    }
    var toggleAlert = e.target.closest ? e.target.closest("[data-alert-toggle]") : null;
    if (toggleAlert) {
      var aid = toggleAlert.getAttribute("data-alert-toggle");
      var alert = shghAlerts().filter(function (a) { return a.id === aid; })[0];
      if (alert) {
        var next = alert.active === false;
        shghUpdateAlert(aid, { active: next });
        shghToast(next ? "Alert back on." : "Alert paused.");
        if (document.getElementById("savedRoot")) renderSaved();
      }
      return;
    }
    var delAlert = e.target.closest ? e.target.closest("[data-del-alert]") : null;
    if (delAlert) {
      shghDeleteAlert(delAlert.getAttribute("data-del-alert"));
      shghToast("Saved search deleted.");
      if (document.getElementById("savedRoot")) renderSaved();
      else if (document.getElementById("dashRoot")) renderDashboard();
    }
  });

  renderHome();
  browseInit();
  renderDetail();
  renderAgents();
  renderAgentPage();
  renderSaved();
  renderDashboard();
  renderAdmin();
  renderDiaspora();
  renderSupport();
  renderProfilePage();
  renderListForm();

  /* sign-up role preselect (?role=agent|landlord|renter) handled in auth pages */
});
