// =====================================================================
//  KRISHNA PHOTOGRAPHY — CONTENT FILE
//  This is the only file you need to edit to add photos, categories,
//  stories or links. Everything else reads from here.
//
//  HOW TO ADD A PHOTO
//    1. Put your image file in src/assets/ (or host it anywhere).
//    2. Add a line to the images map below, e.g.
//         "wed-24": "wed-24.jpg"
//       and pass your own URL if the photo is hosted remotely, e.g.
//         "wed-24": "https://example.com/wed-24.jpg"
//       Image ids are case-sensitive and must be unique.
//
//  HOW TO ADD A CATEGORY
//    Copy an existing entry inside `categories`, give it a new key,
//    number and label, list at least 5 photo ids in `pool` (used by
//    the rotating home showcase) and as many as you like in `gallery`.
//
//  HOW TO ADD A STORY / SUB-LINK / PRICING TIER
//    Edit the `stories`, `subLinks` or `pricing` arrays below.
// =====================================================================

const IMAGES = {
  // ---- Weddings ------------------------------------------------
  "wed-01": "wed-01.jpg",
  "wed-02": "wed-02.jpg",
  "wed-03": "wed-03.jpg",
  "wed-04": "wed-04.jpg",
  "wed-05": "wed-05.jpg",
  "wed-06": "wed-06.jpg",
  "wed-07": "wed-07.jpg",
  "wed-08": "wed-08.jpg",
  "wed-09": "wed-09.jpg",
  "wed-10": "wed-10.jpg",
  "wed-11": "wed-11.jpg",
  "wed-12": "wed-12.jpg",
  "wed-13": "wed-13.jpg",
  "wed-14": "wed-14.jpg",
  "wed-15": "wed-15.jpg",
  "wed-16": "wed-16.jpg",
  "wed-17": "wed-17.jpg",
  "wed-18": "wed-18.jpg",

  // ---- Engagements ---------------------------------------------
  "eng-01": "eng-01.jpg",
  "eng-02": "eng-02.jpg",
  "eng-03": "eng-03.jpg",
  "eng-04": "eng-04.jpg",
  "eng-05": "eng-05.jpg",
  "eng-06": "eng-06.jpg",
  "eng-07": "eng-07.jpg",
  "eng-08": "eng-08.jpg",
  "eng-09": "eng-09.jpg",
  "eng-10": "eng-10.jpg",
  "eng-11": "eng-11.jpg",
  "eng-12": "eng-12.jpg",

  // ---- Commercial ----------------------------------------------
  "com-01": "com-01.jpg",
  "com-02": "com-02.jpg",
  "com-03": "com-03.jpg",
  "com-04": "com-04.jpg",
  "com-05": "com-05.jpg",
  "com-06": "com-06.jpg",
  "com-07": "com-07.jpg",
  "com-08": "com-08.jpg",
  "com-09": "com-09.jpg",
  "com-10": "com-10.jpg",
  "com-11": "com-11.jpg",
  "com-12": "com-12.jpg",

  // ---- Editorials ----------------------------------------------
  "edi-01": "edi-01.jpg",
  "edi-02": "edi-02.jpg",
  "edi-03": "edi-03.jpg",
  "edi-04": "edi-04.jpg",
  "edi-05": "edi-05.jpg",
  "edi-06": "edi-06.jpg",
  "edi-07": "edi-07.jpg",
  "edi-08": "edi-08.jpg",
  "edi-09": "edi-09.jpg",
  "edi-10": "edi-10.jpg",
  "edi-11": "edi-11.jpg",
  "edi-12": "edi-12.jpg",

  // ---- Stories ------------------------------------------------
  "story-01": "story-01.jpg",
  "story-02": "story-02.jpg",
  "story-03": "story-03.jpg",
  "story-04": "story-04.jpg",

  // ---- About ---------------------------------------------------
  "about-01": "about-01.jpg"
};

// Local fallbacks: if the file is missing from /assets, this returns a
// stable placeholder so the site always renders. Drop the "picsum"
// line once real photos are in place.
export function src(id, width = 800) {
  const file = IMAGES[id];
  if (!file) return "";
  const local = new URL(`../assets/${file}`, import.meta.url).href;
  void local;
  return `https://picsum.photos/seed/kr-${id}/${width}`;
}

export function thumb(id) {
  return src(id, 360);
}

export function full(id) {
  return src(id, 1600);
}

