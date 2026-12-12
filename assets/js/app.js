/* StayHome GH — static test version behaviour.
   Search/filter, sign-up/log-in, listing upload, profiles, saving,
   viewing requests, alerts and notifications all run in the browser
   on localStorage. No network, no backend — everything runs in this browser. */

function esc(s) {
  return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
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

/* Downscale an uploaded image to a small JPEG data URL so it fits
   in localStorage. Returns a Promise of the data URL (or ""). */
function shghReadPhotoFile(file) {
  return new Promise(function (resolve) {
    if (!file) return resolve("");
    if (!file.type || file.type.indexOf("image/") !== 0) return resolve("");
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 1000;
        var w = img.width, h = img.height;
        if (w > max) { h = Math.round(h * max / w); w = max; }
        if (h > max) { w = Math.round(w * max / h); h = max; }
        var c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        try { resolve(c.toDataURL("image/jpeg", 0.8)); }
        catch (e) { resolve(""); }
      };
      img.onerror = function () { resolve(""); };
      img.src = reader.result;
    };
    reader.onerror = function () { resolve(""); };
    reader.readAsDataURL(file);
  });
}

function listingCard(l) {
  var a = l.agentId ? agentById(l.agentId) : null;
  var acc = shghCurrentAccount();
  var mine = !!(l.ownerEmail && acc && l.ownerEmail === acc.email);
  var badges = "";
  if (mine) badges += '<span class="badge mine">Your listing</span>';
  else if (l.sample === false) badges += '<span class="badge mine">Your listing</span>';
  else badges += '<span class="badge sample">Sample listing</span>';
  badges += '<span class="badge type">' + typeLabel(l) + '</span>';
  if (shghListingStatus(l) === "pending") badges += '<span class="badge pending">Pending approval</span>';
  if (shghListingStatus(l) === "rejected") badges += '<span class="badge rejected">Not approved</span>';
  if (shghListingVerified(l)) badges += '<span class="badge verified">Verified listing</span>';
  var size = l.type === "land" ? "Residential plot" : l.beds + " bed" + (l.beds > 1 ? "s" : "") + " · " + l.baths + " bath";
  var lister = a ? a.name : (l.ownerName || "—");
  if (shghListerVerified(l)) lister += " (verified)";
  if (mine) lister += " (you)";
  var thumb = l.img
    ? '<div class="thumb"><img src="' + l.img + '" alt="' + esc(l.title) + '" loading="lazy"></div>'
    : '<div class="thumb"><div class="thumb-ph">🏠</div></div>';
  var saved = shghIsSaved(l.id);
  return '<article class="card">'
    + '<a href="listing.html?id=' + l.id + '">' + thumb + '</a>'
    + '<div class="body"><div class="badges">' + badges + '</div>'
    + '<div class="price">' + priceOf(l) + ' <span>' + (l.priceSuffix || "") + '</span></div>'
    + '<h3><a href="listing.html?id=' + l.id + '" style="color:inherit">' + esc(l.title) + '</a></h3>'
    + '<p class="meta">' + esc(l.area) + ', ' + esc(l.city) + ' · ' + esc(l.region) + ' · ' + size + '</p>'
    + '<p class="muted small">' + esc(l.blurb) + '</p>'
    + '<div class="spacer"></div>'
    + '<div class="foot"><span class="small muted">Listed by ' + esc(lister) + '</span><a href="listing.html?id=' + l.id + '">View details</a></div>'
    + '<div class="foot" style="margin-top:6px"><button class="save-btn' + (saved ? " saved" : "") + '" type="button" data-save="' + l.id + '">' + (saved ? "♥ Saved" : "♡ Save") + '</button>'
    + (mine ? '<button class="save-btn" type="button" data-del-listing="' + l.id + '">Delete</button>' : "")
    + '</div>'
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
  var owner = p.owner || "";

  var out = shghVisibleListings().filter(function (l) {
    return shghListingMatches(l, { type: type, q: q, min: min, max: max })
      && (!agent || l.agentId === agent)
      && (!owner || l.ownerEmail === owner)
      && (!onlyVerified || shghListingVerified(l))
      && (!onlyVLister || shghListerVerified(l));
  });

  if (sort === "price-asc") out.sort(function (a, b) { return a.price - b.price; });
  if (sort === "price-desc") out.sort(function (a, b) { return b.price - a.price; });

  var grid = document.getElementById("results");
  var count = document.getElementById("resultsCount");
  var mineCount = 0;
  var acc = shghCurrentAccount();
  out.forEach(function (l) { if (l.ownerEmail && acc && l.ownerEmail === acc.email) mineCount++; });
  var countText = out.length + (out.length === 1 ? " place found" : " places found");
  if (mineCount) countText += " · includes " + mineCount + " of yours";
  else if (shghUserListings().length) countText += " · samples and your listings";
  else countText += " · all samples";
  if (agent) {
    var ag = agentById(agent);
    countText = "Places by " + (ag ? ag.name : "this lister") + " · " + countText;
  }
  if (owner) {
    var prof = shghGetProfile(owner);
    countText = "Places by " + (prof ? prof.name : owner) + " · " + countText;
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
  var l = shghFindListing(id);
  if (!l) {
    root.innerHTML = '<div class="empty"><h3>That listing was not found</h3><p>It may have been removed, or the link is wrong.</p><p><a href="browse.html">Back to browse</a></p></div>';
    return;
  }
  var a = l.agentId ? agentById(l.agentId) : null;
  var acc = shghCurrentAccount();
  var mine = !!(l.ownerEmail && acc && l.ownerEmail === acc.email);
  var status = shghListingStatus(l);
  if (status !== "approved" && !mine) {
    root.innerHTML = '<div class="empty"><h3>This listing is ' + (status === "pending" ? "waiting for approval" : "not approved") + '</h3><p>New listings are reviewed before they show to everyone. Please check back later.</p><p><a href="browse.html">Back to browse</a></p></div>';
    return;
  }
  shghRecordRecent(l.id);
  var prof = l.ownerEmail ? shghGetProfile(l.ownerEmail) : null;
  var badges = "";
  if (mine) badges += '<span class="badge mine">Your listing</span>';
  else if (l.sample === false) badges += '<span class="badge mine">Your listing</span>';
  else badges += '<span class="badge sample">Sample listing</span>';
  badges += '<span class="badge type">' + typeLabel(l) + '</span>';
  if (status === "pending") badges += '<span class="badge pending">Pending approval</span>';
  if (status === "rejected") badges += '<span class="badge rejected">Not approved</span>';
  if (shghListingVerified(l)) badges += '<span class="badge verified">Verified listing</span>';
  var size = l.type === "land" ? "Residential plot" : l.beds + " bedroom" + (l.beds > 1 ? "s" : "") + " · " + l.baths + " bathroom" + (l.baths > 1 ? "s" : "");
  var feats = (l.features || []).map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("");
  var listerName = a ? a.name : (l.ownerName || "—");
  var listerBio = a ? a.bio : (prof ? (prof.bio || "") : "");
  var listerAreas = a ? a.areas : (prof ? (prof.areas || "") : "");
  var listerVerified = shghListerVerified(l);
  var listerPhone = prof ? (prof.phone || "") : "";
  var photo = l.img
    ? '<div class="photo"><img src="' + l.img + '" alt="' + esc(l.title) + '"></div>'
    : '<div class="photo"><div class="thumb-ph" style="border-radius:14px">🏠</div></div>';
  var saved = shghIsSaved(l.id);
  var wa = "";
  if (listerPhone) {
    var digits = listerPhone.replace(/[^0-9]/g, "");
    if (digits) wa = '<p style="margin-top:10px"><a class="btn block" href="https://wa.me/' + digits + '?text=' + encodeURIComponent("Hi, I saw your listing on StayHome GH: " + l.title) + '">Chat on WhatsApp</a></p>';
  }
  root.innerHTML =
    '<div>' + photo
    + '<div class="badges" style="margin-top:14px">' + badges + '</div>'
    + '<h1>' + esc(l.title) + '</h1>'
    + '<p class="muted">' + esc(l.area) + ', ' + esc(l.city) + ' · ' + esc(l.region) + '</p>'
    + '<div class="price" style="font-size:1.6rem;margin:10px 0">' + priceOf(l) + ' <span>' + (l.priceSuffix || "") + '</span></div>'
    + '<div class="facts">'
    + '<div class="fact"><b>' + esc(l.kind) + '</b><span>Property type</span></div>'
    + '<div class="fact"><b>' + size + '</b><span>Size</span></div>'
    + '<div class="fact"><b>' + (shghListingVerified(l) ? "Verified" : "Not verified") + '</b><span>Listing check</span></div>'
    + '</div>'
    + '<h2>About this place</h2><p>' + esc(l.blurb) + '</p>'
    + (l.img && l.sample !== false ? '<p class="illus-note">Photo is an AI illustration of a sample listing, not a photo of a real home.</p>' : "")
    + (feats ? '<h2 style="margin-top:18px">What it has</h2><ul>' + feats + '</ul>' : "") + '</div>'
    + '<div class="side"><div class="panel"><h3>Listed by ' + esc(listerName) + (mine ? " (you)" : "") + '</h3>'
    + '<p class="muted small">' + esc(listerBio) + '</p>'
    + (listerAreas ? '<p class="small">Areas: ' + esc(listerAreas) + '</p>' : "")
    + '<p>' + (listerVerified ? '<span class="badge verified">Verified lister</span>' : '<span class="badge">Lister not verified</span>') + '</p>'
    + wa
    + '<p style="margin-top:10px"><a class="btn block" href="agents.html">See all agents</a></p></div>'
    + '<div class="panel"><h3>Contact the lister</h3>'
    + '<form id="cForm"><label for="cName">Your name</label><input id="cName" required value="' + esc(acc ? acc.name : "") + '">'
    + '<label for="cPhone">Phone or WhatsApp</label><input id="cPhone" required>'
    + '<label for="cMsg">Message</label><textarea id="cMsg" placeholder="Hi, I would like to view this place."></textarea>'
    + '<p style="margin-top:14px"><button class="btn block" type="submit">Send message</button></p></form>'
    + '<div class="notice info form-note" id="cDone" hidden></div></div>'
    + '<div class="panel"><h3>Request a viewing</h3>'
    + '<form id="vForm"><label for="vName">Your name</label><input id="vName" required value="' + esc(acc ? acc.name : "") + '">'
    + '<label for="vPhone">Phone or WhatsApp</label><input id="vPhone" required>'
    + '<label for="vDate">Preferred date</label><input id="vDate" type="date" required>'
    + '<label for="vTime">Preferred time</label><input id="vTime" type="time">'
    + '<label for="vMsg">Message (optional)</label><textarea id="vMsg" placeholder="Anything the lister should know?"></textarea>'
    + '<p style="margin-top:14px"><button class="btn block" type="submit">Request viewing</button></p></form>'
    + '<div class="notice info form-note" id="vDone" hidden></div></div>'
    + '<div class="panel"><button class="save-btn' + (saved ? " saved" : "") + '" type="button" data-save="' + l.id + '" style="width:100%">' + (saved ? "♥ Saved" : "♡ Save this place") + '</button>'
    + (mine ? '<p style="margin-top:10px"><button class="save-btn" type="button" data-del-listing="' + l.id + '" style="width:100%">Delete this listing</button></p>' : "")
    + '<p class="small muted" style="margin-top:10px">Saved places live in this browser. They do not follow you to another device yet.</p></div>'
    + '<div class="panel"><h3>Report this listing</h3>'
    + '<p class="small muted">Something wrong with this place? Tell us — it is reviewed in the admin area.</p>'
    + '<form id="rForm"><label for="rReason">What is wrong?</label><select id="rReason">'
    + '<option value="Wrong price or details">Wrong price or details</option>'
    + '<option value="Photos are not of this place">Photos are not of this place</option>'
    + '<option value="Looks like a scam">Looks like a scam</option>'
    + '<option value="Listing is no longer available">Listing is no longer available</option>'
    + '<option value="Other">Other</option></select>'
    + '<label for="rDetails">Details (optional)</label><textarea id="rDetails" placeholder="What did you notice?"></textarea>'
    + '<p style="margin-top:14px"><button class="btn block" type="submit">Send report</button></p></form>'
    + '<div class="notice info form-note" id="rDone" hidden></div></div>'
    + '</div>';

  var rForm = document.getElementById("rForm");
  if (rForm) rForm.addEventListener("submit", function (e) {
    e.preventDefault();
    shghAddReport({
      id: shghUid("rp"), listingId: l.id, listingTitle: l.title,
      reporterEmail: acc ? acc.email : "", reporterName: acc ? acc.name : "A visitor",
      reason: document.getElementById("rReason").value,
      details: document.getElementById("rDetails").value.trim(),
      status: "open", createdAt: Date.now()
    });
    shghAddNotif("Report sent", "Your report about " + l.title + " is saved for review.", "admin.html");
    var done = document.getElementById("rDone");
    done.textContent = "Thanks — your report is saved in this browser and will be reviewed in the admin area.";
    done.hidden = false;
    rForm.reset();
  });

  var cForm = document.getElementById("cForm");
  if (cForm) cForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var msgs = shghLoad(SHGH_MESSAGES_KEY, []);
    msgs.unshift({
      id: shghUid("m"), listingId: l.id, listingTitle: l.title,
      ownerEmail: l.ownerEmail || "", ownerName: listerName,
      name: document.getElementById("cName").value.trim(),
      phone: document.getElementById("cPhone").value.trim(),
      message: document.getElementById("cMsg").value.trim(),
      createdAt: Date.now()
    });
    shghSave(SHGH_MESSAGES_KEY, msgs);
    shghAddNotif("Message sent", "Your message about " + l.title + " is saved in this browser.", "dashboard.html");
    if (l.ownerEmail) shghAddNotif("New enquiry on " + l.title, document.getElementById("cName").value.trim() + " asked about your listing.", "dashboard.html");
    var done = document.getElementById("cDone");
    done.textContent = "Message saved in this browser. The lister will see it in their dashboard here.";
    done.hidden = false;
    cForm.reset();
    if (acc) document.getElementById("cName").value = acc.name;
  });

  var vForm = document.getElementById("vForm");
  if (vForm) vForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("vName").value.trim();
    var phone = document.getElementById("vPhone").value.trim();
    var date = document.getElementById("vDate").value;
    var time = document.getElementById("vTime").value;
    var msg = document.getElementById("vMsg").value.trim();
    shghAddViewing({
      id: shghUid("vw"), listingId: l.id, listingTitle: l.title,
      ownerEmail: l.ownerEmail || "", ownerName: listerName,
      requesterEmail: acc ? acc.email : "", requesterName: name, phone: phone,
      date: date, time: time, message: msg, createdAt: Date.now()
    });
    shghAddNotif("Viewing requested", "You asked to view " + l.title + (date ? " on " + date : "") + ".", "dashboard.html");
    if (l.ownerEmail) shghAddNotif("New viewing request", name + " wants to view " + l.title + (date ? " on " + date : "") + ".", "dashboard.html");
    var done = document.getElementById("vDone");
    done.textContent = "Viewing requested. It is saved in this browser and shows in your dashboard.";
    done.hidden = false;
    vForm.reset();
    if (acc) document.getElementById("vName").value = acc.name;
  });
}

