/* StayHome GH — sample data for the static test version.
   Every listing and agent below is a SAMPLE, badged as such on the site.
   Places you list in this browser are saved in localStorage alongside them. */
var LISTINGS = [
  {
    id: "osu-2bed",
    title: "2-bedroom house in Osu",
    type: "rent",
    kind: "House",
    area: "Osu",
    city: "Accra",
    region: "Greater Accra",
    price: 4500,
    priceText: "GH₵4,500",
    priceSuffix: "/month",
    beds: 2, baths: 1,
    img: "assets/img/listing-osu.jpg",
    verified: true,
    agentId: "ama-serwaa",
    blurb: "A bright 2-bedroom house in Osu with a walled compound, parking space and a small veranda.",
    features: ["Walled compound", "Parking space", "Veranda", "Water and electricity connected"]
  },
  {
    id: "ahodwo-3bed",
    title: "3-bedroom house in Ahodwo",
    type: "rent",
    kind: "House",
    area: "Ahodwo",
    city: "Kumasi",
    region: "Ashanti",
    price: 3500,
    priceText: "GH₵3,500",
    priceSuffix: "/month",
    beds: 3, baths: 2,
    img: "assets/img/listing-ahodwo.jpg",
    verified: false,
    agentId: "kwame-mensah",
    blurb: "A comfortable 3-bedroom family house in Ahodwo with a green lawn and a mango tree in the compound.",
    features: ["Large compound", "Two bathrooms", "Kitchen with storage", "Quiet neighbourhood"]
  },
  {
    id: "anaji-4bed",
    title: "4-bedroom house in Anaji",
    type: "sale",
    kind: "House",
    area: "Anaji",
    city: "Takoradi",
    region: "Western",
    price: 850000,
    priceText: "GH₵850,000",
    priceSuffix: "",
    beds: 4, baths: 3,
    img: "assets/img/listing-anaji.jpg",
    verified: true,
    agentId: "efua-dadzie",
    blurb: "A large 4-bedroom detached house in Anaji with big windows, a paved compound and a small garden.",
    features: ["Four bedrooms", "Three bathrooms", "Paved compound", "Garden"]
  },
  {
    id: "pedu-1bed",
    title: "1-bedroom apartment in Pedu",
    type: "sale",
    kind: "Apartment",
    area: "Pedu",
    city: "Cape Coast",
    region: "Central",
    price: 180000,
    priceText: "GH₵180,000",
    priceSuffix: "",
    beds: 1, baths: 1,
    img: "assets/img/listing-pedu.jpg",
    verified: false,
    agentId: "kofi-ansah",
    blurb: "A neat 1-bedroom apartment in Pedu with a balcony, a paved walkway and tropical plants around the block.",
    features: ["Balcony", "One bathroom", "Tiled floors", "Shared parking"]
  },
  {
    id: "nyohini-plot",
    title: "Residential plot in Nyohini",
    type: "land",
    kind: "Land",
    area: "Nyohini",
    city: "Tamale",
    region: "Northern",
    price: 95000,
    priceText: "GH₵95,000",
    priceSuffix: "",
    beds: 0, baths: 0,
    img: "assets/img/listing-nyohini.jpg",
    verified: true,
    agentId: "amina-yakubu",
    blurb: "A flat residential plot in Nyohini with boundary markers, on a red-earth road with houses nearby.",
    features: ["Residential use", "Boundary markers", "Road access", "Flat land"]
  }
];

var AGENTS = [
  {
    id: "ama-serwaa", name: "Ama Serwaa", role: "Agent", city: "Accra", region: "Greater Accra",
    areas: "Osu, Labone, Cantonments", verified: true, colour: "",
    bio: "Helps renters and buyers find homes around Osu and central Accra."
  },
  {
    id: "kwame-mensah", name: "Kwame Mensah", role: "Agent", city: "Kumasi", region: "Ashanti",
    areas: "Ahodwo, Asokwa, Nhyiaeso", verified: false, colour: "blue",
    bio: "Works with families looking for houses to rent in Kumasi."
  },
  {
    id: "efua-dadzie", name: "Efua Dadzie", role: "Agent", city: "Takoradi", region: "Western",
    areas: "Anaji, Chapel Hill, Windy Ridge", verified: true, colour: "purple",
    bio: "Lists houses and plots around Takoradi for buyers and renters."
  },
  {
    id: "kofi-ansah", name: "Kofi Ansah", role: "Agent", city: "Cape Coast", region: "Central",
    areas: "Pedu, Adisadel, Amamoma", verified: false, colour: "amber",
    bio: "Shows apartments and small houses to first-time buyers in Cape Coast."
  },
  {
    id: "amina-yakubu", name: "Amina Yakubu", role: "Agent", city: "Tamale", region: "Northern",
    areas: "Nyohini, Sakasaka, Gumani", verified: true, colour: "teal",
    bio: "Helps buyers find plots and houses around Tamale."
  }
];

function agentById(id) {
  for (var i = 0; i < AGENTS.length; i++) if (AGENTS[i].id === id) return AGENTS[i];
  return null;
}
function initials(name) {
  return name.split(" ").map(function (w) { return w[0]; }).join("");
}
function priceOf(l) { return l.priceText; }
function typeLabel(l) {
  if (l.type === "rent") return "For rent";
  if (l.type === "sale") return "For sale";
  return "Land for sale";
}
