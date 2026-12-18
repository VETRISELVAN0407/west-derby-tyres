/* ==========================================================================
   WEST DERBY TYRES — SINGLE SOURCE OF TRUTH
   Every business detail lives here. Nothing below is real company data
   until you replace it. Search for "REPLACE" to find the values to edit.
   ========================================================================== */
window.WDT_CONFIG = {

  /* Set to true ONLY once every REPLACE value below is real.
     When true, the LocalBusiness structured data (SEO) is completed with
     your phone, address, e-mail and hours. While false, only the brand
     name and tagline are published to search engines. */
  configured: false,

  company: {
    name: "WEST DERBY TYRES",
    nameTitle: "West Derby Tyres",
    tagline: "Driving Distribution. Delivering Trust.",
    description:
      "Professional tyre sales, fitting and servicing — in our shop or at your door — with 24/7 emergency enquiries.",
    siteUrl: "https://www.example.com/"            // REPLACE with your live domain
  },

  contact: {
    phoneDisplay: "+91 97891 88393",                // shown on the site
    phoneTel: "+919789188393",                      // used for tel: links
    whatsappNumber: "919789188393",                 // international digits, NO "+" or spaces (91 = India)
    email: "info@example.com"                       // REPLACE
  },

  address: {
    lines: ["12 Sample Road, West Derby", "Liverpool", "L12 3AB"],   // DUMMY address — REPLACE
    mapsUrl: "https://maps.google.com/?q=West+Derby+Tyres", // REPLACE with your Google Maps share link
    mapsEmbedUrl: ""                                // OPTIONAL: paste the src of Google Maps ▸ Share ▸ Embed a map
  },

  /* Sample hours — REPLACE. Purely display; booking availability is set in `booking` below. */
  hours: [
    { days: "Monday – Friday", time: "09:00 AM – 05:00 PM" },
    { days: "Saturday",        time: "09:00 AM – 05:00 PM" },
    { days: "Sunday",          time: "Closed" }
  ],
  emergencyNote: "24/7 emergency enquiries via WhatsApp or phone. A reply depends on staff availability — we do not auto-dispatch.",

  /* Leave a URL empty ("") to hide that icon. */
  social: {
    facebook: "",
    instagram: "",
    youtube: "",
    x: "",
    linkedin: ""
  },

  /* ------------------------------ BOOKING ------------------------------ */
  booking: {
    windowDays: 60,            // how many days ahead customers can pick
    minLeadMinutes: 60,        // today's slots must start at least this far ahead
    closedWeekdays: [0],       // 0 = Sunday … 6 = Saturday. Fully closed days.
    blockedDates: [],          // e.g. ["2026-12-25", "2026-12-26"]
    blockedSlots: {},          // e.g. { "2026-12-24": ["1400", "1500"] }  (slot ids)

    /* Set enabled:false to hide availability of a slot on EVERY day. */
    slots: [
      { id: "0900", start: "09:00", label: "09:00 AM", enabled: true },
      { id: "0930", start: "09:30", label: "09:30 AM", enabled: true },
      { id: "1000", start: "10:00", label: "10:00 AM", enabled: true },
      { id: "1030", start: "10:30", label: "10:30 AM", enabled: true },
      { id: "1100", start: "11:00", label: "11:00 AM", enabled: true },
      { id: "1130", start: "11:30", label: "11:30 AM", enabled: true },
      { id: "1200", start: "12:00", label: "12:00 PM", enabled: true },
      { id: "1230", start: "12:30", label: "12:30 PM", enabled: true },
      { id: "1300", start: "13:00", label: "01:00 PM", enabled: true },
      { id: "1400", start: "14:00", label: "02:00 PM", enabled: true },
      { id: "1430", start: "14:30", label: "02:30 PM", enabled: true },
      { id: "1500", start: "15:00", label: "03:00 PM", enabled: true },
      { id: "1530", start: "15:30", label: "03:30 PM", enabled: true },
      { id: "1600", start: "16:00", label: "04:00 PM", enabled: true },
      { id: "1630", start: "16:30", label: "04:30 PM", enabled: true }
    ],
    vehicleTypes: ["Car", "SUV / 4x4", "Van", "Motorbike", "Lorry / Commercial", "Other"]
  },

  /* ---------------------- FIRST-VISIT OFFER POPUP ---------------------- */
  /* Sample content only — replace with a real offer (or set enabled:false). */
  offer: {
    enabled: true,
    image: "assets/images/offer.webp",
    imageAlt: "Black performance tyre with alloy wheel and yellow brake caliper",
    sampleLabel: "Sample offer content",     // set to "" once the offer is real
    eyebrow: "Welcome to West Derby Tyres",
    headline: "DRIVE BETTER. SAVE MORE.",
    text: "Exclusive tyre service offers at West Derby Tyres.",
    validity: "Offer details and validity to be confirmed.",
    cta: "Book Now",
    delayMs: 700                              // pause after the preloader before the popup appears
  },

  /* --------------------- SAMPLE REVIEWS (labelled) --------------------- */
  /* These are placeholders. Replace with genuine customer reviews (with permission). */
  reviewsAreSample: true,
  reviews: [
    { name: "Sample Customer A", rating: 5, text: "Placeholder review text. Replace this with a genuine customer comment about the shop visit experience.", meta: "Shop visit" },
    { name: "Sample Customer B", rating: 5, text: "Placeholder review text. Replace this with a genuine customer comment about the mobile tyre service.", meta: "Home service" },
    { name: "Sample Customer C", rating: 4, text: "Placeholder review text. Replace this with a genuine customer comment about booking or support.", meta: "Shop visit" },
    { name: "Sample Customer D", rating: 5, text: "Placeholder review text. Replace this with a genuine customer comment about an emergency enquiry.", meta: "Emergency" }
  ]
};