/* --- agents page: samples + profiles created in this browser --- */
function agentCardHtml(p) {
  var isUser = !!p.email;
  var av = p.photo
    ? '<div class="avatar" style="padding:0;overflow:hidden"><img src="' + p.photo + '" alt="' + esc(p.name) + '"></div>'
    : '<div class="avatar ' + (p.colour || "") + '">' + esc(initials(p.name)) + '</div>';
  var badges = "";
  if (p.verified) badges += '<span class="badge verified">Verified lister</span> ';
  badges += isUser ? '<span class="badge mine">Your profile</span>' : '<span class="badge sample">Sample</span>';
  var profileHref = isUser ? ("agent.html?u=" + encodeURIComponent(p.email)) : ("agent.html?id=" + p.id);
  var listingsHref = isUser ? ("browse.html?owner=" + encodeURIComponent(p.email)) : ("browse.html?agent=" + p.id);
  return '<div class="agent-card">' + av + '<div class="who">'
    + '<h3>' + esc(p.name) + '</h3>'
    + '<p class="muted small">' + esc(p.roleLabel || "Agent") + ' · ' + esc(p.city || "") + (p.region ? ", " + esc(p.region) : "") + '</p>'
    + '<p>' + badges + '</p>'
    + (p.bio ? '<p class="small">' + esc(p.bio) + '</p>' : "")
    + (p.areas ? '<p class="small muted">Areas: ' + esc(p.areas) + '</p>' : "")
    + (p.phone ? '<p class="small muted">Phone: ' + esc(p.phone) + '</p>' : "")
    + '<p><a href="' + profileHref + '">View profile</a> · <a href="' + listingsHref + '">View listings</a></p>'
    + '</div></div>';
}
function renderAgents() {
  var grid = document.getElementById("agentGrid");
  if (!grid) return;
  var acc = shghCurrentAccount();
  var items = AGENTS.map(function (a) {
    return { id: a.id, name: a.name, roleLabel: "Agent", city: a.city, region: a.region, bio: a.bio, areas: a.areas, phone: "", photo: "", colour: a.colour || "", verified: a.verified, email: "" };
  });
  shghAllUserProfiles().forEach(function (pr) {
    items.push({
      email: pr.email, name: pr.name, roleLabel: pr.role === "landlord" ? "Landlord" : "Agent",
      city: pr.city || "", region: pr.region || "", bio: pr.bio || "", areas: pr.areas || "",
      phone: pr.phone || "", photo: pr.photo || "", colour: pr.colour || "", verified: !!pr.verified
    });
  });
  grid.innerHTML = items.map(agentCardHtml).join("");
  var acc2 = shghCurrentAccount();
  var note = document.getElementById("agentNote");
  if (note) {
    if (acc2) {
      var has = !!shghGetProfile(acc2.email);
      note.innerHTML = has
        ? 'Your profile is live in this browser. <a href="profile.html">Edit your profile</a> · <a href="dashboard.html">Go to your dashboard</a>'
        : 'You are signed in as ' + esc(acc2.name) + '. <a href="profile.html">Create your agent profile</a> — it will show here in this browser.';
    } else {
      note.innerHTML = 'Are you an agent or landlord? <a href="signup.html?role=agent">Create an account</a>, then create your profile — it shows here in this browser.';
    }
  }
}