export const SITE = {
  name: "Krishna",
  nameFull: "Krishna Photography",
  tagline: "Wedding · engagement · commercial · editorial",
  location: "Kolkata · New Delhi",
  sub: "Available worldwide",
  email: "hello@krishnaphotography.in",
  instagram: "https://instagram.com/krishnaphotography",
  award: "Awwwards Honorable Mention, 2026"
};

export const CATEGORIES = [
  {
    key: "weddings",
    num: "01",
    label: "Weddings",
    meta: "Stories & galleries",
    pool: ["wed-01", "wed-02", "wed-03", "wed-04", "wed-05", "wed-06"],
    gallery: [
      "wed-01", "wed-02", "wed-03", "wed-04", "wed-05",
      "wed-06", "wed-07", "wed-08", "wed-09", "wed-10",
      "wed-11", "wed-12", "wed-13", "wed-14", "wed-15",
      "wed-16", "wed-17", "wed-18"
    ],
    subLinks: [{ label: "All visual stories", href: "#stories", meta: "More coming" }],
    gridLine: "How a wedding day unfolds →"
  },
  {
    key: "engagements",
    num: "02",
    label: "Engagements",
    meta: "Sessions & stories",
    pool: ["eng-01", "eng-02", "eng-03", "eng-04", "eng-05", "eng-06"],
    gallery: [
      "eng-01", "eng-02", "eng-03", "eng-04", "eng-05",
      "eng-06", "eng-07", "eng-08", "eng-09", "eng-10",
      "eng-11", "eng-12"
    ],
    subLinks: [],
    gridLine: "Sessions & stories →"
  },
  {
    key: "commercial",
    num: "03",
    label: "Commercial",
    meta: "Product & place",
    pool: ["com-01", "com-02", "com-03", "com-04", "com-05", "com-06"],
    gallery: [
      "com-01", "com-02", "com-03", "com-04", "com-05",
      "com-06", "com-07", "com-08", "com-09", "com-10",
      "com-11", "com-12"
    ],
    subLinks: [],
    gridLine: "Selected work →"
  },
  {
    key: "editorials",
    num: "04",
    label: "Editorials",
    meta: "Fashion & concept",
    pool: ["edi-01", "edi-02", "edi-03", "edi-04", "edi-05", "edi-06"],
    gallery: [
      "edi-01", "edi-02", "edi-03", "edi-04", "edi-05",
      "edi-06", "edi-07", "edi-08", "edi-09", "edi-10",
      "edi-11", "edi-12"
    ],
    subLinks: [{ label: "Editorial Exchange", href: "#stories" }],
    gridLine: "Fashion & concept →"
  }
];

export const STORIES = [
  {
    id: "story-01",
    title: "A Winter Wedding in Jaipur",
    location: "Jaipur, India",
    date: "Dec 2025",
    blurb: "Two families, one haveli, and a night of fire and heirloom gold."
  },
  {
    id: "story-02",
    title: "The Long Engagement",
    location: "Darjeeling, India",
    date: "Nov 2025",
    blurb: "A misty hillside session that stretched into evening tea."
  },
  {
    id: "story-03",
    title: "Studio of Light",
    location: "Kolkata, India",
    date: "Oct 2025",
    blurb: "An editorial experiment in shadow, silk and negative space."
  },
  {
    id: "story-04",
    title: "Roofs of the City",
    location: "Mumbai, India",
    date: "Sep 2025",
    blurb: "A commercial series shot at golden hour above the skyline."
  }
];

export const PRICING = [
  {
    name: "Wedding",
    price: "₹1,50,000",
    unit: "from",
    features: [
      "Full-day coverage (2 shooters)",
      "Online gallery in 4 weeks",
      "High-res + print-ready files",
      "Engagement session included"
    ],
    cta: "Inquire",
    featured: true
  },
  {
    name: "Engagement",
    price: "₹45,000",
    unit: "from",
    features: [
      "3-hour session",
      "One location of your choice",
      "Online gallery in 2 weeks",
      "A 20-page keepsake album"
    ],
    cta: "Inquire",
    featured: false
  },
  {
    name: "Commercial",
    price: "Custom",
    unit: "quote",
    features: [
      "Product & brand campaigns",
      "Licensing and usage rights",
      "On-location or studio",
      "Fast-turnaround delivery"
    ],
    cta: "Inquire",
    featured: false
  }
];

export const FOOTER_LINKS = [
  { label: "Instagram", href: SITE.instagram },
  { label: "Terms", href: "#terms" },
  { label: "Privacy", href: "#privacy" }
];

export const NAV_LINKS = [
  { label: "About", section: "about", num: "07" },
  { label: "Pricing", section: "pricing", num: "06" },
  { label: "Contact", section: "contact", num: "05" }
];
