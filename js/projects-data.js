// ---------------------------------------------------------------------------
// New Project listings — single source of truth.
//
// Edit this list to add, remove, or update a project. The New Project page
// shows a card for each project, and clicking a card opens its own detail
// page (project.html) built from the same information.
//
// IMPORTANT: everything in this file is public — anyone can open it in a
// browser. Only put information here that you are happy to show everyone.
// Anything you want to keep private (exact unit prices, floor plans, booking
// details) should be sent to clients on WhatsApp after they submit the form.
//
// Fields:
//   id          short unique name with no spaces, used in the page link
//               e.g. "rawang-terrace" → project.html?id=rawang-terrace
//   name        project name shown as the title
//   tag         "New Project" or "Early Bird" — small badge on the card
//   type        "landed" or "condo" — used by the filter buttons
//               (must be exactly one of these two words)
//   location    e.g. "Rawang, Selangor"
//   layouts     bedrooms & bathrooms — one line per layout, each in "quotes"
//               and separated by commas, e.g.
//               ["Type A: 3 bed, 2 bath", "Type B: 4 bed, 3 bath"]
//               (a project with one layout just has one line: ["3 bed, 2 bath"])
//   buildUp     built-up area, e.g. "980 – 1,200 sqft"
//   landArea    land area, e.g. "20' x 70'" — leave "" for condos
//   priceRange  e.g. "RM 420,000 – RM 520,000" — leave "" to hide it
//   photos      property pictures, shown as a slider on the project page
//               (the first one is also the picture on the project card).
//               Upload the pictures into the assets/projects folder, then
//               list them here, e.g.
//               ["assets/projects/rawang-1.jpg", "assets/projects/rawang-2.jpg"]
//               Leave [] if you have no pictures yet.
//   youtube     the YouTube video link — the last slide of the slider — leave "" if none (the page then
//               shows "YouTube video coming soon")
//               (any normal YouTube link works: youtube.com/watch?v=...,
//               youtu.be/..., or youtube.com/shorts/...)
//   advantages  list of selling points, each in "quotes" and separated
//               by commas
//   featured    true to also show this listing in the homepage preview
//
// The four projects below are SAMPLES — replace them with your real ones.
// ---------------------------------------------------------------------------

const PROJECT_LISTINGS = [
  {
    id: "rawang-terrace",
    name: "Sample Double-Storey Terrace",
    tag: "New Project",
    type: "landed",
    location: "Rawang, Selangor",
    layouts: ["Type A: 3 bed, 2 bath", "Type B: 4 bed, 3 bath"],
    buildUp: "980 – 1,200 sqft",
    landArea: "20' x 70'",
    priceRange: "RM 420,000 – RM 520,000",
    photos: [],
    youtube: "",
    advantages: [
      "Freehold, gated and guarded community",
      "5 minutes to Rawang town and KTM station",
      "Near schools, clinics and shops"
    ],
    featured: true
  },
  {
    id: "sungai-buloh-apartment",
    name: "Sample Serviced Apartment",
    tag: "New Project",
    type: "condo",
    location: "Sungai Buloh, Selangor",
    layouts: ["Type A: 2 bed, 2 bath", "Type B: 3 bed, 2 bath"],
    buildUp: "750 – 900 sqft",
    landArea: "",
    priceRange: "RM 380,000 – RM 450,000",
    photos: [],
    youtube: "",
    advantages: [
      "Walking distance to MRT station",
      "Full facilities: pool, gym and co-working space",
      "Easy access to major highways"
    ],
    featured: true
  },
  {
    id: "kundang-semi-d",
    name: "Sample Semi-Detached",
    tag: "New Project",
    type: "landed",
    location: "Kundang, Selangor",
    layouts: ["4 bed, 3 bath"],
    buildUp: "1,800 – 2,100 sqft",
    landArea: "40' x 80'",
    priceRange: "RM 650,000 – RM 780,000",
    photos: [],
    youtube: "",
    advantages: [
      "Freehold with spacious land",
      "Quiet, green neighbourhood near Kundang Lakes",
      "Guarded community"
    ],
    featured: true
  },
  {
    id: "batu-caves-condo",
    name: "Sample Condominium",
    tag: "Early Bird",
    type: "condo",
    location: "Batu Caves, Selangor",
    layouts: ["3 bed, 2 bath"],
    buildUp: "900 – 1,050 sqft",
    landArea: "",
    priceRange: "RM 350,000 – RM 420,000",
    photos: [],
    youtube: "",
    advantages: [
      "Early-bird pricing for first buyers",
      "Close to Batu Caves KTM and shopping malls",
      "2 car parks per unit"
    ],
    featured: false
  }
];