/* --- public agent profile page --- */
function renderAgentPage() {
  var root = document.getElementById("agentRoot");
  if (!root) return;
  var p = params();
  var prof = null;
  var listings = [];
  var isUser = false;
  if (p.u) {
    prof = shghGetProfile(p.u);
    if (prof) {
      isUser = true;
      listings = allListings().filter(function (l) { return l.ownerEmail === prof.email; });
    }
  } else if (p.id) {
    var a = agentById(p.id);
    if (a) {
      prof = { name: a.name, role: "agent", bio: a.bio, areas: a.areas, phone: "", city: a.city, region: a.region, photo: "", colour: a.colour || "", verified: a.verified, email: "" };
      listings = allListings().filter(function (l) { return l.agentId === a.id; });
    }
  }
  if (!prof) {
    root.innerHTML = '<div class="empty"><h3>That profile was not found</h3><p>It may have been removed, or the link is wrong.</p><p><a href="agents.html">Back to agents</a></p></div>';
    return;
  }
  var acc = shghCurrentAccount();
  var mine = !!(prof.email && acc && prof.email === acc.email);
  var av = prof.photo
    ? '<div class="avatar" style="padding:0;overflow:hidden;width:84px;height:84px;font-size:1.8rem"><img src="' + prof.photo + '" alt="' + esc(prof.name) + '"></div>'
    : '<div class="avatar ' + (prof.colour || "") + '" style="width:84px;height:84px;font-size:1.8rem">' + esc(initials(prof.name)) + '</div>';
  var badges = "";
  if (prof.verified) badges += '<span class="badge verified">Verified lister</span> ';
  badges += isUser ? (mine ? '<span class="badge mine">Your profile</span>' : '<span class="badge type">Agent profile</span>') : '<span class="badge sample">Sample</span>';
  var wa = "";
  if (prof.phone) {
    var digits = prof.phone.replace(/[^0-9]/g, "");
    if (digits) wa = '<p style="margin-top:10px"><a class="btn" href="https://wa.me/' + digits + '">Chat on WhatsApp</a></p>';
  }
  root.innerHTML =
    '<div class="agent-card" style="margin-bottom:22px">' + av + '<div class="who">'
    + '<h1 style="font-size:1.6rem">' + esc(prof.name) + '</h1>'
    + '<p class="muted">' + esc(prof.role === "landlord" ? "Landlord" : "Agent") + ' · ' + esc(prof.city || "") + (prof.region ? ", " + esc(prof.region) : "") + '</p>'
    + '<p>' + badges + '</p>'
    + (prof.bio ? '<p>' + esc(prof.bio) + '</p>' : "")
    + (prof.areas ? '<p class="small muted">Areas: ' + esc(prof.areas) + '</p>' : "")
    + (prof.phone ? '<p class="small muted">Phone: ' + esc(prof.phone) + '</p>' : "")
    + wa
    + (mine ? '<p style="margin-top:10px"><a class="btn ghost" href="profile.html">Edit your profile</a></p>' : "")
    + '</div></div>'
    + '<div class="section-head"><h2>Listings by ' + esc(prof.name.split(" ")[0]) + '</h2></div>'
    + (listings.length
      ? '<div class="grid">' + listings.map(listingCard).join("") + '</div>'
      : '<div class="empty"><h3>No listings yet</h3><p>' + esc(prof.name.split(" ")[0]) + ' has not listed a place in this browser yet.</p></div>');
}

