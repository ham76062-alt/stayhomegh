/* StayHome GH — sample data for the static test version.
   Every listing and agent below is a SAMPLE, badged as such on the site.
   Order matches the live app's "Just added" (newest sample first).
   Places you list in this browser are saved in localStorage alongside them. */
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

var LISTINGS = [
  {
    id: "nyohini-plot",
    title: "Sample: residential plot in Tamale",
    type: "land", kind: "plot of land",
    area: "Nyohini", city: "Tamale", region: "Northern",
    price: 95000, priceText: "GH₵95,000", priceSuffix: "", pricePeriod: "total",
    beds: 0, baths: 0,
    img: "assets/img/listing-nyohini.jpg",
    verified: true, sample: true, featured: false,
    agentId: "amina-yakubu",
    blurb: "Sample listing — this plot is not really for sale. It is here so you can see how a land listing looks on StayHome GH. The picture is an AI-generated illustration, not a photo of real land.",
    features: [],
    amenities: [], hasVideo: false, videoUrl: "",
    landUse: "Residential", titleStatus: "Not sure yet",
    plotSizeText: "70 × 100 ft", plotSizeSqm: 650
  },
  {
    id: "pedu-1bed",
    title: "Sample: 1-bedroom apartment in Cape Coast",
    type: "sale", kind: "apartment",
    area: "Pedu", city: "Cape Coast", region: "Central",
    price: 180000, priceText: "GH₵180,000", priceSuffix: "", pricePeriod: "total",
    beds: 1, baths: 1,
    img: "assets/img/listing-pedu.jpg",
    verified: false, sample: true, featured: false,
    agentId: "kofi-ansah",
    blurb: "Sample listing — this apartment is not really for sale. It is here so you can see how a smaller home-for-sale listing looks on StayHome GH. The picture is an AI-generated illustration, not a photo of a real home.",
    features: [],
    amenities: ["WiFi", "Water", "Electricity", "Furnished", "Kitchen"],
    hasVideo: false, videoUrl: "",
    landUse: "", titleStatus: "", plotSizeText: "", plotSizeSqm: null
  },
  {
    id: "anaji-4bed",
    title: "Sample: 4-bedroom house in Anaji",
    type: "sale", kind: "house",
    area: "Anaji", city: "Takoradi", region: "Western",
    price: 850000, priceText: "GH₵850,000", priceSuffix: "", pricePeriod: "total",
    beds: 4, baths: 3,
    img: "assets/img/listing-anaji.jpg",
    verified: true, sample: true, featured: false,
    agentId: "efua-dadzie",
    blurb: "Sample listing — this house is not really for sale. It is here so you can see how a home-for-sale listing looks on StayHome GH. The picture is an AI-generated illustration, not a photo of a real home.",
    features: [],
    amenities: ["Water", "Electricity", "Security", "Parking", "Air Conditioning", "Kitchen", "Laundry"],
    hasVideo: false, videoUrl: "",
    landUse: "", titleStatus: "", plotSizeText: "80 × 100 ft", plotSizeSqm: 743
  },
  {
    id: "ahodwo-3bed",
    title: "Sample: 3-bedroom house in Ahodwo",
    type: "rent", kind: "house",
    area: "Ahodwo", city: "Kumasi", region: "Ashanti",
    price: 3500, priceText: "GH₵3,500", priceSuffix: "/month", pricePeriod: "month",
    beds: 3, baths: 2,
    img: "assets/img/listing-ahodwo.jpg",
    verified: false, sample: true, featured: false,
    agentId: "kwame-mensah",
    blurb: "Sample listing — this is not a real place for rent. It is here so you can see how a house rental looks on StayHome GH. The picture is an AI-generated illustration, not a photo of a real home.",
    features: [],
    amenities: ["Water", "Electricity", "Security", "Parking", "Kitchen", "Laundry"],
    hasVideo: false, videoUrl: "",
    landUse: "", titleStatus: "", plotSizeText: "", plotSizeSqm: null
  },
  {
    id: "osu-2bed",
    title: "Sample: 2-bedroom apartment in Osu",
    type: "rent", kind: "apartment",
    area: "Osu", city: "Accra", region: "Greater Accra",
    price: 4500, priceText: "GH₵4,500", priceSuffix: "/month", pricePeriod: "month",
    beds: 2, baths: 2,
    img: "assets/img/listing-osu.jpg",
    verified: true, sample: true, featured: false,
    agentId: "ama-serwaa",
    blurb: "Sample listing — this is not a real place for rent. It is here so you can see how a rental listing looks on StayHome GH. The picture is an AI-generated illustration, not a photo of a real home.",
    features: [],
    amenities: ["WiFi", "Water", "Electricity", "Security", "Parking", "Air Conditioning", "Kitchen"],
    hasVideo: false, videoUrl: "",
    landUse: "", titleStatus: "", plotSizeText: "", plotSizeSqm: null
  }
];

