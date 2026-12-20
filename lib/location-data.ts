/**
 * Genuinely unique localized data for top confirmed regional hubs in Tamil Nadu.
 * Each location page has distinct geographic, climatic, and neighborhood specifics.
 * All pending cities are tracked in PLACEHOLDERS.md.
 * @see PLACEHOLDERS.md
 */

export type CityData = {
  slug: string;
  name: string;
  nameTa: string;
  regionType: string;
  regionTypeTa: string;
  tagline: string;
  taglineTa: string;
  climateAndMaterialContext: string;
  climateAndMaterialContextTa: string;
  neighborhoods: string[];
  neighborhoodsTa: string[];
  logisticsNotice: string;
  logisticsNoticeTa: string;
  metaTitleSuffix: string;
  metaTitleSuffixTa: string;
};

export const CITIES_DATA: Record<string, CityData> = {
  chennai: {
    slug: "chennai",
    name: "Chennai",
    nameTa: "சென்னை",
    regionType: "Metropolitan Capital & Coastal Hub",
    regionTypeTa: "தலைநகரம் & கடலோர பெருநகர பகுதி",
    tagline:
      "Turnkey interior woodwork and modular installations across Chennai and suburban belts.",
    taglineTa: "சென்னை மற்றும் புறநகர் பகுதிகள் முழுவதும் நேரடி இன்டீரியர் மரவேலைகள்.",
    climateAndMaterialContext:
      "Due to Chennai's coastal humidity and salinity, our design specifications strictly emphasize Boiling Water Proof (BWP IS:710) marine plywood for kitchens, rust-resistant SS 304 grade architectural hardware, and moisture-sealed edge banding across all flats and beachfront properties.",
    climateAndMaterialContextTa:
      "சென்னையின் கடலோர ஈரப்பதம் மற்றும் உப்புக் காற்றை தாங்கும் வகையில் சமையலறைக்கு 100% கொதிநீர் தாங்கும் BWP மரைன் பிளைவுட், துருப்பிடிக்காத SS 304 தர கீல்கள் மற்றும் ஈரப்பதம் தடுப்பு விளிம்பு பட்டைகளை பிரத்யேகமாக பயன்படுத்துகிறோம்.",
    neighborhoods: [
      "Anna Nagar",
      "OMR (Old Mahabalipuram Road)",
      "Velachery",
      "Porur",
      "Adyar & Besant Nagar",
      "Tambaram & Chromepet",
      "Kilpauk & Chetpet",
      "T. Nagar & Alwarpet",
      "Perambur & Kolathur",
      "Medavakkam & Sholinganallur",
      "Mogappair & Ambattur",
      "Pallavaram & Guindy",
    ],
    neighborhoodsTa: [
      "அண்ணா நகர்",
      "OMR தகவல் தொழில்நுட்ப சாலை",
      "வேளச்சேரி",
      "போரூர்",
      "அடையாறு & பெசன்ட் நகர்",
      "தாம்பரம் & குரோம்பேட்டை",
      "கீழ்ப்பாக்கம் & சேத்துப்பட்டு",
      "தி. நகர் & ஆழ்வார்பேட்டை",
      "பெரம்பூர் & கொளத்தூர்",
      "மேடவாக்கம் & சோழிங்கநல்லூர்",
      "முகப்பேர் & அம்பத்தூர்",
      "பல்லாவரம் & கிண்டி",
    ],
    logisticsNotice:
      "Dedicated teams are allocated directly to Chennai projects with senior designer site measurement visits scheduled within 24 to 48 hours of initial enquiry.",
    logisticsNoticeTa:
      "சென்னை பணிகளுக்கு பிரத்யேக நேரடி குழுக்கள் ஒதுக்கப்படுகின்றன; தொடர்பு கொண்ட 24 முதல் 48 மணி நேரத்திற்குள் எங்கள் டிசைனர் நேரில் வந்து அளவீடு எடுப்பார்.",
    metaTitleSuffix: "in Chennai | Kavi Interior Designer",
    metaTitleSuffixTa: "சென்னையில் | கவி இன்டீரியர் டிசைனர்",
  },

  coimbatore: {
    slug: "coimbatore",
    name: "Coimbatore",
    nameTa: "கோயம்புத்தூர்",
    regionType: "Western Industrial & Textile Hub (Kongu Region)",
    regionTypeTa: "கொங்கு மண்டல தொழில் & குடியிருப்பு மையம்",
    tagline:
      "Contemporary interior woodwork for modern gated communities and villas in Coimbatore.",
    taglineTa: "கோயம்புத்தூரின் நவீன வீடுகள் மற்றும் வில்லாக்களுக்கான இன்டீரியர் சேவைகள்.",
    climateAndMaterialContext:
      "Coimbatore's pleasant upland plateau climate supports a wide range of luxury finishes. We see high demand for contemporary matte PU lacquers, engineered timber wardrobe walk-ins, and space-maximizing modular kitchen breakfast counters in newly developed gated communities and independent bungalows.",
    climateAndMaterialContextTa:
      "கோயம்புத்தூரின் மிதமான தட்பவெப்ப நிலைக்கு நவீன மேட் PU பினிஷிங், பிரம்மாண்ட வாக்-இன் வார்ட்ரோப்கள் மற்றும் பிரேக்பாஸ்ட் கவுண்டருடன் கூடிய மாடுலர் கிச்சன் அமைப்புகளுக்கு அதிக வரவேற்பு உள்ளது.",
    neighborhoods: [
      "RS Puram",
      "Gandhipuram & Ram Nagar",
      "Saibaba Colony",
      "Saravanampatti (IT Corridor)",
      "Peelamedu & Hopes College",
      "Race Course Area",
      "Singanallur & Ramanathapuram",
      "Vadavalli & Thondamuthur Road",
      "Thudiyalur & Koundampalayam",
      "Kalapatti & SITRA",
      "Ganapathy",
      "Kovaipudur",
    ],
    neighborhoodsTa: [
      "ஆர்.எஸ். புரம்",
      "காந்திபுரம் & ராம் நகர்",
      "சாய்பாபா காலனி",
      "சரவணம்பட்டி",
      "பீளமேடு",
      "ரேஸ் கோர்ஸ் பகுதி",
      "சிங்காநல்லூர் & ராமநாதபுரம்",
      "வடவள்ளி",
      "துடியலூர்",
      "காளப்பட்டி",
      "கணபதி",
      "கோவைப்புதூர்",
    ],
    logisticsNotice:
      "We provide prompt on-site measurement visits across Coimbatore city, Tiruppur, and surrounding Kongu industrial corridors with clear per-sq-ft sealed quotations.",
    logisticsNoticeTa:
      "கோவை மாநகரம் மற்றும் சுற்றுவட்டார பகுதிகளுக்கு விரைவான நேரடி தள அளவீட்டு வருகை மற்றும் தெளிவான சதுர அடி விலைப்பட்டியல் வழங்குகிறோம்.",
    metaTitleSuffix: "in Coimbatore | Kavi Interior Designer",
    metaTitleSuffixTa: "கோயம்புத்தூரில் | கவி இன்டீரியர் டிசைனர்",
  },

  madurai: {
    slug: "madurai",
    name: "Madurai",
    nameTa: "மதுரை",
    regionType: "Southern Cultural & Commercial Capital",
    regionTypeTa: "தென் தமிழகத்தின் பண்பாட்டு & வணிக மையம்",
    tagline:
      "Durable, heat-insulating interiors and woodwork for independent houses and flats in Madurai.",
    taglineTa: "மதுரையின் தட்பவெப்பத்திற்கு ஏற்ற உறுதியான, வெப்பம் தணிக்கும் இன்டீரியர் சேவைகள்.",
    climateAndMaterialContext:
      "To counter Madurai's tropical warmth, our residential solutions emphasize thermal false ceiling air gaps with Gyproc insulation, natural teakwood and warm walnut finishes, and well-ventilated open-shelf pooja mandapams and display showcases.",
    climateAndMaterialContextTa:
      "மதுரையின் வெப்பத்தை தணிக்க கூரையில் காற்று இடைவெளியுடன் கூடிய ஜிப்சம் ஃபால்ஸ் சீலிங், இயற்கை தேக்கு மர பினிஷிங் மற்றும் தாராளமான காற்று புழக்கம் கொண்ட பூஜை அறைகளை அமைத்து தருகிறோம்.",
    neighborhoods: [
      "KK Nagar",
      "Anna Nagar (Madurai)",
      "SS Colony & Ponmeni",
      "Simmakkal & Meenakshi Temple vicinity",
      "Tallakulam & Chokkikulam",
      "Koodal Nagar",
      "Villapuram & Avaniyapuram",
      "Teppakulam & Anuppanadi",
      "Thirunagar & Harveypatti",
      "Pasumalai & Thiruparankundram Road",
      "Mattuthavani & Surveyor Colony",
      "Othakadai",
    ],
    neighborhoodsTa: [
      "கே.கே. நகர்",
      "அண்ணா நகர் (மதுரை)",
      "எஸ்.எஸ். காலனி & பொன்மேனி",
      "சிம்மக்கல்",
      "தல்லாகுளம் & சொக்கிகுளம்",
      "கூடல் நகர்",
      "வில்லாபுரம் & அவனியாபுரம்",
      "தெப்பக்குளம்",
      "திருநகர்",
      "பசுமலை",
      "மாட்டுத்தாவணி",
      "ஒத்தக்கடை",
    ],
    logisticsNotice:
      "Our dedicated southern regional team visits project sites across Madurai, Dindigul, and Virudhunagar with direct progress photos shared via WhatsApp.",
    logisticsNoticeTa:
      "மதுரை மற்றும் தென் மாவட்ட பணிகளுக்கு எங்கள் நேரடி குழுக்கள் சென்று நேர்த்தியாக பணிகளை செய்து வாட்ஸ்ஆப் மூலம் புகைப்படங்களை பகிர்கின்றனர்.",
    metaTitleSuffix: "in Madurai | Kavi Interior Designer",
    metaTitleSuffixTa: "மதுரையில் | கவி இன்டீரியர் டிசைனர்",
  },
};

export function getAllCitySlugs(): string[] {
  return Object.keys(CITIES_DATA);
}

export function getCityData(slug: string): CityData | undefined {
  return CITIES_DATA[slug];
}