/* --- my profile editor --- */
function renderProfileForm() {
  var form = document.getElementById("profileForm");
  if (!form) return;
  var acc = shghCurrentAccount();
  var gate = document.getElementById("profileGate");
  var wrap = document.getElementById("profileWrap");
  if (!acc) {
    if (gate) gate.hidden = false;
    if (wrap) wrap.hidden = true;
    return;
  }
  if (gate) gate.hidden = true;
  if (wrap) wrap.hidden = false;
  var pr = shghGetProfile(acc.email) || {};
  var set = function (id, v) { var el = document.getElementById(id); if (el) el.value = v || ""; };
  set("pfName", pr.name || acc.name);
  set("pfBio", pr.bio || "");
  set("pfAreas", pr.areas || "");
  set("pfPhone", pr.phone || "");
  set("pfCity", pr.city || "");
  set("pfRegion", pr.region || "");
  var roleNote = document.getElementById("pfRoleNote");
  if (roleNote) roleNote.textContent = "Signed in as " + acc.name + " (" + (acc.role === "landlord" ? "Landlord" : acc.role === "agent" ? "Agent" : "Renter") + ").";
  var prev = document.getElementById("pfPreview");
  if (prev) {
    prev.innerHTML = pr.photo
      ? '<img src="' + pr.photo + '" alt="Profile photo" style="width:84px;height:84px;border-radius:50%;object-fit:cover">'
      : '<div class="avatar ' + (pr.colour || shghColourFor(acc.email)) + '" style="width:84px;height:84px;font-size:1.8rem">' + esc(initials(pr.name || acc.name)) + '</div>';
  }
  var setup = document.getElementById("profileSetup");
  if (setup && params().setup) setup.hidden = false;
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    var file = document.getElementById("pfPhoto").files[0];
    var photo = pr.photo || "";
    if (file) {
      try { photo = await shghReadPhotoFile(file); } catch (err) { photo = pr.photo || ""; }
    }
    var profile = {
      email: acc.email,
      name: document.getElementById("pfName").value.trim() || acc.name,
      role: acc.role,
      bio: document.getElementById("pfBio").value.trim(),
      areas: document.getElementById("pfAreas").value.trim(),
      phone: document.getElementById("pfPhone").value.trim(),
      city: document.getElementById("pfCity").value.trim(),
      region: document.getElementById("pfRegion").value.trim(),
      photo: photo,
      colour: pr.colour || shghColourFor(acc.email),
      verified: !!pr.verified,
      verificationStatus: pr.verificationStatus || "none",
      updatedAt: Date.now()
    };
    shghSaveProfile(acc.email, profile);
    shghAddNotif("Your profile is live", "Your " + (acc.role === "landlord" ? "landlord" : "agent") + " profile now shows on the Agents page.", "agent.html?u=" + encodeURIComponent(acc.email));
    window.location.href = "agent.html?u=" + encodeURIComponent(acc.email);
  });

  /* delete account — type DELETE to confirm */
  var delBtn = document.getElementById("delBtn");
  if (delBtn) delBtn.addEventListener("click", function () {
    var input = document.getElementById("delInput");
    var err = document.getElementById("delError");
    if (!input || input.value.trim().toUpperCase() !== "DELETE") {
      if (err) { err.textContent = "Type DELETE in the box above to confirm."; err.hidden = false; }
      return;
    }
    if (!window.confirm("Delete your account for good? Your profile, listings, saved places, alerts and messages in this browser will all be gone.")) return;
    shghDeleteAccount(acc.email);
    window.location.href = "index.html";
  });
}