var AGENTS = [
  {
    id: "ama-serwaa", name: "Ama Serwaa (sample)", agency: "Serwaa Homes (sample)",
    role: "agent", city: "Accra", region: "Greater Accra", area: "Osu, Accra",
    areas: "Osu, Cantonments, Labone", verified: true, colour: "", sample: true,
    phone: "020 000 0001",
    bio: "Sample agent profile — not a real person. Preview of how an Accra agent looks on StayHome GH: rentals around Osu, Cantonments and Labone. The picture is an AI-generated illustration and the number is fake."
  },
  {
    id: "kwame-mensah", name: "Kwame Mensah (sample)", agency: "Mensah Properties (sample)",
    role: "agent", city: "Kumasi", region: "Ashanti", area: "Ahodwo, Kumasi",
    areas: "Ahodwo, Nhyiaeso", verified: false, colour: "blue", sample: true,
    phone: "020 000 0002",
    bio: "Sample agent profile — not a real person. Preview of how a Kumasi agent looks on StayHome GH: family houses around Ahodwo and Nhyiaeso. The picture is an AI-generated illustration and the number is fake."
  },
  {
    id: "efua-dadzie", name: "Efua Asante (sample)", agency: "Asante Estates (sample)",
    role: "agent", city: "Takoradi", region: "Western", area: "Anaji, Takoradi",
    areas: "Anaji, Airport Ridge", verified: true, colour: "purple", sample: true,
    phone: "020 000 0003",
    bio: "Sample agent profile — not a real person. Preview of how a Takoradi agent looks on StayHome GH: homes for sale around Anaji and Airport Ridge. The picture is an AI-generated illustration and the number is fake."
  },
  {
    id: "kofi-ansah", name: "Yaw Boateng (sample)", agency: "Boateng Realty (sample)",
    role: "agent", city: "Cape Coast", region: "Central", area: "Pedu, Cape Coast",
    areas: "Pedu, Abura", verified: false, colour: "amber", sample: true,
    phone: "020 000 0004",
    bio: "Sample agent profile — not a real person. Preview of how a Cape Coast agent looks on StayHome GH: apartments and small homes around Pedu and Abura. The picture is an AI-generated illustration and the number is fake."
  },
  {
    id: "amina-yakubu", name: "Fatima Alhassan (sample)", agency: "Alhassan Land & Homes (sample)",
    role: "agent", city: "Tamale", region: "Northern", area: "Nyohini, Tamale",
    areas: "Nyohini, Gumani", verified: true, colour: "teal", sample: true,
    phone: "020 000 0005",
    bio: "Sample agent profile — not a real person. Preview of how a Tamale agent looks on StayHome GH: plots and houses around Nyohini and Gumani. The picture is an AI-generated illustration and the number is fake."
  },
  {
    id: "nana-owusu", name: "Nana Adjoa Owusu (sample)", agency: "",
    role: "landlord", city: "Accra", region: "Greater Accra", area: "East Legon, Accra",
    areas: "East Legon", verified: true, colour: "", sample: true,
    phone: "+44 0000 000000", isDiaspora: true, basedIn: "London, United Kingdom",
    representative: "Sample: my sister in Accra opens the gate for viewings",
    bio: "Sample diaspora landlord — not a real person. Preview of how an owner abroad looks on StayHome GH: a house in East Legon, listed from London, with family on the ground for viewings. The picture is an AI-generated illustration and the number is fake."
  }
];

function agentById(id) {
  for (var i = 0; i < AGENTS.length; i++) if (AGENTS[i].id === id) return AGENTS[i];
  return null;
}
function initials(name) {
  return String(name || "?").replace(/\(sample\)/gi, "").trim().split(/\s+/)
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
