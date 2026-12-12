/* StayHome GH — shared constants for the static version.
   The site starts clean: no seeded listings or agent profiles.
   Places listed in this browser are saved in localStorage. */
var SHGH_AMENITIES = ["WiFi", "Water", "Electricity", "Security", "Parking", "Furnished",
  "Air Conditioning", "Kitchen", "Laundry", "Study Area"];
var SHGH_LAND_USES = ["Residential", "Commercial", "Agricultural", "Mixed use", "Industrial"];
var SHGH_TITLE_STATUSES = ["Registered title", "Indenture", "Leasehold", "Family / stool land", "Not sure yet"];
var SHGH_REGIONS = ["Greater Accra", "Ashanti", "Western", "Central", "Eastern", "Volta",
  "Northern", "Upper East", "Upper West", "Bono", "Bono East", "Ahafo",
  "Western North", "Oti", "North East", "Savannah"];
var SHGH_SIGNUP_REGIONS = ["Ahafo", "Ashanti", "Bono", "Bono East", "Central", "Eastern", "Greater Accra", "North East", "Northern", "Oti", "Savannah", "Upper East", "Upper West", "Volta", "Western", "Western North"];
var SHGH_PROPERTY_TYPES = {
  rent: ["apartment", "house", "studio", "single room", "chamber and hall", "duplex", "townhouse", "office", "shop"],
  sale: ["house", "apartment", "duplex", "townhouse", "bungalow", "storey building", "office", "shop"],
  land: ["plot of land", "acre of land", "farmland", "commercial land"]
};

var LISTINGS = [];

var AGENTS = [];

function agentById(id) {
  for (var i = 0; i < AGENTS.length; i++) if (AGENTS[i].id === id) return AGENTS[i];
  return null;
}
function initials(name) {
  return String(name || "?").trim().split(/\s+/)
    .slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase();
}
function priceOf(l) {
  var base = l.priceText || ("GH₵" + Number(l.price || 0).toLocaleString("en-US"));
  return base + (l.priceSuffix || "");
}
function typeLabel(l) {
  if (l.type === "rent") return "To rent";
  if (l.type === "sale") return "To buy";
  return "Plot / land";
}