/* --- dashboard --- */
function renderDashboard() {
  var root = document.getElementById("dashRoot");
  if (!root) return;
  var acc = shghCurrentAccount();
  if (!acc) {
    root.innerHTML = '<div class="empty"><h3>Sign in to see your dashboard</h3><p>Your places, saved homes, viewing requests and alerts live here — in this browser.</p><p><a class="btn" href="login.html">Log in</a> &nbsp; <a class="btn ghost" href="signup.html">Sign up</a></p></div>';
    return;
  }
  var email = acc.email;
  var role = acc.role || "renter";
  var myListings = shghUserListings().filter(function (l) { return l.ownerEmail === email; });
  var received = shghViewings().filter(function (v) { return v.ownerEmail === email; });
  var sent = shghViewings().filter(function (v) { return v.requesterEmail === email; });
  var saved = allListings().filter(function (l) { return shghIsSaved(l.id); });
  shghSeedAlertsFor(email);
  var alerts = shghAlerts();
  var prof = shghGetProfile(email);

  var h = '<div class="section-head"><p class="eyebrow">Dashboard</p><h2>Welcome back, ' + esc(acc.name.split(" ")[0]) + '</h2>'
    + '<p>' + (role === "agent" ? "Agent" : role === "landlord" ? "Landlord" : "Renter") + ' · ' + esc(email) + ' · everything below is saved in this browser.</p>'
    + '<p style="margin-top:10px"><a class="btn ghost" href="admin.html">Admin dashboard</a> &nbsp; <a class="btn ghost" href="profile.html">My profile</a></p></div>';

  if (role === "landlord" || role === "agent") {
    h += '<div class="dash-sec"><h3>My places (' + myListings.length + ')</h3>';
    if (myListings.length) {
      myListings.forEach(function (l) {
        var st = shghListingStatus(l);
        var stBadge = st === "approved" ? '<span class="badge verified">Approved</span>' : st === "pending" ? '<span class="badge pending">Pending approval</span>' : '<span class="badge rejected">Not approved</span>';
        h += '<div class="dash-row"><span><strong>' + esc(l.title) + '</strong> ' + stBadge + '<br><span class="small muted">' + priceOf(l) + ' ' + (l.priceSuffix || "") + ' · ' + esc(l.area) + ', ' + esc(l.city) + '</span></span>'
          + '<span><a class="btn small ghost" href="listing.html?id=' + l.id + '">View</a> '
          + '<button class="btn small" type="button" data-del-listing="' + l.id + '">Delete</button></span></div>';
      });
    } else {
      h += '<p class="muted">You have not listed a place yet.</p>';
    }
    h += '<p style="margin-top:12px"><a class="btn" href="list-property.html">List a property</a></p></div>';

    h += '<div class="dash-sec"><h3>Viewing requests received (' + received.length + ')</h3>';
    if (received.length) {
      received.forEach(function (v) {
        h += '<div class="dash-row"><span><strong>' + esc(v.requesterName) + '</strong> · ' + esc(v.phone || "") + '<br><span class="small muted">' + esc(v.listingTitle) + ' · ' + esc(v.date || "no date") + (v.time ? " " + esc(v.time) : "") + (v.message ? ' · "' + esc(v.message) + '"' : "") + '</span></span>'
          + '<span><a class="btn small ghost" href="listing.html?id=' + v.listingId + '">View listing</a></span></div>';
      });
    } else {
      h += '<p class="muted">Nobody has asked to view your places yet.</p>';
    }
    h += '</div>';

    h += '<div class="dash-sec"><h3>My profile</h3>';
    if (prof) {
      h += '<p><strong>' + esc(prof.name) + '</strong> · ' + esc(prof.city || "") + (prof.areas ? '<br><span class="small muted">Areas: ' + esc(prof.areas) + '</span>' : "") + (prof.phone ? '<br><span class="small muted">Phone: ' + esc(prof.phone) + '</span>' : "") + '</p>'
        + '<p style="margin-top:10px"><a class="btn ghost" href="profile.html">Edit your profile</a> &nbsp; <a class="btn ghost" href="agent.html?u=' + encodeURIComponent(email) + '">View public profile</a></p>';
    } else {
      h += '<p class="muted">You have not created your profile yet.</p><p style="margin-top:10px"><a class="btn" href="profile.html">Create your profile</a></p>';
    }
    h += '</div>';

    /* Get verified — 5-item checklist, no ID photos */
    var verif = shghGetVerification(email);
    var vStatus = (prof && prof.verificationStatus) || (verif ? verif.status : "none");
    h += '<div class="dash-sec"><h3>Get verified</h3>';
    if (prof && prof.verified) {
      h += '<p><span class="badge verified">Verified lister</span></p><p class="muted" style="margin-top:8px">Your profile is verified. The badge shows on your listings and your public profile.</p>';
    } else if (vStatus === "pending") {
      h += '<p><span class="badge pending">Verification pending</span></p><p class="muted" style="margin-top:8px">Your checklist was sent for review. An admin reviews it in this browser — check the bell for the answer.</p>';
    } else {
      if (vStatus === "rejected") h += '<p><span class="badge rejected">Not approved</span></p><p class="muted" style="margin-top:8px">Your last verification was not approved. You can check the list and try again.</p>';
      if (!prof) {
        h += '<p class="muted">Create your profile first, then come back here.</p><p style="margin-top:10px"><a class="btn" href="profile.html">Create your profile</a></p>';
      } else {
        h += '<p class="muted">Tick all five — no ID photos needed. An admin reviews it in this browser.</p>'
          + '<form id="verifForm"><div class="vcheck">'
          + SHGH_VERIF_ITEMS.map(function (item, i) {
            return '<label><input type="checkbox" class="verif-item" value="' + i + '"><span>' + esc(item) + '</span></label>';
          }).join("")
          + '</div><p style="margin-top:12px"><button class="btn" type="submit">Send for review</button></p></form>'
          + '<div class="notice info form-note" id="verifDone" hidden></div>';
      }
    }
    h += '</div>';
  }

  if (sent.length) {
    h += '<div class="dash-sec"><h3>Viewing requests you sent (' + sent.length + ')</h3>';
    sent.forEach(function (v) {
      h += '<div class="dash-row"><span><strong>' + esc(v.listingTitle) + '</strong><br><span class="small muted">' + esc(v.date || "no date") + (v.time ? " " + esc(v.time) : "") + ' · to ' + esc(v.ownerName || "the lister") + '</span></span>'
        + '<span><a class="btn small ghost" href="listing.html?id=' + v.listingId + '">View listing</a></span></div>';
    });
    h += '</div>';
  }

  h += '<div class="dash-sec"><h3>Saved places (' + saved.length + ')</h3>';
  if (saved.length) {
    h += '<div class="grid">' + saved.map(listingCard).join("") + '</div>';
  } else {
    h += '<p class="muted">Nothing saved yet. Tap the heart on any place to keep it here.</p><p style="margin-top:10px"><a class="btn ghost" href="browse.html">Browse places</a></p>';
  }
  h += '</div>';

  if (role === "renter" || alerts.length) {
    h += '<div class="dash-sec"><h3>Search alerts (' + alerts.length + ')</h3>';
    if (alerts.length) {
      alerts.forEach(function (a) {
        h += '<div class="dash-row"><span><strong>' + esc(shghAlertLabel(a)) + '</strong><br><span class="small muted">' + shghCountForAlert(a) + ' matching place(s) right now</span></span>'
          + '<span><a class="btn small ghost" href="browse.html?q=' + encodeURIComponent(a.q || "") + '&type=' + (a.type || "all") + (a.min ? "&min=" + a.min : "") + (a.max ? "&max=" + a.max : "") + '">View matches</a> '
          + '<button class="btn small" type="button" data-del-alert="' + a.id + '">Delete</button></span></div>';
      });
    } else {
      h += '<p class="muted">No alerts yet. Save a search from the Browse page and new matches will show here.</p><p style="margin-top:10px"><a class="btn ghost" href="browse.html">Browse places</a></p>';
    }
    h += '</div>';
  }

  /* support messages you sent, with any replies */
  var mySupport = shghLoad(SHGH_SUPPORT_KEY, []).filter(function (m) { return (m.email || "").toLowerCase() === email.toLowerCase(); });
  if (mySupport.length) {
    h += '<div class="dash-sec"><h3>Your support messages (' + mySupport.length + ')</h3>';
    mySupport.forEach(function (m) {
      h += '<div class="dash-row"><span><strong>' + esc(m.message.slice(0, 80)) + (m.message.length > 80 ? "…" : "") + '</strong><br><span class="small muted">' + shghTimeAgo(m.createdAt) + '</span>'
        + ((m.replies || []).map(function (rp) {
          return '<br><span class="small"><strong>Support:</strong> ' + esc(rp.text) + ' <span class="muted">(' + shghTimeAgo(rp.createdAt) + ')</span></span>';
        }).join(""))
        + '</span><span><a class="btn small ghost" href="support.html">Support</a></span></div>';
    });
    h += '</div>';
  }

  /* recently viewed */
  var recentIds = shghRecentIds();
  var recentListings = recentIds.map(function (id) { return shghFindListing(id); }).filter(function (l) { return l; });
  if (recentListings.length) {
    h += '<div class="dash-sec"><h3>Recently viewed (' + recentListings.length + ')</h3><div class="grid">' + recentListings.map(listingCard).join("") + '</div>'
      + '<p style="margin-top:12px"><button class="btn ghost small" type="button" id="clearRecentBtn">Clear recently viewed</button></p></div>';
  }
  root.innerHTML = h;

  /* verification form submit */
  var vf = document.getElementById("verifForm");
  if (vf) vf.addEventListener("submit", function (e) {
    e.preventDefault();
    var checked = vf.querySelectorAll(".verif-item:checked").length;
    var done = document.getElementById("verifDone");
    if (checked < SHGH_VERIF_ITEMS.length) {
      if (done) { done.textContent = "Please tick all five items before sending."; done.hidden = false; }
      return;
    }
    var items = SHGH_VERIF_ITEMS.slice();
    shghSaveVerification(email, { email: email, name: acc.name, items: items, status: "pending", submittedAt: Date.now() });
    var pr2 = shghGetProfile(email) || { email: email, name: acc.name, role: role };
    pr2.verificationStatus = "pending";
    shghSaveProfile(email, pr2);
    shghAddNotif("Verification sent", "Your checklist is waiting for review.", "dashboard.html");
    renderDashboard();
  });

  /* clear recently viewed (dashboard) */
  var crb = document.getElementById("clearRecentBtn");
  if (crb) crb.addEventListener("click", function () {
    shghClearRecent();
    renderDashboard();
  });
}

