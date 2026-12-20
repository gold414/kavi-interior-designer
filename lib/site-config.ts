/**
 * Central configuration for Kavi Interior Designer.
 * All business details, contact endpoints, service lists, and coverage areas live here.
 *
 * NOTE ON CONTACT INFO:
 * The numbers and email below are currently development placeholders (+91 9876543210, abc@gmail.com).
 * Replace with verified client credentials before final commercial launch.
 * @see PLACEHOLDERS.md
 */

export const siteConfig = {
  name: "Kavi Interior Designer",
  nameTa: "கவி இன்டீரியர் டிசைனர்",
  tagline: "30 Years of Interior Design Excellence",
  taglineTa: "30 ஆண்டுகால இன்டீரியர் டிசைன் அனுபவம்",
  experienceYears: 30,

  // Contact details (sample numbers supplied for development)
  contact: {
    phone: "+91 9876543210",
    phoneDisplay: "+91 98765 43210",
    phoneTel: "+919876543210",
    whatsappNumber: "919876543210",
    whatsappDisplay: "+91 98765 43210",
    email: "abc@gmail.com",
    address: {
      line1: "[BUSINESS ADDRESS LINE 1]",
      city: "[CITY / DISTRICT]",
      state: "Tamil Nadu",
      postalCode: "[POSTAL CODE]",
      country: "India",
      isPlaceholder: true,
    },
    // Pre-filled WhatsApp messages
    whatsappMessages: {
      en: "Hi Kavi Interior Designer, I would like to enquire about interior design services for my space.",
      ta: "வணக்கம் கவி இன்டீரியர் டிசைனர், எனது இடத்திற்கான இன்டீரியர் டிசைன் சேவைகள் பற்றி விசாரிக்க விரும்புகிறேன்.",
    },
  },

  // Service Coverage (Confirmed Fact: Everywhere in Tamil Nadu and other states)
  coverage: {
    primaryState: "Tamil Nadu",
    otherStates: "Neighbouring South Indian States",
    keyDistricts: [
      "Chennai",
      "Coimbatore",
      "Madurai",
      "Tiruchirappalli",
      "Salem",
      "Tiruppur",
      "Erode",
      "Tirunelveli",
      "Vellore",
      "Thanjavur",
      "Dindigul",
      "Kanchipuram",
    ],
  },

  // Confirmed 7 Core Services
  services: [
    {
      id: "residential",
      name: "Residential Interiors",
      nameTa: "குடியிருப்பு இன்டீரியர்",
      href: "/services#residential",
    },
    {
      id: "commercial",
      name: "Commercial Interiors",
      nameTa: "வணிக இன்டீரியர்",
      href: "/services#commercial",
    },
    {
      id: "modular-kitchen",
      name: "Modular Kitchens",
      nameTa: "மாடுலர் சமையலறை",
      href: "/services#modular-kitchen",
    },
    {
      id: "wardrobes",
      name: "Wardrobes & Lofts",
      nameTa: "வார்ட்ரோப்கள் & லாஃப்ட்",
      href: "/services#wardrobes",
    },
    {
      id: "false-ceiling",
      name: "False Ceilings & Lighting",
      nameTa: "போலி கூரை & விளக்குகள்",
      href: "/services#false-ceiling",
    },
    {
      id: "tv-unit",
      name: "TV Units & Showcases",
      nameTa: "டிவி யூனிட்கள் & ஷோகேஸ்கள்",
      href: "/services#tv-unit",
    },
    {
      id: "painting",
      name: "Interior & Exterior Painting",
      nameTa: "பெயிண்டிங் பணிகள்",
      href: "/services#painting",
    },
  ],

  // Main navigation items
  navLinks: [
    { href: "/", labelKey: "nav.home" },
    { href: "/services", labelKey: "nav.services" },
    { href: "/projects", labelKey: "nav.gallery" },
    { href: "/design-ideas", labelKey: "nav.designIdeas" },
    { href: "/estimate", labelKey: "nav.estimate" },
    { href: "/about", labelKey: "nav.about" },
    { href: "/contact", labelKey: "nav.contact" },
  ],

  // Social Links (Hidden if URL is empty or null)
  social: {
    facebook: null as string | null,
    instagram: null as string | null,
    youtube: null as string | null,
  },

  // Site URL
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://kavi-interiors.com",
} as const;

export type SiteConfig = typeof siteConfig;
