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
//   propertyType  shown above the name, e.g. "Double-Storey Terrace" or
//               "Office Suite & Residences" — leave "" to show Landed / Condo
//   location    e.g. "Rawang, Selangor"
//   layouts     bedrooms & bathrooms — one line per layout, each in "quotes"
//               and separated by commas, e.g.
//               ["Type A: 3 bed, 2 bath", "Type B: 4 bed, 3 bath"]
//               (a project with one layout just has one line: ["3 bed, 2 bath"])
//   buildUp     built-up area, e.g. "980 – 1,200 sqft"
//   landArea    land area, e.g. "20' x 70'" — leave "" for condos
//   priceRange  e.g. "RM 420,000 – RM 520,000" — leave "" to hide it
//   completion  expected completion date, e.g. "Q4 2028" or "Dec 2028" —
//               shown on the project card and in Key details. Leave "" to hide
//   tenure      "Freehold" or "Leasehold" (e.g. "Leasehold, 99 years") —
//               leave "" to hide it
//   photos      property pictures, shown as a slider on the project page
//               (the first one is also the picture on the project card).
//               Upload the pictures into the assets/projects folder, then
//               list them here, e.g.
//               ["assets/projects/rawang-1.jpg", "assets/projects/rawang-2.jpg"]
//               Leave [] if you have no pictures yet.
//   videoFile   a video uploaded to the website (MP4 in assets/projects/),
//               shown in the slider after the photos. Optional videoPoster
//               is the still picture shown before it plays.
//   youtube     the YouTube video link — the last slide of the slider.
//               Leave "" if none (the page then shows "YouTube video coming
//               soon"). With no photos, the video's cover picture is used on
//               the project card.
//               (any normal YouTube link works: youtube.com/watch?v=...,
//               youtu.be/..., or youtube.com/shorts/...)
//   vrTour      link to a 360° virtual tour — shown inside the project page,
//               with a "View full screen" button (visitors stay on this site).
//               Leave "" if none
//   mapLocation place name or address for a Google Map, e.g.
//               "Merdeka 118, Kuala Lumpur", or exact coordinates copied from
//               a Google Maps link, e.g. "3.1394063,101.580424" (the numbers
//               after !3d and !4d). The map is ONLY shown when the
//               project has no vrTour — the VR tour always takes its place.
//               Leave "" for no map.
//   advantages  list of selling points, each in "quotes" and separated
//               by commas
//   featured    true to also show this listing in the homepage preview
//
// ---------------------------------------------------------------------------

const PROJECT_LISTINGS = [
  {
    id: "maba-suitez",
    name: "MABA Suitez by Exsim",
    tag: "New Project",
    type: "condo",
    propertyType: "Office Suite & Residences",
    location: "Merdeka 118 Precinct, Kuala Lumpur",
    layouts: [
      "Type A: Studio",
      "Type B: 1+1 bed, 1 bath",
      "Type C: 1 room, 2 baths (dual key)"
    ],
    buildUp: "323 / 484 / 657 sqft",
    landArea: "",
    priceRange: "RM 699,000 – RM 1,546,200",
    tenure: "Leasehold",
    completion: "2031",
    photos: [
      "assets/projects/maba-1-exterior.jpg",
      "assets/projects/maba-2-sky-garden.jpg",
      "assets/projects/maba-3-pool.jpg",
      "assets/projects/maba-4-lounge.jpg",
      "assets/projects/maba-5-pool-deck.jpg"
    ],
    youtube: "https://www.youtube.com/watch?v=Si2LbaTWpZ8",
    vrTour: "https://360vr.my/exsim/maba/",
    mapLocation: "Merdeka 118, Kuala Lumpur",
    advantages: [
      "Right across Merdeka 118, the 2nd tallest building in the world",
      "160m from Merdeka 118 MRT station",
      "Within 3km of KL City Centre, KL Tower, TRX and Pavilion Kuala Lumpur"
    ],
    featured: true
  },
  {
    id: "times-square-2",
    name: "Times Square 2",
    tag: "New Project",
    type: "condo",
    propertyType: "Residential",
    location: "Kuala Lumpur",
    layouts: ["1 – 3 bedrooms"],
    buildUp: "488 – 1,356 sqft",
    landArea: "",
    priceRange: "RM 688,000 – RM 2,565,000",
    tenure: "",
    completion: "2027",
    photos: [
      "assets/projects/times-square-2-1-skyline.jpg"
    ],
    youtube: "",
    vrTour: "",
    mapLocation: "Berjaya Times Square, Kuala Lumpur",
    advantages: [
      "Right next to Berjaya Times Square",
      "100m from Imbi Monorail station",
      "350m from Hang Tuah LRT station",
      "750m from Bukit Bintang MRT station",
      "Within 3km of KL City Centre, Petaling Street, TRX, Pavilion Kuala Lumpur, Lot 10 and LaLaport"
    ],
    featured: true
  },
  {
    id: "zenia-pj-parkcity",
    name: "Zenia @ PJ ParkCity",
    tag: "New Project",
    type: "condo",
    propertyType: "Residential Condovilla",
    location: "Damansara, Petaling Jaya",
    layouts: ["3 – 5 bedrooms"],
    buildUp: "1,691 – 4,177 sqft",
    landArea: "",
    priceRange: "From RM 1,300,000",
    tenure: "",
    completion: "2030",
    photos: [
      "assets/projects/zenia-1-entrance.jpg",
      "assets/projects/zenia-12-parkcity-lake.jpg",
      "assets/projects/zenia-2-tower.jpg",
      "assets/projects/zenia-3-pool-lake.jpg",
      "assets/projects/zenia-13-villa-pool.jpg",
      "assets/projects/zenia-5-villas.jpg",
      "assets/projects/zenia-6-dining.jpg",
      "assets/projects/zenia-10-kitchen-courtyard.jpg",
      "assets/projects/zenia-4-balcony.jpg",
      "assets/projects/zenia-8-villa-garden.jpg",
      "assets/projects/zenia-9-tree-lined-walk.jpg",
      "assets/projects/zenia-7-night-garden.jpg",
      "assets/projects/zenia-14-lounge-library.jpg",
      "assets/projects/zenia-15-banquet-hall.jpg",
      "assets/projects/zenia-16-billiards-room.jpg",
      "assets/projects/zenia-11-pilates-studio.jpg"
    ],
    videoFile: "assets/projects/zenia-video.mp4",
    videoPoster: "assets/projects/zenia-video-poster.jpg",
    youtube: "",
    vrTour: "",
    mapLocation: "3.1394063,101.580424",
    advantages: [
      "By a well-known developer — part of Desa ParkCity 2.0",
      "Next to Tropicana Golf & Country Resort",
      "Surrounded by established, affluent neighbourhoods",
      "Near IOI Mall Damansara",
      "Near Subang Airport"
    ],
    featured: true
  }
];