/* --- saved page --- */
function renderSaved() {
  var grid = document.getElementById("savedGrid");
  if (!grid) return;
  var saved = allListings().filter(function (l) { return shghIsSaved(l.id); });
  var count = document.getElementById("savedCount");
  if (count) count.textContent = saved.length + (saved.length === 1 ? " place saved" : " places saved") + " in this browser";
  grid.innerHTML = saved.length
    ? saved.map(listingCard).join("")
    : '<div class="empty"><h3>Nothing saved yet</h3><p>Tap the heart on any place to keep it here.</p><p><a href="browse.html">Browse places</a></p></div>';
}

/* --- list-a-property form --- */
function wireListForm() {
  var form = document.getElementById("lpForm");
  if (!form) return;
  var acc = shghCurrentAccount();
  var gate = document.getElementById("lpGate");
  if (!acc) {
    if (gate) gate.hidden = false;
    var btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    return;
  }
  if (gate) gate.hidden = true;
  var typeSel = document.getElementById("lpType");
  var bedsRow = document.getElementById("lpBedsRow");
  var syncType = function () {
    if (bedsRow) bedsRow.style.display = typeSel.value === "land" ? "none" : "";
  };
  if (typeSel) { typeSel.addEventListener("change", syncType); syncType(); }
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    var title = document.getElementById("lpTitle").value.trim();
    var type = typeSel.value;
    var area = document.getElementById("lpArea").value.trim();
    var city = document.getElementById("lpCity").value.trim();
    var region = document.getElementById("lpRegion").value.trim();
    var price = parseFloat(document.getElementById("lpPrice").value);
    var beds = type === "land" ? 0 : parseInt(document.getElementById("lpBeds").value, 10);
    var baths = type === "land" ? 0 : parseInt(document.getElementById("lpBaths").value, 10);
    var desc = document.getElementById("lpDesc").value.trim();
    var err = document.getElementById("lpError");
    if (!title || !area || !city || isNaN(price) || price < 0) {
      if (err) { err.textContent = "Please fill in the title, area, city and a valid price."; err.hidden = false; }
      return;
    }
    var img = "";
    var file = document.getElementById("lpPhoto").files[0];
    if (file) {
      try { img = await shghReadPhotoFile(file); } catch (err2) { img = ""; }
    }
    if (!img) {
      var pick = document.querySelector('input[name="lpPick"]:checked');
      if (pick) img = pick.value;
    }
    var kind = type === "land" ? "Land" : (beds <= 1 ? "Apartment" : "House");
    var listing = {
      id: shghUid("u"),
      title: title,
      type: type,
      kind: kind,
      area: area,
      city: city,
      region: region,
      price: price,
      priceText: shghFormatPrice(price),
      priceSuffix: type === "rent" ? "/month" : "",
      beds: beds || 0,
      baths: baths || 0,
      img: img,
      verified: false,
      status: "pending",
      sample: false,
      mine: true,
      agentId: "",
      ownerEmail: acc.email,
      ownerName: acc.name,
      blurb: desc || title,
      features: [],
      createdAt: Date.now()
    };
    try {
      shghAddUserListing(listing);
    } catch (err3) {
      if (err) { err.textContent = "This browser could not save the listing (storage is full). Try a smaller photo or pick a sample photo."; err.hidden = false; }
      return;
    }
    shghAddNotif("Listing sent for approval", title + " is waiting for review and will show in Browse once approved.", "dashboard.html");
    window.location.href = "dashboard.html";
  });
}

/* --- admin dashboard (test version: anyone signed in is admin) --- */
function renderAdmin() {
  var root = document.getElementById("adminRoot");
  if (!root) return;
  var acc = shghCurrentAccount();
  if (!acc) {
    root.innerHTML = '<div class="empty"><h3>Sign in to open the admin area</h3><p>The admin area is for testing — anyone signed in on this browser can open it.</p><p><a class="btn" href="login.html">Log in</a> &nbsp; <a class="btn ghost" href="signup.html">Sign up</a></p></div>';
    return;
  }
  var userListings = shghUserListings();
  var pending = userListings.filter(function (l) { return shghListingStatus(l) === "pending"; });
  var approved = userListings.filter(function (l) { return shghListingStatus(l) === "approved"; });
  var rejected = userListings.filter(function (l) { return shghListingStatus(l) === "rejected"; });
  var reports = shghReports();
  var openReports = reports.filter(function (r) { return r.status !== "resolved"; });
  var doneReports = reports.filter(function (r) { return r.status === "resolved"; });
  var support = shghLoad(SHGH_SUPPORT_KEY, []);
  var verifs = shghVerifications();
  var pendingVerifs = Object.keys(verifs).map(function (k) { return verifs[k]; }).filter(function (v) { return v.status === "pending"; });

  var h = '<div class="section-head"><p class="eyebrow">Admin</p><h2>Admin dashboard</h2>'
    + '<p>Signed in as ' + esc(acc.name) + ' (' + esc(acc.email) + ').</p>'
    + '<p class="notice info">You are the admin here because you are signed in. In this test version there is no separate admin password — anyone signed in on this browser can open this page. A real admin role comes with the database version.</p></div>';

  h += '<div class="dash-sec"><h3>Listings waiting for approval (' + pending.length + ')</h3>';
  if (pending.length) {
    pending.forEach(function (l) {
      h += '<div class="dash-row"><span><strong>' + esc(l.title) + '</strong><br><span class="small muted">' + priceOf(l) + ' ' + (l.priceSuffix || "") + ' · ' + esc(l.area) + ', ' + esc(l.city) + ' · by ' + esc(l.ownerName || l.ownerEmail || "") + '</span></span>'
        + '<span><a class="btn small ghost" href="listing.html?id=' + l.id + '">View</a> '
        + '<button class="btn small" type="button" data-approve-listing="' + l.id + '">Approve</button> '
        + '<button class="btn small" type="button" data-reject-listing="' + l.id + '">Reject</button></span></div>';
    });
  } else {
    h += '<p class="muted">Nothing waiting. New listings from this browser appear here first.</p>';
  }
  h += '<p class="small muted" style="margin-top:10px">Approved: ' + approved.length + ' · Not approved: ' + rejected.length + ' · The 5 sample listings are always approved.</p></div>';

  h += '<div class="dash-sec"><h3>Verification requests (' + pendingVerifs.length + ' waiting)</h3>';
  if (pendingVerifs.length) {
    pendingVerifs.forEach(function (v) {
      h += '<div class="dash-row"><span><strong>' + esc(v.name) + '</strong> · ' + esc(v.email) + '<br><span class="small muted">Sent ' + shghTimeAgo(v.submittedAt) + '</span><br>'
        + (v.items || []).map(function (it) { return '<span class="small">✓ ' + esc(it) + '</span>'; }).join("<br>")
        + '</span><span><a class="btn small ghost" href="agent.html?u=' + encodeURIComponent(v.email) + '">Profile</a> '
        + '<button class="btn small" type="button" data-approve-verif="' + esc(v.email) + '">Approve</button> '
        + '<button class="btn small" type="button" data-reject-verif="' + esc(v.email) + '">Reject</button></span></div>';
    });
  } else {
    h += '<p class="muted">No verification requests waiting.</p>';
  }
  h += '</div>';

  h += '<div class="dash-sec"><h3>Reports (' + openReports.length + ' open)</h3>';
  if (openReports.length) {
    openReports.forEach(function (r) {
      h += '<div class="dash-row"><span><strong>' + esc(r.listingTitle) + '</strong> — ' + esc(r.reason) + '<br><span class="small muted">By ' + esc(r.reporterName || "A visitor") + (r.reporterEmail ? " (" + esc(r.reporterEmail) + ")" : "") + ' · ' + shghTimeAgo(r.createdAt) + (r.details ? ' · "' + esc(r.details) + '"' : "") + '</span></span>'
        + '<span><a class="btn small ghost" href="listing.html?id=' + r.listingId + '">View listing</a> '
        + '<button class="btn small" type="button" data-resolve-report="' + r.id + '">Resolve</button></span></div>';
    });
  } else {
    h += '<p class="muted">No open reports.</p>';
  }
  if (doneReports.length) h += '<p class="small muted" style="margin-top:10px">' + doneReports.length + ' report(s) resolved.</p>';
  h += '</div>';

  h += '<div class="dash-sec"><h3>Support messages (' + support.length + ')</h3>';
  if (support.length) {
    support.forEach(function (m) {
      h += '<div class="dash-row"><span><strong>' + esc(m.name) + '</strong> · ' + esc(m.email) + '<br><span class="small muted">' + esc(m.message) + ' · ' + shghTimeAgo(m.createdAt) + '</span>'
        + ((m.replies || []).map(function (rp) {
          return '<br><span class="small"><strong>You replied:</strong> ' + esc(rp.text) + ' <span class="muted">(' + shghTimeAgo(rp.createdAt) + ')</span></span>';
        }).join(""))
        + '</span></div>'
        + '<form class="reply-form" data-support-id="' + m.id + '" style="margin:0 0 14px"><label for="rp-' + m.id + '">Reply to ' + esc(m.name) + '</label><textarea id="rp-' + m.id + '" required placeholder="Write your reply…"></textarea><p style="margin-top:8px"><button class="btn small" type="submit">Send reply</button></p></form>';
    });
  } else {
    h += '<p class="muted">No support messages yet.</p>';
  }
  h += '</div>';

  h += '<div class="dash-sec"><h3>Test data</h3>'
    + '<p class="muted">The 5 sample listings and 5 sample agents are built into the site and always show. These buttons only touch things created in this browser.</p>'
    + '<p style="margin-top:10px"><button class="btn" type="button" id="restoreSamplesBtn">Restore samples</button> &nbsp; <button class="btn ghost" type="button" id="clearDataBtn">Clear all locally created data</button></p>'
    + '<div class="notice info form-note" id="testDataNote" hidden></div></div>';

  root.innerHTML = h;

  if (!root.dataset.wired) {
    root.dataset.wired = "1";
    root.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("[data-approve-listing],[data-reject-listing],[data-resolve-report],[data-approve-verif],[data-reject-verif]") : null;
      if (!t) return;
      var id = t.getAttribute("data-approve-listing") || t.getAttribute("data-reject-listing");
      if (id) {
        var approve = !!t.getAttribute("data-approve-listing");
        var arr = shghUserListings();
        var found = null;
        arr.forEach(function (l) { if (l.id === id) { l.status = approve ? "approved" : "rejected"; found = l; } });
        shghSaveUserListings(arr);
        if (found) {
          shghAddNotif(approve ? "Your listing is live" : "Your listing was not approved", found.title + (approve ? " now shows in Browse." : " was not approved by an admin."), approve ? "listing.html?id=" + found.id : "dashboard.html");
          if (approve) shghNotifyAlertMatches(found);
        }
        renderAdmin();
        return;
      }
      var rid = t.getAttribute("data-resolve-report");
      if (rid) { shghResolveReport(rid); renderAdmin(); return; }
      var vemail = t.getAttribute("data-approve-verif") || t.getAttribute("data-reject-verif");
      if (vemail) {
        var ok = !!t.getAttribute("data-approve-verif");
        var ver = shghGetVerification(vemail);
        if (ver) { ver.status = ok ? "approved" : "rejected"; shghSaveVerification(vemail, ver); }
        var pr = shghGetProfile(vemail);
        if (pr) { pr.verified = ok; pr.verificationStatus = ok ? "approved" : "rejected"; shghSaveProfile(vemail, pr); }
        shghAddNotif(ok ? "You are verified" : "Verification not approved", ok ? "Your profile now shows the Verified badge." : "Your verification was not approved. You can try again from your dashboard.", "dashboard.html");
        renderAdmin();
      }
    });
    root.addEventListener("submit", function (e) {
      var f = e.target.closest ? e.target.closest(".reply-form") : null;
      if (!f) return;
      e.preventDefault();
      var mid = f.getAttribute("data-support-id");
      var ta = f.querySelector("textarea");
      var text = ta.value.trim();
      if (!text) return;
      var msgs = shghLoad(SHGH_SUPPORT_KEY, []);
      msgs.forEach(function (m) {
        if (m.id === mid) {
          m.replies = m.replies || [];
          m.replies.push({ text: text, createdAt: Date.now() });
        }
      });
      shghSave(SHGH_SUPPORT_KEY, msgs);
      shghAddNotif("Support replied", "Support answered your message: \"" + text.slice(0, 80) + (text.length > 80 ? "…" : "") + "\"", "dashboard.html");
      renderAdmin();
    });
  }

  var rs = document.getElementById("restoreSamplesBtn");
  if (rs) rs.addEventListener("click", function () {
    shghClearLocalData();
    shghSeedNotifs();
    shghRenderBell();
    var note = document.getElementById("testDataNote");
    if (note) { note.textContent = "Done — everything created in this browser was cleared. The 5 sample listings and 5 sample agents are back to how they started."; note.hidden = false; }
    renderAdmin();
  });
  var cd = document.getElementById("clearDataBtn");
  if (cd) cd.addEventListener("click", function () {
    if (!window.confirm("Clear everything created in this browser — your listings, profiles, saved places, viewings, alerts, messages, reports and notifications? Your account stays signed in.")) return;
    shghClearLocalData();
    shghRenderBell();
    var note = document.getElementById("testDataNote");
    if (note) { note.textContent = "Done — everything created in this browser was cleared."; note.hidden = false; }
    renderAdmin();
  });
}

/* --- diaspora details (landlords abroad) --- */
function renderDiaspora() {
  var wrap = document.getElementById("diasporaWrap");
  if (!wrap) return;
  var acc = shghCurrentAccount();
  var gate = document.getElementById("diasporaGate");
  var formWrap = document.getElementById("diasporaFormWrap");
  var renterNote = document.getElementById("diasporaRenter");
  if (!acc) {
    if (gate) gate.hidden = false;
    if (formWrap) formWrap.hidden = true;
    if (renterNote) renterNote.hidden = true;
    return;
  }
  if (acc.role === "renter") {
    if (gate) gate.hidden = true;
    if (formWrap) formWrap.hidden = true;
    if (renterNote) renterNote.hidden = false;
    return;
  }
  if (gate) gate.hidden = true;
  if (renterNote) renterNote.hidden = true;
  if (formWrap) formWrap.hidden = false;
  var d = shghGetDiaspora(acc.email) || {};
  var set = function (id, v) { var el = document.getElementById(id); if (el) el.value = v || ""; };
  set("dpCountry", d.country || "");
  set("dpPhone", d.phone || "");
  set("dpContact", d.contact || "");
  set("dpContactPhone", d.contactPhone || "");
  set("dpNotes", d.notes || "");
  var saved = document.getElementById("diasporaSaved");
  if (saved) {
    if (d.country) {
      saved.innerHTML = '<div class="notice info"><strong>Your diaspora details are saved in this browser.</strong><br>Living in: ' + esc(d.country) + '<br>Phone / WhatsApp: ' + esc(d.phone || "—") + '<br>Local contact: ' + esc(d.contact || "—") + (d.contactPhone ? " (" + esc(d.contactPhone) + ")" : "") + '<br><a href="list-property.html">List a property from abroad</a> · <a href="dashboard.html">Go to your dashboard</a></div>';
      saved.hidden = false;
    } else {
      saved.hidden = true;
    }
  }
  var form = document.getElementById("diasporaForm");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    shghSaveDiaspora(acc.email, {
      email: acc.email,
      country: document.getElementById("dpCountry").value.trim(),
      phone: document.getElementById("dpPhone").value.trim(),
      contact: document.getElementById("dpContact").value.trim(),
      contactPhone: document.getElementById("dpContactPhone").value.trim(),
      notes: document.getElementById("dpNotes").value.trim(),
      updatedAt: Date.now()
    });
    shghAddNotif("Diaspora details saved", "Your details for managing property from abroad are saved in this browser.", "diaspora.html");
    renderDiaspora();
  });
}

/* --- recently viewed row on the homepage --- */
function renderRecentRow() {
  var sec = document.getElementById("recentSec");
  var row = document.getElementById("recentRow");
  if (!sec || !row) return;
  var ids = shghRecentIds();
  var items = ids.map(function (id) { return shghFindListing(id); }).filter(function (l) { return l; });
  if (!items.length) { sec.hidden = true; return; }
  sec.hidden = false;
  row.innerHTML = items.map(listingCard).join("");
  var btn = document.getElementById("clearRecentBtn");
  if (btn) btn.addEventListener("click", function () {
    shghClearRecent();
    renderRecentRow();
  });
}

document.addEventListener("DOMContentLoaded", function () {
  renderHeaderAuth();
  shghInitBell();
  shghInitNavAuth();

  var btn = document.getElementById("menuBtn");
  var nav = document.getElementById("mainNav");
  if (btn && nav) btn.addEventListener("click", function () { nav.classList.toggle("open"); });

  /* save / unsave hearts (delegated, works on every page) */
  document.addEventListener("click", function (e) {
    var saveBtn = e.target.closest ? e.target.closest("[data-save]") : null;
    if (saveBtn) {
      var id = saveBtn.getAttribute("data-save");
      var now = shghToggleSaved(id);
      document.querySelectorAll('[data-save="' + id + '"]').forEach(function (x) {
        x.classList.toggle("saved", now);
        x.innerHTML = now ? "♥ Saved" : "♡ Save";
        if (x.classList.contains("save-btn") && x.closest(".panel")) x.innerHTML = now ? "♥ Saved" : "♡ Save this place";
      });
      if (document.getElementById("savedGrid")) renderSaved();
      return;
    }
    var delBtn = e.target.closest ? e.target.closest("[data-del-listing]") : null;
    if (delBtn) {
      var delId = delBtn.getAttribute("data-del-listing");
      var l = shghFindListing(delId);
      if (l && window.confirm("Delete \"" + l.title + "\"? This cannot be undone.")) {
        shghDeleteUserListing(delId);
        shghAddNotif("Listing deleted", l.title + " was removed.", "dashboard.html");
        if (document.getElementById("dashRoot")) renderDashboard();
        else if (document.getElementById("detailRoot")) window.location.href = "dashboard.html";
        else if (document.getElementById("results")) applyBrowse();
        else if (document.getElementById("featured")) document.getElementById("featured").innerHTML = allListings().map(listingCard).join("");
      }
      return;
    }
    var delAlert = e.target.closest ? e.target.closest("[data-del-alert]") : null;
    if (delAlert) {
      shghDeleteAlert(delAlert.getAttribute("data-del-alert"));
      renderDashboard();
    }
  });

  /* featured listings on home */
  var feat = document.getElementById("featured");
  if (feat) feat.innerHTML = shghVisibleListings().map(listingCard).join("");

  /* recently viewed row on home */
  renderRecentRow();

  /* admin dashboard */
  renderAdmin();

  /* diaspora page */
  renderDiaspora();

  /* browse page */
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
        var ow = params().owner; if (ow) q.set("owner", ow);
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
    var saveBtn = document.getElementById("saveSearchBtn");
    if (saveBtn) saveBtn.addEventListener("click", function () {
      var note = document.getElementById("saveSearchNote");
      var acc2 = shghCurrentAccount();
      if (!acc2) {
        if (note) { note.textContent = "Sign in to save this search."; note.hidden = false; }
        return;
      }
      var p = params();
      var alert = {
        id: shghUid("al"), email: acc2.email,
        q: (p.q || "").trim(), type: p.type || "all",
        min: p.min || "", max: p.max || "", createdAt: Date.now()
      };
      var existing = shghAlerts().some(function (a) {
        return a.q === alert.q && a.type === alert.type && a.min === alert.min && a.max === alert.max;
      });
      if (existing) {
        if (note) { note.textContent = "This search is already saved."; note.hidden = false; }
        return;
      }
      shghAddAlert(alert);
      var n = shghCountForAlert(alert);
      shghAddNotif("Search saved", "We will flag new places matching \"" + shghAlertLabel(alert) + "\" (" + n + " right now).", "dashboard.html");
      if (note) { note.textContent = "Search saved — " + n + " matching place(s) right now. See it in your dashboard."; note.hidden = false; }
      saveBtn.textContent = "Search saved ✓";
    });
  }

  /* detail page */
  renderDetail();

  /* agents page */
  renderAgents();

  /* public agent profile page */
  renderAgentPage();

  /* my profile editor */
  renderProfileForm();

  /* dashboard */
  renderDashboard();

  /* saved page */
  renderSaved();

  /* list-a-property form */
  wireListForm();

  /* support form */
  var sForm = document.getElementById("sForm");
  if (sForm) sForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var msgs = shghLoad(SHGH_SUPPORT_KEY, []);
    msgs.unshift({
      id: shghUid("s"),
      name: document.getElementById("sName").value.trim(),
      email: document.getElementById("sEmail").value.trim(),
      message: document.getElementById("sMsg").value.trim(),
      createdAt: Date.now()
    });
    shghSave(SHGH_SUPPORT_KEY, msgs);
    shghAddNotif("Message sent to Support", "Your message is saved in this browser.", "support.html");
    var note = sForm.parentElement.querySelector(".form-note");
    if (note) {
      note.textContent = "Thanks — your message is saved in this browser and shows as a notification.";
      note.hidden = false;
    }
    sForm.reset();
  });

  /* sign-up role preselect (?role=agent|landlord|renter) */
  var role = params().role;
  if (role) {
    var r = document.querySelector('input[name="role"][value="' + role + '"]');
    if (r) r.checked = true;
  }
});
