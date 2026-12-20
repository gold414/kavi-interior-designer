/**
 * Strongly typed service content data model.
 * Each service is driven by this typed object — zero copy-pasted JSX.
 * All draft items (materials, finishes, variants) are marked explicitly for client confirmation.
 * @see PLACEHOLDERS.md
 */

export type ServiceVariant = {
  id: string;
  name: string;
  nameTa: string;
  description: string;
  descriptionTa: string;
  idealFor: string;
  idealForTa: string;
};

export type MaterialFinishGroup = {
  category: string;
  categoryTa: string;
  options: string[];
  optionsTa: string[];
  note?: string;
  noteTa?: string;
};

export type ServiceProcessStep = {
  step: number;
  title: string;
  titleTa: string;
  description: string;
  descriptionTa: string;
};

export type ServiceFAQ = {
  question: string;
  questionTa: string;
  answer: string;
  answerTa: string;
};

export type RelatedProject = {
  title: string;
  titleTa: string;
  category: string;
  categoryTa: string;
  location: string;
  locationTa: string;
  isPlaceholder: boolean;
};

export type ServiceContent = {
  slug: string;
  title: string;
  titleTa: string;
  shortName: string;
  shortNameTa: string;
  oneLineBenefit: string;
  oneLineBenefitTa: string;
  heroDescription: string;
  heroDescriptionTa: string;
  scopeTitle: string;
  scopeTitleTa: string;
  scopeList: string[];
  scopeListTa: string[];
  variantsTitle: string;
  variantsTitleTa: string;
  variantsSubtitle: string;
  variantsSubtitleTa: string;
  variants: ServiceVariant[];
  materialsDraftNotice: string;
  materialsDraftNoticeTa: string;
  materials: MaterialFinishGroup[];
  processTitle: string;
  processTitleTa: string;
  processSteps: ServiceProcessStep[];
  whatWeNeedFromYou: string[];
  whatWeNeedFromYouTa: string[];
  estimatorSlug: string;
  estimatorPreselectKey: string;
  estimatorTeaserTitle: string;
  estimatorTeaserTitleTa: string;
  faqs: ServiceFAQ[];
  metaTitle: string;
  metaTitleTa: string;
  metaDescription: string;
  metaDescriptionTa: string;
  relatedProjects: RelatedProject[];
};

export const SERVICES_DATA: Record<string, ServiceContent> = {
  "modular-kitchen": {
    slug: "modular-kitchen",
    title: "Modular Kitchen Design & Installation",
    titleTa: "மாடுலர் சமையலறை வடிவமைப்பு & நிறுவுதல்",
    shortName: "Modular Kitchen",
    shortNameTa: "மாடுலர் சமையலறை",
    oneLineBenefit: "Ergonomic, moisture-proof kitchens tailored for South Indian cooking styles.",
    oneLineBenefitTa: "தென்னிந்திய சமையல் முறைக்கு உகந்த, ஈரப்பதத்தை தாங்கும் உறுதியான நவீன சமையலறை.",
    heroDescription:
      "Crafted with 30 years of on-site woodworking experience. We build sturdy, moisture-resistant modular kitchens using verified boiling water-proof (BWP) marine plywood, premium acrylic or laminate finishes, and smooth soft-close hardware.",
    heroDescriptionTa:
      "30 ஆண்டுகால மரவேலை அனுபவத்துடன் உருவாக்கப்படுகிறது. உயர்தர BWP மரைன் பிளைவுட், அக்ரிலிக்/லேமினேட் மற்றும் மென்மையான சாஃப்ட்-க்ளோஸ் ஃபிட்டிங்குகளுடன் உங்கள் வீட்டிற்கு ஏற்ற மாடுலர் கிச்சன்.",
    scopeTitle: "What We Cover in Modular Kitchen Execution",
    scopeTitleTa: "மாடுலர் கிச்சன் பணியில் நாங்கள் வழங்குபவை",
    scopeList: [
      "Custom base cabinet modules with heavy-duty tandem boxes and wire baskets",
      "Overhead wall cabinets with hydraulic bi-fold lift-ups and frosted glass shutters",
      "Tall pantry storage units with multiple pull-out wire racks",
      "Chimney duct box framing, exhaust provisions, and hob cut-out sealing",
      "Under-sink moisture guards and stainless steel drip trays",
      "Dedicated multi-tier spice pullouts and cutlery divider trays",
    ],
    scopeListTa: [
      "அதிக எடை தாங்கும் டான்டெம் பாக்ஸ் மற்றும் வயர் பேஸ்கெட்டுகளுடன் கூடிய கீழ் கேபினட்கள்",
      "ஹைட்ராலிக் லிப்ட்-அப் மற்றும் கண்ணாடி கதவுகளுடன் கூடிய மேல் சுவர் கேபினட்கள்",
      "பொருட்கள் சேமிக்க பல அடுக்கு புல்-அவுட் ரேக்குகள் கொண்ட உயரமான பேண்ட்ரி யூனிட்",
      "சிம்னி புகைப்போக்கி மறைப்பு பெட்டி மற்றும் அடுப்பு பகுதி சீலிங்",
      "சிங்க் கீழ் பகுதிக்கு பிரத்யேக ஈரப்பதம் தடுப்பு தகடுகள்",
      "மசாலா பொருட்கள் மற்றும் கரண்டிகள் வைப்பதற்கான தனித்தனி புல்-அவுட் டிரேக்கள்",
    ],
    variantsTitle: "Kitchen Layouts Tailored to Your Floor Plan",
    variantsTitleTa: "உங்கள் இடத்திற்கு ஏற்ற சமையலறை அமைப்புகள்",
    variantsSubtitle:
      "Every kitchen is physically measured on site by our designer to ensure the optimal golden work-triangle between sink, hob, and refrigerator.",
    variantsSubtitleTa:
      "சிங்க், அடுப்பு மற்றும் குளிர்சாதனப் பெட்டி ஆகியவற்றுக்கு இடையேயான சரியான இடைவெளியை உறுதி செய்ய எங்கள் டிசைனர் நேரில் அளவெடுத்து அமைப்பார்.",
    variants: [
      {
        id: "l-shape",
        name: "L-Shaped Kitchen Layout",
        nameTa: "L-வடிவ சமையலறை அமைப்பு",
        description:
          "Utilizes two adjoining walls to create a natural, efficient workflow. Leaves open floor space for dining or movement.",
        descriptionTa:
          "இரண்டு சுவர்களை இணைத்து சமைப்பதற்கு தாராளமான இடவசதியை தரும் அமைப்பு. சிறிய மற்றும் நடுத்தர வீடுகளுக்கு மிகச் சிறந்தது.",
        idealFor: "Ideal for 2BHK and 3BHK apartments with corner kitchen spaces.",
        idealForTa: "2BHK மற்றும் 3BHK அடுக்குமாடி குடியிருப்புகளுக்கு ஏற்றது.",
      },
      {
        id: "u-shape",
        name: "U-Shaped Kitchen Layout",
        nameTa: "U-வடிவ சமையலறை அமைப்பு",
        description:
          "Surrounds the cook with three continuous runs of countertop and cabinetry. Offers maximum storage and prep area.",
        descriptionTa:
          "மூன்று சுவர்களிலும் தாராளமான கவுண்டர்டாப் மற்றும் அதிக சேமிப்பு வசதியை தரும் பிரம்மாண்டமான அமைப்பு.",
        idealFor: "Ideal for spacious independent houses and passionate home cooks.",
        idealForTa: "விசாலமான தனி வீடுகள் மற்றும் பெரிய குடும்பங்களுக்கு ஏற்றது.",
      },
      {
        id: "parallel",
        name: "Parallel / Galley Kitchen",
        nameTa: "இணை (Parallel) சமையலறை அமைப்பு",
        description:
          "Two parallel countertops facing each other. Separates wet prep zones from cooking zones with zero wasted corner space.",
        descriptionTa:
          "ஒன்றுக்கொன்று எதிரெதிரே இரண்டு நடைமேடைகள். மூலைகளில் இடம் வீணாகாமல் சமையல் மற்றும் கழுவும் பகுதியை தனித்தனியாக பிரிக்கிறது.",
        idealFor: "Ideal for long, narrow kitchen rooms in modern urban flats.",
        idealForTa: "நீளமான சமையலறை அறைகளுக்கு மிகவும் பயனுள்ள வடிவம்.",
      },
      {
        id: "straight",
        name: "Straight-Line Kitchen Layout",
        nameTa: "நேர்க்கோட்டு (Straight-Line) சமையலறை",
        description:
          "Compact single-wall installation where sink, hob, and prep area flow along a single run. Maximizes efficiency in tight layouts.",
        descriptionTa: "ஒற்றை சுவரில் அனைத்து கேபினட்களும் அமைக்கப்பட்ட எளிய மற்றும் நேர்த்தியான வடிவம்.",
        idealFor: "Ideal for studio apartments, compact 1BHKs, or open-plan utility zones.",
        idealForTa: "சிறிய வீடுகள் மற்றும் ஸ்டுடியோ பிளாட்டுகளுக்கு உகந்தது.",
      },
      {
        id: "island",
        name: "Island Kitchen Layout",
        nameTa: "தீவு (Island) சமையலறை அமைப்பு",
        description:
          "Includes an independent freestanding island counter for extra prep, quick breakfast dining, or secondary sink.",
        descriptionTa:
          "மையத்தில் ஒரு தனி மேடையுடன் கூடிய அதிநவீன சமையலறை. காலை உணவு மற்றும் சமையல் தயாரிப்புகளுக்கு பயன்படும்.",
        idealFor: "Ideal for luxury villas and open-concept living homes.",
        idealForTa: "சொகுசு பங்களாக்கள் மற்றும் திறந்தவெளி ஹால் கொண்ட வீடுகளுக்கு ஏற்றது.",
      },
    ],
    materialsDraftNotice:
      "DRAFT LIST FOR CLIENT CONFIRMATION: Specific brands (e.g. Century, Greenply, Merino, Hettich, Ebco, Hafele) and grades will be confirmed on the itemized quotation.",
    materialsDraftNoticeTa:
      "வாடிக்கையாளர் உறுதிப்படுத்தலுக்கான வரைவுப் பட்டியல்: குறிப்பிட்ட பிராண்டுகள் மற்றும் தரம் நேரடி விலைப்பட்டியலில் உறுதி செய்யப்படும்.",
    materials: [
      {
        category: "Core Cabinet Material (Carcase)",
        categoryTa: "உட்புற மரப்பலகை (Core Board)",
        options: [
          "IS:710 Boiling Water Proof (BWP) Marine Plywood (Recommended for sink and wet zones)",
          "IS:303 Moisture Resistant (MR) Plywood for overhead dry cabinets",
          "High-Density High-Moisture-Resistance (HDHMR) boards for precision CNC routing",
        ],
        optionsTa: [
          "IS:710 கொதிநீர் தாங்கும் BWP மரைன் பிளைவுட் (ஈரப்பதம் உள்ள பகுதிக்கு சிறந்தது)",
          "IS:303 ஈரப்பதம் தாங்கும் MR பிளைவுட் (உலர்ந்த மேல் கேபினட்களுக்கு)",
          "அதிக அடர்த்தி கொண்ட HDHMR பலகைகள்",
        ],
        note: "We do not recommend particle board for South Indian kitchens due to daily wet grinding and moisture.",
        noteTa: "தென்னிந்திய சமையலறைகளுக்கு பார்ட்டிகிள் போர்டுகளை நாங்கள் பரிந்துரைப்பதில்லை.",
      },
      {
        category: "Shutter Finishes & Surfaces",
        categoryTa: "வெளிப்புற கதவு பூச்சுகள் (Finishes)",
        options: [
          "High-gloss Acrylic shutters with seamless laser-edge banding",
          "Scratch-resistant 1mm PVC Laminates (Matte, Gloss, or Textured Suede)",
          "PU (Polyurethane) Lacquered painted shutters with grooved handle-less profiles",
          "Glass shutters with slim aluminium profile frames",
        ],
        optionsTa: [
          "பளபளப்பான அக்ரிலிக் (Acrylic) கதவுகள் மற்றும் லேசர் விளிம்பு பட்டை",
          "கீறல் விழாத 1mm PVC லேமினேட் (மேட், பளபளப்பு அல்லது டெக்ஸ்ச்சர்)",
          "PU பெயிண்ட் பூசப்பட்ட ஹேண்டில் இல்லாத நவீன கதவுகள்",
          "மெல்லிய அலுமினிய பிரேம் கொண்ட கண்ணாடி கதவுகள்",
        ],
      },
      {
        category: "Hardware & Mechanisms",
        categoryTa: "ஃபிட்டிங்குகள் & பாகங்கள் (Hardware)",
        options: [
          "SS 304 Grade rust-resistant soft-close hinges (105° and 165° wide opening)",
          "Double-wall soft-close tandem drawer systems with 35kg to 50kg load capacity",
          "Hydraulic gas struts and bi-fold Aventos lift-up mechanisms for wall units",
          "Concealed Gola profile aluminium handles or sleek edge-pull handles",
        ],
        optionsTa: [
          "துருப்பிடிக்காத SS 304 கிரேடு சாஃப்ட்-க்ளோஸ் கீல்கள் (Hinges)",
          "35 முதல் 50 கிலோ எடை தாங்கும் மென்மையான டான்டெம் டிராயர்கள்",
          "ஹைட்ராலிக் லிப்ட்-அப் கருவிகள்",
          "மறைமுக அலுமினிய கோலா (Gola) கைப்பிடிகள்",
        ],
      },
    ],
    processTitle: "Our Modular Kitchen Execution Process",
    processTitleTa: "மாடுலர் கிச்சன் பணி செயல்முறை",
    processSteps: [
      {
        step: 1,
        title: "Site Visit & Laser Measurement",
        titleTa: "நேரடி தள ஆய்வு & லேசர் அளவீடு",
        description:
          "Our designer visits your kitchen, measures every wall to the millimeter, checks plumbing inlet/outlet points, gas cylinder location, and electrical switch sockets.",
        descriptionTa:
          "எங்கள் டிசைனர் நேரில் வந்து சுவர்கள், பிளம்பிங் பைப், கேஸ் சிலிண்டர் இடம் மற்றும் மின் இணைப்புகளை துல்லியமாக அளவிடுகிறார்.",
      },
      {
        step: 2,
        title: "Layout Plan & Itemized Quotation",
        titleTa: "வடிவமைப்பு & விரிவான விலைப்பட்டியல்",
        description:
          "You receive a transparent quote listing exact cabinet dimensions, area in sq.ft, core material grade, shutter finish, and hardware breakdown.",
        descriptionTa:
          "அளவு, சதுர அடி பரப்பளவு, பொருட்கள், கதவு பினிஷிங் மற்றும் உதிரிபாகங்கள் விபரங்களுடன் வெளிப்படையான விலைப்பட்டியல் வழங்கப்படுகிறது.",
      },
      {
        step: 3,
        title: "Approval & Factory Production",
        titleTa: "ஒப்புதல் & துல்லிய உற்பத்தி",
        description:
          "Once you approve the sealed quotation, modules are precision-cut and edge-banded by our specialized woodwork team.",
        descriptionTa:
          "விலைப்பட்டியலை நீங்கள் உறுதி செய்தவுடன், எங்கள் அனுபவமிக்க குழுவினர் துல்லியமாக கேபினட்களை உருவாக்குகின்றனர்.",
      },
      {
        step: 4,
        title: "On-Site Installation & WhatsApp Proofs",
        titleTa: "நேரடி பொருத்துதல் & வாட்ஸ்ஆப் அப்டேட்ஸ்",
        description:
          "The dedicated team installs base modules, countertops, and overhead units on site with continuous photo updates sent to your WhatsApp.",
        descriptionTa:
          "ஒதுக்கப்பட்ட எங்கள் குழு உங்கள் வீட்டில் நேர்த்தியாக பொருத்துகிறது; ஒவ்வொரு கட்டத்திலும் வாட்ஸ்ஆப்பில் புகைப்படங்கள் அனுப்பப்படும்.",
      },
    ],
    whatWeNeedFromYou: [
      "Rough floor plan or room dimensions (if available)",
      "Current kitchen photos or reference design pictures you like",
      "Preferred appliance list (hob size, chimney width, refrigerator model, microwave/OTG)",
      "Target project completion timeframe",
    ],
    whatWeNeedFromYouTa: [
      "சமையலறை வரைபடம் அல்லது தோராயமான அளவு (இருந்தால்)",
      "தற்போதைய சமையலறை புகைப்படங்கள் அல்லது நீங்கள் விரும்பும் மாதிரி படங்கள்",
      "பயன்படுத்த உள்ள சாதனங்களின் விபரம் (அடுப்பு, சிம்னி அளவு, ஃப்ரிட்ஜ்)",
      "பணிகள் முடிய நீங்கள் எதிர்பார்க்கும் கால அளவு",
    ],
    estimatorSlug: "modular-kitchen",
    estimatorPreselectKey: "modular-kitchen",
    estimatorTeaserTitle: "Estimate Your Modular Kitchen Cost",
    estimatorTeaserTitleTa: "உங்கள் மாடுலர் கிச்சன் செலவை உடனே கணக்கிடுங்கள்",
    faqs: [
      {
        question: "How long does it take to complete a modular kitchen installation?",
        questionTa: "ஒரு மாடுலர் கிச்சன் அமைத்து முடிக்க எத்தனை நாட்கள் ஆகும்?",
        answer:
          "Typically, after site measurement and design approval, module production and on-site fitting take between 2 to 3 weeks depending on the kitchen size and finish selection.",
        answerTa:
          "நேரடி அளவீடு மற்றும் வடிவமைப்பு உறுதி செய்யப்பட்ட பிறகு, சமையலறை அளவு மற்றும் பினிஷிங்கைப் பொறுத்து பொதுவாக 2 முதல் 3 வாரங்களில் பணிகள் முடிக்கப்படும்.",
      },
      {
        question: "Can modular kitchens withstand Indian water washing and turmeric stains?",
        questionTa: "நீர் பயன்பாடு மற்றும் மஞ்சள் கறைகளை இந்த சமையலறைகள் தாங்குமா?",
        answer:
          "Yes. We strictly use BWP IS:710 Marine Plywood for sink modules and recommend high-grade stain-resistant acrylic or PVC laminates that wipe clean with mild soap water.",
        answerTa:
          "ஆம், நிச்சயம். சிங்க் பகுதிக்கு 100% கொதிநீர் தாங்கும் BWP மரைன் பிளைவுட் பயன்படுத்துகிறோம். கறைகளை எளிதில் துடைத்து நீக்கக்கூடிய உயர்தர அக்ரிலிக்/லேமினேட் பூச்சுகளை பரிந்துரைக்கிறோம்.",
      },
      {
        question: "Do you install granite countertops and chimneys as well?",
        questionTa: "கிரானைட் கவுண்டர்டாப் மற்றும் சிம்னி அமைக்கும் பணிகளையும் செய்வீர்களா?",
        answer:
          "Yes. Our team handles complete turnkey modular kitchen execution including granite/quartz template cutting, sink fixing, chimney duct framing, and electrical provisions.",
        answerTa:
          "ஆம். கிரானைட்/குவார்ட்ஸ் அமைத்தல், சிங்க் பொருத்துதல், சிம்னி டக்ட் மறைப்பு மற்றும் மின் இணைப்புகள் உட்பட முழு பணிகளையும் எங்கள் குழு செய்கிறது.",
      },
      {
        question: "Is the final kitchen price confirmed before work starts?",
        questionTa: "வேலை தொடங்குவதற்கு முன்பே இறுதி விலை உறுதி செய்யப்படுமா?",
        answer:
          "Yes. After the site measurement visit, we issue an itemized, sealed quotation with all dimensions and per-sq-ft rates. Work begins only upon your sign-off.",
        answerTa:
          "ஆம். தள அளவீட்டிற்குப் பிறகு அனைத்து சதுர அடி அளவுகள் மற்றும் விலையுடன் கூடிய விரிவான விலைப்பட்டியல் வழங்கப்படும். நீங்கள் ஒப்புதல் அளித்த பின்னரே பணி தொடங்கும்.",
      },
    ],
    metaTitle: "Modular Kitchen Interior Designer in Tamil Nadu | 30 Years Experience",
    metaTitleTa: "மாடுலர் சமையலறை வடிவமைப்பு தமிழ்நாடு | கவி இன்டீரியர் டிசைனர்",
    metaDescription:
      "Custom modular kitchens in Tamil Nadu. L-shape, U-shape, parallel, and straight layouts using BWP Marine Plywood, acrylic finishes, and soft-close fittings. Free site visit estimate.",
    metaDescriptionTa:
      "தமிழ்நாடு முழுவதும் உயர்தர மாடுலர் சமையலறை வடிவமைப்பு. BWP மரைன் பிளைவுட், அக்ரிலிக் மற்றும் சாஃப்ட்-க்ளோஸ் ஃபிட்டிங்குகளுடன் உங்கள் வீட்டிற்கு ஏற்ற கிச்சன். இலவச நேரடி தள மதிப்பீடு.",
    relatedProjects: [
      {
        title: "Modern Acrylic L-Shaped Modular Kitchen",
        titleTa: "நவீன அக்ரிலிக் L-வடிவ மாடுலர் சமையலறை",
        category: "Modular Kitchen",
        categoryTa: "மாடுலர் சமையலறை",
        location: "Chennai",
        locationTa: "சென்னை",
        isPlaceholder: true,
      },
      {
        title: "Parallel Galley Kitchen with Quartz Countertop",
        titleTa: "குவார்ட்ஸ் மேடையுடன் கூடிய இணை சமையலறை",
        category: "Modular Kitchen",
        categoryTa: "மாடுலர் சமையலறை",
        location: "Coimbatore",
        locationTa: "கோயம்புத்தூர்",
        isPlaceholder: true,
      },
      {
        title: "Contemporary U-Shaped Kitchen with Breakfast Bar",
        titleTa: "பிரேக்பாஸ்ட் மேடையுடன் கூடிய U-வடிவ கிச்சன்",
        category: "Modular Kitchen",
        categoryTa: "மாடுலர் சமையலறை",
        location: "Madurai",
        locationTa: "மதுரை",
        isPlaceholder: true,
      },
    ],
  },

  "tv-unit": {
    slug: "tv-unit",
    title: "TV Units, Wall Panelling & Showcases",
    titleTa: "டிவி யூனிட்கள், சுவர் அலங்கார பேனல்கள் & ஷோகேஸ்கள்",
    shortName: "TV Units & Showcases",
    shortNameTa: "டிவி யூனிட்கள் & ஷோகேஸ்கள்",
    oneLineBenefit:
      "Elegant entertainment centres with concealed wiring and warm ambient illumination.",
    oneLineBenefitTa: "மின் கம்பிகள் வெளியே தெரியாத, கண்கவர் பின்னொளியுடன் கூடிய நவீன டிவி யூனிட்கள்.",
    heroDescription:
      "Transform your living hall or master bedroom with customized entertainment wall units. From minimalist floating consoles to floor-to-ceiling fluted wood panelling with ambient LED strip profiles and display showcases, we design every unit to match your TV dimensions and storage preferences.",
    heroDescriptionTa:
      "உங்கள் ஹால் அல்லது படுக்கையறையை நவீன பொழுதுபோக்கு மையமாக மாற்றுங்கள். ஃப்ளோட்டிங் கன்சோல்கள், ஃப்ளூட்டட் மர பேனல்கள், எல்இடி விளக்குகள் மற்றும் கண்ணாடி ஷோகேஸ்களுடன் உங்கள் டிவி அளவுக்கு ஏற்ப வடிவமைக்கிறோம்.",
    scopeTitle: "What We Cover in TV Showcase & Wall Panelling",
    scopeTitleTa: "டிவி ஷோகேஸ் மற்றும் வால் பேனலிங் பணிகளில் நாங்கள் வழங்குபவை",
    scopeList: [
      "Complete concealment of power cords, set-top box wires, HDMI cables, and soundbar wires",
      "Sturdy back wall panelling with termite-treated engineered ply or HDHMR boards",
      "Floating consoles with smooth push-to-open or soft-close drop-down storage shutters",
      "Concealed warm-white LED profile cove lighting with independent dimmer drivers",
      "Integrated display showcases with toughened glass shelves and spot lighting for artefacts",
      "Reinforced heavy-duty mounting blocks capable of supporting up to 85-inch television panels",
    ],
    scopeListTa: [
      "செட்-டாப் பாக்ஸ், சவுண்ட்பார் மற்றும் பவர் வயர்கள் வெளியே தெரியாத முழுமையான மறைப்பு",
      "கரையான்கள் அரிக்காத உறுதியான பின்புற சுவர் அலங்கார மர பேனல்கள்",
      "சாஃப்ட்-க்ளோஸ் அல்லது புஷ்-டு-ஓபன் முறையில் இயங்கும் மிதக்கும் டிராயர்கள் (Floating Console)",
      "மறைமுக வார்ம்-ஒயிட் எல்இடி ப்ரொஃபைல் விளக்கு அமைப்புகள்",
      "கலைப்பொருட்கள் மற்றும் நினைவுப் பரிசுகள் வைக்க கண்ணாடி அலமாரிகள் மற்றும் ஸ்பாட்லைட்கள்",
      "85 இன்ச் டிவி வரை தாங்கக்கூடிய உறுதியான பலப்படுத்தப்பட்ட மவுண்டிங் அமைப்புகள்",
    ],
    variantsTitle: "Custom Entertainment Unit Styles",
    variantsTitleTa: "டிவி யூனிட் வடிவமைப்பு வகைகள்",
    variantsSubtitle:
      "Choose from sleek minimalist floating profiles or grand living-room statement feature walls designed to fit your room dimensions perfectly.",
    variantsSubtitleTa:
      "உங்கள் அறையின் அளவிற்கு ஏற்ப எளிய மிதக்கும் கன்சோல் முதல் பிரம்மாண்டமான சுவர் பேனல்கள் வரை நீங்கள் தேர்வு செய்யலாம்.",
    variants: [
      {
        id: "fluted-louvers",
        name: "Fluted Charcoal & Teak Panelling",
        nameTa: "ஃப்ளூட்டட் மர & சார்கோல் பேனலிங்",
        description:
          "Modern acoustic vertical fluted louvers paired with natural woodgrain veneers or matte stone-finish laminates for a high-end luxury focal point.",
        descriptionTa: "செங்குத்தான நவீன ஃப்ளூட்டட் மர பேனல்கள் மற்றும் மேட் பினிஷ் இணைந்த ஆடம்பரமான சுவர் தோற்றம்.",
        idealFor: "Ideal for contemporary living rooms and central feature walls.",
        idealForTa: "நவீன ஹால் மற்றும் முதன்மை சுவர்களுக்கு மிகவும் உகந்தது.",
      },
      {
        id: "minimalist-floating",
        name: "Minimalist Floating Console",
        nameTa: "மினிமலிஸ்ட் ஃப்ளோட்டிங் கன்சோல்",
        description:
          "Wall-hung console with zero floor touch for effortless robot-vacuum and broom cleaning. Clean lines with seamless wire pass-through ducts.",
        descriptionTa:
          "தரையோடு ஒட்டாமல் சுவரில் அந்தரத்தில் தொங்கும் நேர்த்தியான கன்சோல். வீட்டை எளிதாக பெருக்கி சுத்தம் செய்யலாம்.",
        idealFor: "Ideal for compact apartments and modern master bedrooms.",
        idealForTa: "சிறிய பிளாட்டுகள் மற்றும் படுக்கையறைகளுக்கு ஏற்றது.",
      },
      {
        id: "backlit-showcase",
        name: "Backlit Glass & Trophy Showcase",
        nameTa: "பின்னொளி கண்ணாடி ஷோகேஸ்",
        description:
          "Integrated tall side cabinets with tinted or fluted glass doors, concealed warm LED illumination, and display niches for books and awards.",
        descriptionTa:
          "பக்கவாட்டில் கண்ணாடி கதவுகள், அழகான எல்இடி விளக்குகள் மற்றும் கோப்பைகள், புத்தகங்கள் வைக்கும் அலமாரிகள்.",
        idealFor: "Ideal for families with cherished artefacts, books, and mementos.",
        idealForTa: "நினைவுப் பரிசுகள் மற்றும் புத்தகங்கள் வைக்க விரும்பும் குடும்பங்களுக்கு சிறந்தது.",
      },
      {
        id: "multi-media-unit",
        name: "Full Media Storage Center",
        nameTa: "முழு மல்டிமீடியா சேமிப்பு யூனிட்",
        description:
          "Comprehensive cabinetry with dedicated compartments for gaming consoles, subwoofers, routers, and concealed drawer storage for board games and cables.",
        descriptionTa:
          "கேமிங் பாக்ஸ், சப்-வூஃபர், வைஃபை ரூட்டர் மற்றும் கேபிள்களை பத்திரமாக சேமிக்க பல அறைகள் கொண்ட யூனிட்.",
        idealFor: "Ideal for cinema-buff families and dedicated entertainment zones.",
        idealForTa: "ஹோம் தியேட்டர் மற்றும் பெரிய டிவி கொண்ட வீடுகளுக்கு சிறந்தது.",
      },
    ],
    materialsDraftNotice:
      "DRAFT LIST FOR CLIENT CONFIRMATION: Louver profiles, laminate sheets, and LED drivers are confirmed on the itemized quotation.",
    materialsDraftNoticeTa:
      "வாடிக்கையாளர் உறுதிப்படுத்தலுக்கான வரைவுப் பட்டியல்: குறிப்பிட்ட பிராண்டுகள் நேரடி விலைப்பட்டியலில் உறுதி செய்யப்படும்.",
    materials: [
      {
        category: "Substrate & Core Framework",
        categoryTa: "உட்புற மரக்கட்டமைப்பு",
        options: [
          "High-Density High-Moisture-Resistance (HDHMR) boards for zero-warp precision routing",
          "IS:303 Commercial Plywood for heavy-duty structural framework",
          "WPC (Wood Polymer Composite) louvers for termite and water immunity",
        ],
        optionsTa: [
          "வளைந்து கொடுக்காத அதிக அடர்த்தி கொண்ட HDHMR பலகைகள்",
          "உறுதியான கட்டமைப்புக்கு IS:303 கமர்ஷியல் பிளைவுட்",
          "கரையான்கள் அரிக்காத WPC லூவர்கள்",
        ],
      },
      {
        category: "Surfaces & Aesthetic Finishes",
        categoryTa: "வெளிப்புற அலங்கார பூச்சுகள்",
        options: [
          "Textured Charcoal louvers and Charcoal slatted accent panels",
          "Matte finish anti-fingerprint 1mm laminates (Stone, Marble, Woodgrain textures)",
          "Smoked grey or bronze tinted toughened glass with black aluminium frames",
          "Warm Teak / Walnut natural wood veneer with clear PU coat",
        ],
        optionsTa: [
          "நவீன சார்கோல் லூவர்கள் மற்றும் மர நிற பேனல்கள்",
          "கைரேகை படியாத மேட் பினிஷ் 1mm லேமினேட்டுகள் (கல், மார்பிள், மர அமைப்புகள்)",
          "கருப்பு அலுமினிய பிரேம் கொண்ட டின்டெட் கண்ணாடி",
          "நேச்சுரல் தேக்கு / வால்நட் வுட் வீனியர் மற்றும் PU கோட்டிங்",
        ],
      },
      {
        category: "Electrical & Illumination Details",
        categoryTa: "மின்சார & விளக்கு அமைப்புகள்",
        options: [
          "3000K Warm-White continuous COB / LED profile strips with milk-white silicon diffusers",
          "Branded 12V / 24V constant voltage power drivers with short-circuit protection",
          "Concealed PVC conduit channels embedded behind the panelling for wire pulling",
        ],
        optionsTa: [
          "கண்களை கூசாத 3000K வார்ம்-ஒயிட் எல்இடி ஸ்ட்ரிப் விளக்குகள்",
          "பாதுகாப்பான 12V/24V பவர் அடாப்டர்கள்",
          "சுவருக்குள் செல்லும் மறைமுக வயரிங் பைப் அமைப்புகள்",
        ],
      },
    ],
    processTitle: "How We Design & Build Your TV Unit",
    processTitleTa: "டிவி யூனிட் வடிவமைக்கும் படிநிலைகள்",
    processSteps: [
      {
        step: 1,
        title: "TV & Wall Dimension Measurement",
        titleTa: "டிவி மற்றும் சுவர் அளவீடு",
        description:
          "We measure your wall length, ceiling height, viewing angle from your sofa, TV screen dimensions, and note existing electrical points.",
        descriptionTa:
          "சுவரின் நீள அகலம், சீலிங் உயரம், சோபாவில் இருந்து பார்க்கும் கோணம் மற்றும் டிவி அளவுகளை துல்லியமாக அளவிடுகிறோம்.",
      },
      {
        step: 2,
        title: "2D Layout & Material Selection",
        titleTa: "வடிவமைப்பு & பொருட்கள் தேர்வு",
        description:
          "You select fluted panels, laminates, and lighting options. We provide a transparent itemized quotation with sq.ft costs and hardware breakdown.",
        descriptionTa:
          "பேனல்கள், லேமினேட் மற்றும் விளக்குகளை நீங்கள் தேர்வு செய்யலாம். சதுர அடி விபரங்களுடன் வெளிப்படையான விலைப்பட்டியல் தரப்படுகிறது.",
      },
      {
        step: 3,
        title: "Framing & Electrical Concealment",
        titleTa: "கட்டமைப்பு & வயரிங் மறைப்பு",
        description:
          "The team securely mounts the back panelling and embeds internal conduit channels so no wires will ever hang loose.",
        descriptionTa:
          "சுவரில் மர பேனல்கள் பொருத்தப்பட்டு, வயர்கள் வெளியே தெரியாதவாறு உள்ளேயே பாதுகாப்பாக மறைக்கப்படுகின்றன.",
      },
      {
        step: 4,
        title: "Console Mounting & LED Testing",
        titleTa: "கன்சோல் பொருத்துதல் & சோதனை",
        description:
          "Floating consoles and display cabinets are fixed, LED profiles tested, and final polish inspected with photos sent via WhatsApp.",
        descriptionTa:
          "மிதக்கும் டிராயர்கள் பொருத்தப்பட்டு, எல்இடி விளக்குகள் பரிசோதிக்கப்பட்டு நேர்த்தியாக உங்களிடம் ஒப்படைக்கப்படும்.",
      },
    ],
    whatWeNeedFromYou: [
      "TV model or diagonal screen size (e.g. 55-inch, 65-inch, 75-inch)",
      "Photo of the proposed living room wall and sofa position",
      "List of peripheral devices (soundbar, set-top box, gaming console)",
      "Preferred aesthetic (minimalist floating or full-wall fluted panelling)",
    ],
    whatWeNeedFromYouTa: [
      "உங்கள் டிவி அளவு (எ.கா: 55 இன்ச், 65 இன்ச்)",
      "டிவி வைக்க உள்ள சுவரின் புகைப்படம் மற்றும் சோபா இருக்கும் இடம்",
      "பயன்படுத்த உள்ள கூடுதல் சாதனங்கள் (சவுண்ட்பார், செட்-டாப் பாக்ஸ் போன்றவை)",
      "நீங்கள் விரும்பும் பாணி (எளிய மிதக்கும் கன்சோல் அல்லது முழு சுவர் பேனல்)",
    ],
    estimatorSlug: "tv-unit",
    estimatorPreselectKey: "tv-unit",
    estimatorTeaserTitle: "Calculate TV Unit & Showcase Cost Range",
    estimatorTeaserTitleTa: "டிவி யூனிட் செலவை உடனடியாக கணக்கிடுங்கள்",
    faqs: [
      {
        question: "Can I mount a heavy 65-inch or 75-inch TV on the panelling?",
        questionTa: "65 அல்லது 75 இன்ச் பெரிய டிவியை இந்த பேனலில் பொருத்த முடியுமா?",
        answer:
          "Yes. We anchor high-density marine plywood mounting blocks directly to the brick or concrete wall behind the decorative panelling, ensuring safety for TVs up to 85 inches.",
        answerTa:
          "ஆம், தாராளமாக பொருத்தலாம். அலங்கார பேனலுக்கு பின்னால் உள்ள கான்கிரீட் சுவரோடு உறுதியான மர பிளாக்குகளை பொருத்துவதால் 85 இன்ச் டிவி வரை பாதுகாப்பாக தாங்கும்.",
      },
      {
        question: "Will any wires or cords be visible after installation?",
        questionTa: "பொருத்திய பிறகு டிவி மற்றும் செட்-டாப் பாக்ஸ் வயர்கள் வெளியே தெரியுமா?",
        answer:
          "No. All wires (power, HDMI, audio, internet) run through concealed PVC conduits behind the wall panelling directly into the floating console compartments.",
        answerTa:
          "இல்லை, எந்த வயரும் வெளியே தெரியாது. அனைத்து கம்பிகளும் சுவருக்குள் செல்லும் பைப் வழியாக கீழே உள்ள கன்சோலுக்குள் பாதுகாப்பாக மறைக்கப்படும்.",
      },
      {
        question: "How long does a TV wall unit take to complete on site?",
        questionTa: "ஒரு டிவி வால் யூனிட் செய்து முடிக்க எத்தனை நாட்கள் ஆகும்?",
        answer:
          "Standard TV wall units are typically completed within 4 to 7 working days once measurements and material choices are finalized.",
        answerTa:
          "அளவீடு மற்றும் பொருட்கள் தேர்வு செய்யப்பட்ட பிறகு, வழக்கமாக 4 முதல் 7 வேலை நாட்களில் டிவி யூனிட் பணிகள் முழுமையாக முடிக்கப்படும்.",
      },
    ],
    metaTitle: "Custom TV Units & Wall Panelling in Tamil Nadu | Kavi Interior Designer",
    metaTitleTa: "நவீன டிவி யூனிட்கள் & சுவர் பேனல்கள் தமிழ்நாடு | கவி இன்டீரியர்",
    metaDescription:
      "Modern TV wall units, floating consoles, fluted charcoal panelling, and backlit showcases across Tamil Nadu. Clean wire concealment and premium finishes. Free measurement quote.",
    metaDescriptionTa:
      "தமிழ்நாடு முழுவதும் நவீன டிவி யூனிட் வடிவமைப்பு. ஃப்ளோட்டிங் கன்சோல்கள், ஃப்ளூட்டட் மர பேனல்கள் மற்றும் மறைமுக வயரிங். இலவச நேரடி தள அளவீடு மற்றும் மதிப்பீடு.",
    relatedProjects: [
      {
        title: "Fluted Charcoal & Teak Wall Panelling with Ambient Glow",
        titleTa: "சார்கோல் & தேக்கு ஃப்ளூட்டட் சுவர் பேனலிங்",
        category: "TV Units",
        categoryTa: "டிவி யூனிட்கள்",
        location: "Salem",
        locationTa: "சேலம்",
        isPlaceholder: true,
      },
      {
        title: "Minimalist Floating TV Console with Soundbar Niche",
        titleTa: "சவுண்ட்பார் வசதியுடன் கூடிய மிதக்கும் டிவி கன்சோல்",
        category: "TV Units",
        categoryTa: "டிவி யூனிட்கள்",
        location: "Chennai",
        locationTa: "சென்னை",
        isPlaceholder: true,
      },
      {
        title: "Full Living Room Entertainment Showcase & Book Display",
        titleTa: "ஹால் பொழுதுபோக்கு ஷோகேஸ் மற்றும் புத்தக அலமாரி",
        category: "TV Units",
        categoryTa: "டிவி யூனிட்கள்",
        location: "Madurai",
        locationTa: "மதுரை",
        isPlaceholder: true,
      },
    ],
  },

  residential: {
    slug: "residential",
    title: "Complete Residential Interior Design",
    titleTa: "முழுமையான குடியிருப்பு இன்டீரியர் வடிவமைப்பு",
    shortName: "Residential Interiors",
    shortNameTa: "குடியிருப்பு இன்டீரியர்",
    oneLineBenefit:
      "Turnkey home interiors for flats, independent villas, and row houses across Tamil Nadu.",
    oneLineBenefitTa: "பிளாட்டுகள் மற்றும் தனி வீடுகளுக்கான முழுமையான இன்டீரியர் வடிவமைப்பு சேவைகள்.",
    heroDescription:
      "With 30 years of hands-on site experience, we provide complete interior woodwork and finishing for Tamil families. From living hall showcases and modular kitchens to custom wardrobes, prayer units, and ambient false ceilings, our allocated in-house team executes every corner with care.",
    heroDescriptionTa:
      "30 ஆண்டுகால நேரடி கள அனுபவத்துடன், தமிழ்நாடு முழுவதும் வீடுகளுக்கு தேவையான முழுமையான மரவேலைகள், மாடுலர் கிச்சன், வார்ட்ரோப், பூஜை அறை மற்றும் ஃபால்ஸ் சீலிங் பணிகளை எங்களின் நேரடி குழுவினர் பொறுப்புடன் செய்கின்றனர்.",
    scopeTitle: "Full Home Interior Capabilities",
    scopeTitleTa: "முழு வீட்டிற்குமான எங்கள் சேவைகள்",
    scopeList: [
      "Complete living & dining area woodwork: TV showcase, foyer shoe rack, partition louvers",
      "Custom prayer units (Pooja Mandapam) with carved jali screens and brass fittings",
      "Ergonomic modular kitchen with boiling water-proof (BWP) marine ply construction",
      "Floor-to-ceiling bedroom wardrobes with integrated lofts and vanity mirrors",
      "Gypsum false ceilings with concealed energy-efficient LED cove illumination",
      "Interior wall putty skimming, primer application, and premium washable emulsion painting",
    ],
    scopeListTa: [
      "ஹால் மற்றும் டைனிங் மரவேலைகள்: டிவி ஷோகேஸ், காலணி ரேக், ஹால் தடுப்பு பேனல்கள்",
      "மர வேலைப்பாடுகள் மற்றும் ஜாலி டிசைனுடன் கூடிய நேர்த்தியான பூஜை அறைகள்",
      "நீடித்து உழைக்கும் BWP மரைன் பிளைவுட் மாடுலர் சமையலறை",
      "லாஃப்ட் வசதியுடன் கூடிய படுக்கையறை வார்ட்ரோப்கள் மற்றும் டிரஸ்ஸிங் டேபிள்கள்",
      "எல்இடி விளக்குகள் கொண்ட நேர்த்தியான ஜிப்சம் ஃபால்ஸ் சீலிங்",
      "சுவர் புட்டி, பிரைமர் மற்றும் உயர்தர வாஷபிள் பெயிண்டிங் பணிகள்",
    ],
    variantsTitle: "Residential Packages by Home Type",
    variantsTitleTa: "வீட்டு வகைகளுக்கு ஏற்ற இன்டீரியர் திட்டங்கள்",
    variantsSubtitle:
      "Whether moving into a new apartment or renovating an ancestral family house, our team customizes every room to fit your living habits.",
    variantsSubtitleTa:
      "புதிய அடுக்குமாடி குடியிருப்பாக இருந்தாலும் அல்லது பழைய வீட்டை புதுப்பிப்பதாக இருந்தாலும் உங்கள் விருப்பப்படி செய்து தருகிறோம்.",
    variants: [
      {
        id: "2bhk-flat",
        name: "2BHK Apartment Interior Package",
        nameTa: "2BHK அடுக்குமாடி குடியிருப்பு திட்டம்",
        description:
          "Space-optimized layout with compact modular kitchen, 2 bedroom wardrobes with lofts, living TV unit, and ceiling lighting.",
        descriptionTa:
          "இடத்தை மிச்சப்படுத்தும் மாடுலர் கிச்சன், 2 படுக்கையறை வார்ட்ரோப்கள், ஹால் டிவி யூனிட் மற்றும் ஃபால்ஸ் சீலிங்.",
        idealFor: "Ideal for nuclear families and first-time flat owners.",
        idealForTa: "சிறிய குடும்பங்கள் மற்றும் புதிய பிளாட் வாங்கியவர்களுக்கு ஏற்றது.",
      },
      {
        id: "3bhk-flat",
        name: "3BHK Premium Apartment Interior",
        nameTa: "3BHK பிரீமியம் பிளாட் இன்டீரியர்",
        description:
          "Full-fledged interior transformation including master suite walk-in wardrobe, acrylic kitchen with pantry, foyer partition, and pooja unit.",
        descriptionTa:
          "மாஸ்டர் பெட்ரூம் வார்ட்ரோப், அக்ரிலிக் கிச்சன், பேண்ட்ரி யூனிட், வரவேற்பு பகுதி அலங்காரம் மற்றும் பூஜை அறை.",
        idealFor: "Ideal for 3BHK flats and duplex homes.",
        idealForTa: "3BHK பிளாட்டுகள் மற்றும் டூப்ளக்ஸ் வீடுகளுக்கு சிறந்தது.",
      },
      {
        id: "independent-villa",
        name: "Independent House / Villa Interior",
        nameTa: "தனி வீடு / வில்லா முழு இன்டீரியர்",
        description:
          "Comprehensive turnkey execution for sprawling homes: large island kitchen, living double-height panelling, home office, and extensive wardrobe woodwork.",
        descriptionTa:
          "பெரிய வீடுகளுக்கான முழுமையான வேலைப்பாடு: ஐலேண்ட் கிச்சன், ஹால் சுவர் அலங்காரங்கள் மற்றும் அனைத்து அறைகளுக்கான மரவேலைகள்.",
        idealFor: "Ideal for independent houses and luxury bungalows.",
        idealForTa: "தனி பங்களாக்கள் மற்றும் பெரிய வீடுகளுக்கு ஏற்றது.",
      },
    ],
    materialsDraftNotice:
      "DRAFT LIST FOR CLIENT CONFIRMATION: Material specifications are measured and sealed on the written quotation.",
    materialsDraftNoticeTa:
      "வாடிக்கையாளர் உறுதிப்படுத்தலுக்கான வரைவுப் பட்டியல்: குறிப்பிட்ட பிராண்டுகள் விலைப்பட்டியலில் உறுதி செய்யப்படும்.",
    materials: [
      {
        category: "Structural Woodwork Materials",
        categoryTa: "கட்டமைப்பு மரப் பொருட்கள்",
        options: [
          "IS:710 BWP Marine Plywood for kitchens and wet zones",
          "IS:303 Commercial Plywood for bedroom wardrobes and lofts",
          "HDHMR moisture-resistant core panels for CNC cut pooja jalis",
        ],
        optionsTa: [
          "ஈரப்பதம் உள்ள பகுதிகளுக்கு IS:710 BWP மரைன் பிளைவுட்",
          "வார்ட்ரோப் மற்றும் லாஃப்ட்டிற்கு IS:303 கமர்ஷியல் பிளைவுட்",
          "பூஜை அறை ஜாலி டிசைன்களுக்கு HDHMR பலகைகள்",
        ],
      },
      {
        category: "Decorative Surfaces & Textures",
        categoryTa: "அலங்கார பூச்சுகள்",
        options: [
          "0.8mm & 1mm high-pressure laminates in suede, matte, and high-gloss finishes",
          "Natural teakwood, walnut, and oak wood veneers with clear melamine coats",
          "Acrylic and anti-scratch PVC laminates for high-traffic zones",
        ],
        optionsTa: [
          "0.8mm & 1mm உயர்தர லேமினேட் தாள்கள் (மேட், பளபளப்பு, டெக்ஸ்ச்சர்)",
          "இயற்கை தேக்கு மற்றும் வால்நட் வீனியர்கள்",
          "கீறல் விழாத அக்ரிலிக் மற்றும் PVC தாள்கள்",
        ],
      },
    ],
    processTitle: "Complete Home Interior Workflow",
    processTitleTa: "முழு வீட்டு இன்டீரியர் பணி நடைமுறை",
    processSteps: [
      {
        step: 1,
        title: "Site Visit & Room Measurements",
        titleTa: "நேரடி தள ஆய்வு & அளவீடு",
        description:
          "Our senior designer visits your property to inspect layout, measure every room, and discuss your storage and budget preferences.",
        descriptionTa:
          "எங்கள் மூத்த டிசைனர் உங்கள் வீட்டிற்கு நேரில் வந்து அறைகளை அளவெடுத்து தேவைகளை கேட்டறிகிறார்.",
      },
      {
        step: 2,
        title: "Itemized Room-by-Room Quotation",
        titleTa: "அறை வாரியான விரிவான விலைப்பட்டியல்",
        description:
          "You receive a transparent quote breaking down each room: modular kitchen, master bedroom, living hall, false ceiling, and painting.",
        descriptionTa:
          "கிச்சன், பெட்ரூம், ஹால், சீலிங் மற்றும் பெயிண்டிங் என ஒவ்வொரு அறைக்கும் தனித்தனியாக சதுர அடி விலையுடன் கூடிய பட்டியல் வழங்கப்படும்.",
      },
      {
        step: 3,
        title: "Dedicated Team Allocation & Woodwork",
        titleTa: "நேரடி குழு ஒதுக்கீடு & மரவேலைகள்",
        description:
          "An experienced in-house carpentry and fabrication team is assigned exclusively to your home.",
        descriptionTa:
          "உங்கள் வீட்டுப் பணிக்காக அனுபவம் வாய்ந்த திறமையான நேரடி குழு ஒதுக்கப்பட்டு பணிகள் தொடங்கும்.",
      },
      {
        step: 4,
        title: "Milestone Calls & WhatsApp Progress Proofs",
        titleTa: "வாட்ஸ்ஆப் புகைப்படங்கள் & ஒப்படைப்பு",
        description:
          "We share photo updates directly on WhatsApp at each stage and complete final snag checks before handing over the keys.",
        descriptionTa:
          "ஒவ்வொரு கட்டத்திலும் வாட்ஸ்ஆப்பில் புகைப்படங்கள் அனுப்பப்பட்டு முழு திருப்தியுடன் பணி முடிக்கப்படும்.",
      },
    ],
    whatWeNeedFromYou: [
      "Apartment or house floor plan copy (if available)",
      "Rough idea of preferred requirements (kitchen, wardrobes, ceiling, painting)",
      "Target possession or housewarming date",
      "Preferred contact time for initial site visit",
    ],
    whatWeNeedFromYouTa: [
      "வீட்டு வரைபடம் (Floor Plan - இருந்தால்)",
      "உங்களுக்கு தேவையான பணிகளின் விபரம் (கிச்சன், வார்ட்ரோப், சீலிங்)",
      "புதுமனை புகுவிழா அல்லது குடியேற திட்டமிட்டுள்ள தேதி",
      "நேரில் வந்து அளவெடுக்க உங்களுக்கு வசதியான நேரம்",
    ],
    estimatorSlug: "residential",
    estimatorPreselectKey: "residential",
    estimatorTeaserTitle: "Get a Room-by-Room Home Interior Estimate",
    estimatorTeaserTitleTa: "உங்கள் வீட்டிற்கான தோராயமான பட்ஜெட்டை கணக்கிடுங்கள்",
    faqs: [
      {
        question: "Can I do only the modular kitchen and wardrobes first?",
        questionTa: "முதலில் சமையலறை மற்றும் வார்ட்ரோப் மட்டும் செய்யலாமா?",
        answer:
          "Yes. Our quotations are fully itemized by room and service, allowing you to prioritize core requirements first and add false ceilings or painting as your budget permits.",
        answerTa:
          "ஆம், தாராளமாக செய்யலாம். எங்கள் விலைப்பட்டியல் ஒவ்வொரு அறைக்கும் தனித்தனியாக பிரிக்கப்பட்டுள்ளதால் உங்கள் பட்ஜெட்டுக்கு ஏற்ப முன்னுரிமை கொடுத்து செய்யலாம்.",
      },
      {
        question: "Do you bring your own workers or hire local daily labour?",
        questionTa: "உங்களிடம் நேரடி வேலையாட்கள் உள்ளார்களா?",
        answer:
          "We work exclusively with our dedicated in-house teams who have worked with us for years across Tamil Nadu. Different teams are allocated to different projects to ensure high accountability.",
        answerTa:
          "நாங்கள் பல ஆண்டுகளாக எங்களுடன் பணிபுரியும் சொந்த அனுபவமிக்க குழுக்களையே பயன்படுத்துகிறோம். மூன்றாம் நபர்களிடம் பணிகளை மாற்றித் தருவதில்லை.",
      },
    ],
    metaTitle: "Complete Residential Interior Design in Tamil Nadu | Kavi Interior Designer",
    metaTitleTa: "குடியிருப்பு இன்டீரியர் வடிவமைப்பு தமிழ்நாடு | கவி இன்டீரியர்",
    metaDescription:
      "Full turnkey home interior design across Tamil Nadu. 30 years experience in modular kitchens, wardrobes, false ceilings, TV units, and painting. Transparent itemized quotes.",
    metaDescriptionTa:
      "தமிழ்நாடு முழுவதும் வீடுகளுக்கான முழுமையான இன்டீரியர் வடிவமைப்பு. 30 ஆண்டுகால அனுபவம், வெளிப்படையான சதுர அடி விலைப்பட்டியல் மற்றும் நேரடி தள ஆய்வு.",
    relatedProjects: [
      {
        title: "Complete 3BHK Apartment Woodwork & Painting",
        titleTa: "3BHK பிளாட் முழு மரவேலை மற்றும் பெயிண்டிங்",
        category: "Residential",
        categoryTa: "குடியிருப்பு",
        location: "Chennai",
        locationTa: "சென்னை",
        isPlaceholder: true,
      },
      {
        title: "Independent Villa Living & Bedroom Interiors",
        titleTa: "தனி வில்லா ஹால் மற்றும் படுக்கையறை இன்டீரியர்",
        category: "Residential",
        categoryTa: "குடியிருப்பு",
        location: "Coimbatore",
        locationTa: "கோயம்புத்தூர்",
        isPlaceholder: true,
      },
    ],
  },

  wardrobes: {
    slug: "wardrobes",
    title: "Custom Wardrobes & Loft Storage",
    titleTa: "வார்ட்ரோப்கள் & லாஃப்ட் சேமிப்பகங்கள்",
    shortName: "Wardrobes & Lofts",
    shortNameTa: "வார்ட்ரோப்கள் & லாஃப்ட்",
    oneLineBenefit:
      "Floor-to-ceiling space-saving sliding and hinged wardrobes built to your exact wall height.",
    oneLineBenefitTa: "உங்கள் அறை உயரத்திற்கு ஏற்ப துல்லியமாக உருவாக்கப்படும் நவீன வார்ட்ரோப்கள்.",
    heroDescription:
      "Maximize every square inch of bedroom storage with custom-built wardrobes and seamless loft enclosures. Whether you prefer smooth floor-to-ceiling sliding systems with soft dampers or classic hinged doors with integrated vanity dressers, our carpenters build for durability and effortless everyday use.",
    heroDescriptionTa:
      "படுக்கையறையில் இடவசதியை முழுமையாக பயன்படுத்த நவீன ஸ்லைடிங் வார்ட்ரோப்கள் மற்றும் லாஃப்ட் கப்போர்டுகள். சாஃப்ட்-க்ளோஸ் ஸ்லைடிங் அல்லது பாரம்பரிய திறக்கும் கதவுகளுடன் உங்கள் தேவைகளுக்கு ஏற்ப உருவாக்கப்படுகிறது.",
    scopeTitle: "Wardrobe Scope & Storage Features",
    scopeTitleTa: "வார்ட்ரோப் அமைப்பில் நாங்கள் வழங்குபவை",
    scopeList: [
      "Floor-to-ceiling wardrobe carcasses built to exact ceiling level with zero dust-trap gaps",
      "Seamless upper loft storage cabinets matching wardrobe shutter laminates",
      "Full-extension heavy-duty drawers with built-in jewelry and watch organizer trays",
      "Internal hanging rods for sarees, shirts, and long dresses at ergonomic reach heights",
      "Concealed LED strip profiles with auto-door sensor illumination",
      "Integrated full-length dressing mirrors and pull-out iron board provisions",
    ],
    scopeListTa: [
      "தூசி படியாத வகையில் சீலிங் வரை துல்லியமாக கட்டப்படும் முழு உயர வார்ட்ரோப்",
      "அதே பினிஷிங்கில் மேலே பொருட்கள் சேமிக்க நேர்த்தியான லாஃப்ட் கப்போர்டுகள்",
      "நகை மற்றும் கைக்கடிகாரங்களை வைக்க தனித்தனி அறைகளுடன் கூடிய டிராயர்கள்",
      "புடவைகள் மற்றும் சட்டைகளை மாட்ட வசதியான உயரங்களில் ஹேங்கிங் ராடுகள்",
      "கதவை திறந்தவுடன் தானாக எரியும் சென்சார் எல்இடி விளக்குகள்",
      "முழு உயர முகம் பார்க்கும் கண்ணாடி மற்றும் இஸ்திரி போர்டு அமைப்புகள்",
    ],
    variantsTitle: "Wardrobe Opening Types",
    variantsTitleTa: "வார்ட்ரோப் கதவு வகைகள்",
    variantsSubtitle:
      "Select the right mechanism based on your bedroom walkway clearance and personal aesthetics.",
    variantsSubtitleTa: "உங்கள் அறையின் இடவசதிக்கு ஏற்ப பொருத்தமான அமைப்பை தேர்வு செய்யுங்கள்.",
    variants: [
      {
        id: "sliding-door",
        name: "Floor-to-Ceiling Sliding Wardrobes",
        nameTa: "ஸ்லைடிங் கதவு வார்ட்ரோப்கள்",
        description:
          "Smooth top-hung or bottom-roller sliding doors with soft-closing dampers. Requires zero outward swing space, preserving room walking clearance.",
        descriptionTa:
          "கதவுகள் வெளியே திறக்காமல் பக்கவாட்டில் நகரும் ஸ்லைடிங் அமைப்பு. படுக்கையை ஒட்டிய சிறிய அறைகளுக்கும் சிறந்தது.",
        idealFor: "Ideal for compact bedrooms where bed clearance is limited.",
        idealForTa: "குறைந்த இடவசதி கொண்ட படுக்கையறைகளுக்கு மிகவும் ஏற்றது.",
      },
      {
        id: "hinged-door",
        name: "Classic Hinged (Openable) Wardrobes",
        nameTa: "பாரம்பரிய திறக்கும் கதவு வார்ட்ரோப்கள்",
        description:
          "Traditional doors opening outward to 110° or 165°, allowing a full view of the entire wardrobe at once. Back of doors can hold tie racks or mirrors.",
        descriptionTa:
          "முழுமையாக வெளியே திறந்து உள்ளே இருக்கும் அனைத்து பொருட்களையும் ஒரே பார்வையில் பார்க்க உதவும் அமைப்பு.",
        idealFor: "Ideal for spacious master bedrooms with ample open walkway space.",
        idealForTa: "தாராளமான இடவசதி கொண்ட மாஸ்டர் பெட்ரூம்களுக்கு உகந்தது.",
      },
      {
        id: "walk-in",
        name: "Walk-in Closet Enclosures",
        nameTa: "வாக்-இன் பிரத்யேக ஆடை அறை",
        description:
          "Dedicated wardrobe enclosure with open shelving, tinted glass partitions, and specialized shoe and handbag display zones.",
        descriptionTa:
          "ஆடைகள், காலணிகள் மற்றும் கைப்பைகளை தனித்தனியாக அடுக்கி வைக்க பிரத்யேக கண்ணாடி தடுப்புடன் கூடிய ஆடம்பர அறை.",
        idealFor: "Ideal for luxury villas and master bedroom dressing suites.",
        idealForTa: "சொகுசு பங்களாக்கள் மற்றும் பெரிய வீடுகளுக்கு சிறந்தது.",
      },
    ],
    materialsDraftNotice:
      "DRAFT LIST FOR CLIENT CONFIRMATION: Specific laminate shades, sliding channels, and handles confirmed on written quote.",
    materialsDraftNoticeTa:
      "வாடிக்கையாளர் உறுதிப்படுத்தலுக்கான வரைவுப் பட்டியல்: குறிப்பிட்ட பிராண்டுகள் விலைப்பட்டியலில் உறுதி செய்யப்படும்.",
    materials: [
      {
        category: "Carcass & Internal Shelving",
        categoryTa: "உட்புற கட்டமைப்பு",
        options: [
          "IS:303 Commercial Hardwood Plywood with 0.8mm off-white internal balancing laminate",
          "BWP Marine Plywood for lofts exposed to external roof walls",
        ],
        optionsTa: [
          "IS:303 கமர்ஷியல் பிளைவுட் மற்றும் உட்புற வெள்ளை லேமினேட்",
          "வெளிப்புற சுவரோடு இணையும் லாஃப்ட்டிற்கு BWP மரைன் பிளைவுட்",
        ],
      },
      {
        category: "Sliding Systems & Hinges",
        categoryTa: "ஸ்லைடிங் கருவிகள் & கீல்கள்",
        options: [
          "Heavy-duty aluminium double-track sliding channels with anti-jump soft dampers",
          "Auto-close 3D adjustable concealed hydraulic hinges for swing doors",
        ],
        optionsTa: [
          "மென்மையாக இயங்கும் அலுமினிய ஸ்லைடிங் சேனல்கள் மற்றும் டேம்பர்கள்",
          "சாஃப்ட்-க்ளோஸ் ஹைட்ராலிக் கீல்கள்",
        ],
      },
    ],
    processTitle: "Wardrobe Fabrication & Fitting Process",
    processTitleTa: "வார்ட்ரோப் அமைக்கும் பணி முறை",
    processSteps: [
      {
        step: 1,
        title: "Exact Wall Height & Plumb Check",
        titleTa: "சுவர் உயரம் & மட்டம் பார்த்தல்",
        description:
          "We measure the exact vertical drop from ceiling to floor across multiple points to account for civil wall slope.",
        descriptionTa:
          "சுவர் மற்றும் தரை மட்டத்தை துல்லியமாக அளந்து எந்த இடைவெளியும் இன்றி சரியாக பொருந்த திட்டமிடுகிறோம்.",
      },
      {
        step: 2,
        title: "Internal Shelf Configuration",
        titleTa: "உட்புற அலமாரி வடிவமைப்பு",
        description:
          "You confirm drawer heights, saree hanging zones, lockable lockers, and loft compartments on the quotation.",
        descriptionTa:
          "டிராயர்கள், லாக்கர் மற்றும் துணிகள் தொங்கவிடும் பகுதிகளை உங்கள் தேவைக்கு ஏற்ப முடிவு செய்கிறோம்.",
      },
      {
        step: 3,
        title: "Precision Joinery & Installation",
        titleTa: "மரவேலை & பொருத்துதல்",
        description:
          "Our dedicated carpenters assemble the carcass securely to the wall, align shutters, and install sliding dampers.",
        descriptionTa:
          "எங்கள் குழுவினர் சுவரோடு கப்போர்டுகளை உறுதியாக இணைத்து கதவுகளை நேர்த்தியாக பொருத்துகின்றனர்.",
      },
    ],
    whatWeNeedFromYou: [
      "Approximate wall width and ceiling height in the bedroom",
      "Storage priorities (more hanging space vs more folded shelves vs drawers)",
      "Preference for sliding doors vs hinged doors",
    ],
    whatWeNeedFromYouTa: [
      "அறையின் சுவரின் நீளம் மற்றும் உயரம்",
      "உங்களுக்கு தேவையான அலமாரி வசதிகள் (ஹேங்கிங், டிராயர், லாக்கர்)",
      "ஸ்லைடிங் கதவா அல்லது திறக்கும் கதவா என்ற விருப்பம்",
    ],
    estimatorSlug: "wardrobes",
    estimatorPreselectKey: "wardrobes",
    estimatorTeaserTitle: "Calculate Approximate Wardrobe Cost",
    estimatorTeaserTitleTa: "வார்ட்ரோப் செலவை உடனடியாக கணக்கிடுங்கள்",
    faqs: [
      {
        question: "Do sliding wardrobe doors derail or get jammed over time?",
        questionTa: "ஸ்லைடிங் கதவுகள் நாளடைவில் மக்கர் செய்யுமா அல்லது விலகி விடுமா?",
        answer:
          "No. We install heavy-duty aluminium tracks with anti-jump bottom rollers and soft-close dampers that keep the shutter securely locked within the track.",
        answerTa:
          "இல்லை. உயர்தர அலுமினிய சேனல்கள் மற்றும் ஆன்டி-ஜம்ப் ரோலர்களை பயன்படுத்துவதால் கதவுகள் விலகாமல் மென்மையாக நீண்ட காலம் இயங்கும்.",
      },
    ],
    metaTitle: "Custom Bedroom Wardrobes & Lofts in Tamil Nadu | Kavi Interior Designer",
    metaTitleTa: "நவீன வார்ட்ரோப்கள் & லாஃப்ட் கப்போர்டுகள் | கவி இன்டீரியர்",
    metaDescription:
      "Custom sliding wardrobes, hinged cupboards, and loft storage across Tamil Nadu. Built to ceiling height with zero dust gaps. Free measurement and quote.",
    metaDescriptionTa:
      "தமிழ்நாடு முழுவதும் படுக்கையறை வார்ட்ரோப்கள் மற்றும் லாஃப்ட் மரவேலைகள். ஸ்லைடிங் மற்றும் திறக்கும் கதவுகள். இலவச நேரடி தள அளவீடு.",
    relatedProjects: [
      {
        title: "Floor-to-Ceiling 3-Door Sliding Wardrobe with Loft",
        titleTa: "3-கதவு ஸ்லைடிங் வார்ட்ரோப் மற்றும் லாஃப்ட்",
        category: "Wardrobes",
        categoryTa: "வார்ட்ரோப்கள்",
        location: "Coimbatore",
        locationTa: "கோயம்புத்தூர்",
        isPlaceholder: true,
      },
    ],
  },

  "false-ceiling": {
    slug: "false-ceiling",
    title: "False Ceilings & Architectural Lighting",
    titleTa: "போலி கூரை (False Ceiling) & விளக்குகள்",
    shortName: "False Ceilings",
    shortNameTa: "போலி கூரை",
    oneLineBenefit:
      "Thermal insulation and concealed ambient cove lighting for cooler, elegant rooms.",
    oneLineBenefitTa: "அறை வெப்பத்தை குறைத்து, கண்கவர் எல்இடி விளக்குகளுடன் கூடிய நேர்த்தியான கூரை.",
    heroDescription:
      "Enhance the ambiance of your living room, dining space, and bedrooms with custom gypsum false ceilings. Beyond modern aesthetics, a false ceiling significantly reduces room heat from upper slabs and conceals all wiring for fans, chandeliers, and ambient LED cove lighting.",
    heroDescriptionTa:
      "உங்கள் ஹால், டைனிங் மற்றும் படுக்கையறைகளை நேர்த்தியான ஜிப்சம் ஃபால்ஸ் சீலிங் மூலம் அழகாக்குங்கள். இது அறைக்கு பிரம்மாண்ட தோற்றத்தை தருவதோடு, வெயில் காலங்களில் மேல் தளத்தில் இருந்து வரும் வெப்பத்தையும் கணிசமாக குறைக்கிறது.",
    scopeTitle: "False Ceiling Execution Scope",
    scopeTitleTa: "ஃபால்ஸ் சீலிங் பணியில் நாங்கள் வழங்குபவை",
    scopeList: [
      "Rigid galvanized iron (GI) metal perimeter and intermediate framework anchored with soffit cleats",
      "Genuine 12.5mm Saint-Gobain Gyproc moisture-resistant plasterboards",
      "Seamless joint taping, fiber mesh reinforcement, and 3-coat gypsum jointing compound",
      "Precision cut-outs for LED downlights, spot swivel lights, and magnetic track lights",
      "Concealed cove channels for uniform indirect ambient warm-white LED illumination",
      "Reinforced wooden pattas for secure ceiling fan and heavy chandelier mounting",
    ],
    scopeListTa: [
      "உறுதியான GI மெட்டல் சேனல் கட்டமைப்பு",
      "அசல் 12.5mm Saint-Gobain ஜிப்சம் பலகைகள்",
      "வெடிப்புகள் விழாதவாறு ஃபைபர் மெஷ் மற்றும் மூட்டு பூச்சு",
      "எல்இடி ஸ்பாட்லைட்கள் மற்றும் விளக்குகளுக்கான துல்லியமான கட்டிங்",
      "மறைமுக வார்ம்-ஒயிட் எல்இடி கோவ் (Cove) விளக்கு பாதைகள்",
      "மின்விசிறி மற்றும் சரவிளக்குகளை பாதுகாப்பாக மாட்ட பலமான மரக்கட்டைகள்",
    ],
    variantsTitle: "Ceiling Profiles & Layouts",
    variantsTitleTa: "சீலிங் வடிவமைப்பு வகைகள்",
    variantsSubtitle:
      "Choose from subtle perimeter borders to full-room floating drops with cove lighting.",
    variantsSubtitleTa: "சுவர் விளிம்பு பார்டர்கள் முதல் முழு அறை வடிவமைப்பு வரை தேர்வு செய்யலாம்.",
    variants: [
      {
        id: "perimeter-cove",
        name: "Perimeter Cove Border Ceiling",
        nameTa: "விளிம்பு பார்டர் கோவ் சீலிங்",
        description:
          "A border step around the room walls with concealed upward cove light, leaving the center ceiling at original slab height for maximum headroom.",
        descriptionTa:
          "சுவரை ஒட்டி விளிம்புகளில் மட்டும் எல்இடி விளக்குகளுடன் கூடிய பார்டர். நடுவில் சீலிங் உயரம் குறையாமல் இருக்கும்.",
        idealFor: "Ideal for rooms with low slab heights (below 9.5 ft).",
        idealForTa: "குறைந்த உயரம் கொண்ட அறைகளுக்கு மிகவும் சிறந்தது.",
      },
      {
        id: "floating-island",
        name: "Floating Island Ceiling with Central Feature",
        nameTa: "ஃப்ளோட்டிங் ஐலேண்ட் சீலிங்",
        description:
          "A central floating ceiling island with dual cove illumination and integrated fan or chandelier placement.",
        descriptionTa:
          "நடுவில் அந்தரத்தில் மிதப்பது போன்ற பிரம்மாண்ட தோற்றம் மற்றும் இரட்டை விளக்குகள் கொண்ட அமைப்பு.",
        idealFor: "Ideal for living halls, dining areas, and master bedrooms.",
        idealForTa: "ஹால் மற்றும் டைனிங் பகுதிகளுக்கு ஆடம்பர தோற்றம் தரும்.",
      },
    ],
    materialsDraftNotice:
      "DRAFT LIST FOR CLIENT CONFIRMATION: Specific board brands and LED lights confirmed on written quotation.",
    materialsDraftNoticeTa:
      "வாடிக்கையாளர் உறுதிப்படுத்தலுக்கான வரைவுப் பட்டியல்: குறிப்பிட்ட பிராண்டுகள் விலைப்பட்டியலில் உறுதி செய்யப்படும்.",
    materials: [
      {
        category: "Boards & Framing Material",
        categoryTa: "பலகை & கட்டமைப்பு பொருட்கள்",
        options: [
          "12.5mm Saint-Gobain Gyproc plasterboard (Standard & Moisture Resistant)",
          "G.I. Channel framework (Perimeter channel, Intermediate channel, Ceiling section)",
        ],
        optionsTa: [
          "12.5mm Saint-Gobain Gyproc ஜிப்சம் போர்டுகள்",
          "துருப்பிடிக்காத உயர்தர GI மெட்டல் சேனல்கள்",
        ],
      },
    ],
    processTitle: "False Ceiling Installation Steps",
    processTitleTa: "சீலிங் அமைக்கும் படிநிலைகள்",
    processSteps: [
      {
        step: 1,
        title: "Laser Level & Drop Height Marking",
        titleTa: "லேசர் மட்டம் & உயர குறிப்பு",
        description:
          "We set exact horizontal levels across the room to ensure zero slope and preserve optimal fan clearance.",
        descriptionTa: "லேசர் கருவி மூலம் அறையின் அனைத்து மூலைகளிலும் ஒரே சீரான மட்டம் குறிக்கப்படுகிறது.",
      },
      {
        step: 2,
        title: "Metal Grid & Conduit Laying",
        titleTa: "மெட்டல் கட்டமைப்பு & வயரிங்",
        description:
          "GI framework is anchored securely to the ceiling slab with wiring conduits pre-installed.",
        descriptionTa: "GI சேனல் கட்டமைப்பு உருவாக்கப்பட்டு மின்சார ஒயர்கள் உள்ளேயே செலுத்தப்படுகின்றன.",
      },
      {
        step: 3,
        title: "Board Fixing, Jointing & Light Cutouts",
        titleTa: "போர்டு பொருத்துதல் & விளக்கு கட்டிங்",
        description:
          "Gyproc boards are screwed into place, seamless jointing compound applied, and light cutouts made.",
        descriptionTa:
          "போர்டுகள் பொருத்தப்பட்டு, மூட்டுகள் பூசப்பட்டு, விளக்குகளுக்கான துவாரங்கள் நேர்த்தியாக போடப்படும்.",
      },
    ],
    whatWeNeedFromYou: [
      "Room dimensions and current ceiling slab height",
      "Preferred lighting style (warm white, cool white, or dimmable)",
      "Fan positions and chandelier preferences",
    ],
    whatWeNeedFromYouTa: [
      "அறையின் நீள அகலம் மற்றும் தற்போதைய கூரை உயரம்",
      "நீங்கள் விரும்பும் விளக்கு நிறம் (வார்ம் ஒயிட் / கூல் ஒயிட்)",
      "மின்விசிறி மற்றும் சரவிளக்குகள் பொருத்த உள்ள இடங்கள்",
    ],
    estimatorSlug: "false-ceiling",
    estimatorPreselectKey: "false-ceiling",
    estimatorTeaserTitle: "Estimate False Ceiling & Lighting Cost",
    estimatorTeaserTitleTa: "ஃபால்ஸ் சீலிங் செலவை உடனே கணக்கிடுங்கள்",
    faqs: [
      {
        question: "Does a false ceiling make the room cooler in summer?",
        questionTa: "ஃபால்ஸ் சீலிங் அமைத்தால் கோடையில் வெப்பம் குறையுமா?",
        answer:
          "Yes. The air gap between the concrete ceiling slab and the gypsum plasterboard acts as an effective thermal insulator, significantly reducing room temperature on top floors.",
        answerTa:
          "ஆம். கான்கிரீட் கூரைக்கும் ஜிப்சம் போர்டுக்கும் இடையே உள்ள காற்று இடைவெளி வெப்பத்தை கடத்தாமல் தடுத்து அறையை குளிர்ச்சியாக வைக்க உதவுகிறது.",
      },
    ],
    metaTitle: "Gypsum False Ceilings & Lighting in Tamil Nadu | Kavi Interior Designer",
    metaTitleTa: "ஜிப்சம் ஃபால்ஸ் சீலிங் & எல்இடி விளக்குகள் | கவி இன்டீரியர்",
    metaDescription:
      "Expert gypsum false ceilings, cove lighting, and chandelier framing across Tamil Nadu. Thermal insulation and seamless jointing. Free measurement quote.",
    metaDescriptionTa:
      "தமிழ்நாடு முழுவதும் உயர்தர ஜிப்சம் ஃபால்ஸ் சீலிங் மற்றும் எல்இடி விளக்கு அமைப்புகள். வெப்பம் குறைக்கும் தொழில்நுட்பம். இலவச நேரடி தள மதிப்பீடு.",
    relatedProjects: [
      {
        title: "Living Hall Peripheral Cove False Ceiling",
        titleTa: "ஹால் விளிம்பு கோவ் ஃபால்ஸ் சீலிங்",
        category: "False Ceiling",
        categoryTa: "போலி கூரை",
        location: "Madurai",
        locationTa: "மதுரை",
        isPlaceholder: true,
      },
    ],
  },

  commercial: {
    slug: "commercial",
    title: "Commercial Interiors, Offices & Retail Showrooms",
    titleTa: "வணிக வளாகங்கள், அலுவலகங்கள் & ஷோரூம்கள்",
    shortName: "Commercial Interiors",
    shortNameTa: "வணிக இன்டீரியர்",
    oneLineBenefit:
      "Durable, functional commercial workspaces and retail displays built for customer footfall.",
    oneLineBenefitTa: "அலுவலகங்கள் மற்றும் கடைகளுக்கான நீடித்து உழைக்கும் தொழில்முறை உட்புற வடிவமைப்பு.",
    heroDescription:
      "With 30 years of executing heavy-duty commercial projects, we understand business needs: speed of delivery, durable materials, and maximum product display visibility. We design and build corporate offices, doctor clinics, retail garment shops, jewelry showcases, and commercial experience centers across Tamil Nadu.",
    heroDescriptionTa:
      "30 ஆண்டுகால அனுபவத்துடன் அலுவலகங்கள், கடைகள், கிளினிக்குகள் மற்றும் ஷோரூம்களுக்கு தேவையான இன்டீரியர் பணிகளை விரைவாகவும் தரமாகவும் செய்து தருகிறோம். வாடிக்கையாளர்களை ஈர்க்கும் வகையில் பொருட்கள் காட்சிப்படுத்தும் மேடைகள் மற்றும் கேபின்கள் அமைக்கப்படும்.",
    scopeTitle: "Commercial & Retail Interior Scope",
    scopeTitleTa: "வணிக இன்டீரியர் பணிகளில் நாங்கள் வழங்குபவை",
    scopeList: [
      "Executive reception desks, visitor waiting lounges, and branding feature walls",
      "Modular workstation cubicles with cable management raceways and acoustic partitions",
      "Retail product display shelves with toughened glass doors and micro-spotlights",
      "Executive conference tables with central connectivity boxes and ergonomic credenzas",
      "Commercial-grade durable laminates and heavy-duty impact-resistant edge banding",
      "Fast-track project execution to minimize business downtime and rental overheads",
    ],
    scopeListTa: [
      "வரவேற்பு மேஜைகள், காத்திருப்பு பகுதி மற்றும் நிறுவன பெயர் பலகை சுவர்கள்",
      "கேபிள் வயரிங் வசதியுடன் கூடிய பணியாளர் பணி மேசைகள் மற்றும் கியூபிக்கிள்கள்",
      "கண்ணாடி கதவுகள் மற்றும் ஸ்பாட்லைட்களுடன் கூடிய பொருட்கள் வைக்கும் ஷோகேஸ்கள்",
      "மீட்டிங் டேபிள்கள் மற்றும் அதிகாரிகள் கேபின்கள்",
      "அதிக மக்கள் புழங்கும் இடங்களுக்கு ஏற்ற உறுதியான லேமினேட்டுகள்",
      "வாடகை இழப்பை குறைக்க குறித்த நேரத்தில் விரைவாக முடித்து தரும் பணி நடைமுறை",
    ],
    variantsTitle: "Commercial Spaces We Specialize In",
    variantsTitleTa: "நாங்கள் இன்டீரியர் செய்யும் வணிக இடங்கள்",
    variantsSubtitle:
      "Every project gets an allocated team to ensure strict on-time handover for your commercial launch.",
    variantsSubtitleTa: "உங்கள் கடை அல்லது அலுவலக திறப்பு விழாவுக்குள் குறித்த நேரத்தில் முடிக்கப்படும்.",
    variants: [
      {
        id: "corporate-office",
        name: "Corporate & Professional Offices",
        nameTa: "கார்ப்பரேட் அலுவலகங்கள் & கிளினிக்குகள்",
        description:
          "Ergonomic cubicles, private cabins, sound-damped conference rooms, and neat pantry setups.",
        descriptionTa: "பணியாளர்கள் பணிபுரிய வசதியான மேசைகள், தனி அறைகள் மற்றும் மீட்டிங் ஹால்கள்.",
        idealFor: "Ideal for IT offices, chartered accountants, and consultation clinics.",
        idealForTa: "ஐடி நிறுவனங்கள், ஆடிட்டர்கள் மற்றும் மருத்துவர் கிளினிக்குகளுக்கு ஏற்றது.",
      },
      {
        id: "retail-showroom",
        name: "Retail Shops & Commercial Showrooms",
        nameTa: "ரீடெய்ல் கடைகள் & ஷோரூம்கள்",
        description:
          "Display counters, lockable glass showcases, customer checkout cash counters, and storage backrooms.",
        descriptionTa: "பொருட்களை கவர்ச்சியாக காட்சிப்படுத்தும் கண்ணாடி ரேக்குகள் மற்றும் பில்லிங் கவுண்டர்கள்.",
        idealFor: "Ideal for clothing boutiques, electronics stores, and hardware outlets.",
        idealForTa: "ஜவுளி கடைகள், எலக்ட்ரானிக்ஸ் மற்றும் நகைக் கடைகளுக்கு உகந்தது.",
      },
    ],
    materialsDraftNotice:
      "DRAFT LIST FOR CLIENT CONFIRMATION: Commercial-grade materials confirmed on written quote.",
    materialsDraftNoticeTa:
      "வாடிக்கையாளர் உறுதிப்படுத்தலுக்கான வரைவுப் பட்டியல்: குறிப்பிட்ட பிராண்டுகள் விலைப்பட்டியலில் உறுதி செய்யப்படும்.",
    materials: [
      {
        category: "Heavy-Duty Substrates",
        categoryTa: "உறுதியான மரப்பலகைகள்",
        options: [
          "Commercial Grade BWP / MR plywood for high-traffic cash desks and showcases",
          "Fire-retardant and moisture-resistant gypsum boards for commercial ceilings",
        ],
        optionsTa: [
          "அதிக பயன்பாட்டிற்கு உகந்த BWP மற்றும் MR பிளைவுட் பலகைகள்",
          "தீ மற்றும் ஈரப்பதம் தாங்கும் வணிக ரீதியான ஜிப்சம் போர்டுகள்",
        ],
      },
    ],
    processTitle: "Commercial Fast-Track Execution",
    processTitleTa: "வணிக இன்டீரியர் பணி முறை",
    processSteps: [
      {
        step: 1,
        title: "Site Survey & Functional Layout",
        titleTa: "நேரடி ஆய்வு & வணிக வடிவமைப்பு",
        description:
          "We analyze customer walking flow, merchandise display capacity, and staff seating needs.",
        descriptionTa: "வாடிக்கையாளர் புழக்கம், பொருட்கள் வைக்கும் இடம் மற்றும் ஊழியர் மேசைகளை திட்டமிடுகிறோம்.",
      },
      {
        step: 2,
        title: "Itemized Commercial Quote & Timeline",
        titleTa: "விலைப்பட்டியல் & காலக்கெடு",
        description:
          "Detailed quote with strict delivery dates to align with your shop inauguration plans.",
        descriptionTa: "கடை திறப்பு விழாவுக்கு ஏற்ப திட்டவட்டமான கால அட்டவணையுடன் விரிவான விலைப்பட்டியல்.",
      },
      {
        step: 3,
        title: "Dedicated Crew On-Site Handover",
        titleTa: "நேரடி குழு பணி & ஒப்படைப்பு",
        description:
          "Our allocated team works swiftly on site with regular photo updates to the business owner.",
        descriptionTa: "எங்கள் சொந்த குழுவினர் விரைவாக பணியை முடித்து குறித்த நேரத்தில் உங்களிடம் ஒப்படைப்பர்.",
      },
    ],
    whatWeNeedFromYou: [
      "Commercial space carpet area and location",
      "Nature of business (retail store, corporate office, showroom)",
      "Target opening or inauguration date",
    ],
    whatWeNeedFromYouTa: [
      "கடையின் பரப்பளவு மற்றும் அமைவிடம்",
      "வணிகத்தின் தன்மை (துணிக்கடை, அலுவலகம், ஷோரூம்)",
      "கடை திறக்க திட்டமிட்டுள்ள தேதி",
    ],
    estimatorSlug: "commercial",
    estimatorPreselectKey: "commercial",
    estimatorTeaserTitle: "Get a Commercial Interior Quote",
    estimatorTeaserTitleTa: "வணிக இன்டீரியர் பட்ஜெட்டை கணக்கிடுங்கள்",
    faqs: [
      {
        question: "Can your team work on tight deadlines to meet our shop opening date?",
        questionTa: "கடை திறப்பு விழாவுக்குள் மிகக் குறுகிய காலத்தில் முடித்து தர முடியுமா?",
        answer:
          "Yes. Because we allocate dedicated, full-time in-house teams directly to each project, we can streamline site execution to meet your commercial opening milestones.",
        answerTa:
          "ஆம். ஒவ்வொரு திட்டத்திற்கும் தனித்தனியாக நேரடி குழுக்களை ஒதுக்குவதால் உங்கள் திறப்பு விழா தேதிக்கு ஏற்ப விரைவாக முடித்துக் கொடுக்க முடியும்.",
      },
    ],
    metaTitle: "Commercial Interiors & Retail Showrooms in Tamil Nadu | Kavi Interior Designer",
    metaTitleTa: "வணிக இன்டீரியர் & ஷோரூம் வடிவமைப்பு | கவி இன்டீரியர்",
    metaDescription:
      "Turnkey commercial interiors, office workstations, retail showcases, and reception counters across Tamil Nadu. 30 years experience. Free site measurement quote.",
    metaDescriptionTa:
      "தமிழ்நாடு முழுவதும் அலுவலகங்கள் மற்றும் ஷோரூம்களுக்கான இன்டீரியர் சேவைகள். 30 ஆண்டுகால கள அனுபவம். இலவச நேரடி தள மதிப்பீடு.",
    relatedProjects: [
      {
        title: "Textile Retail Showroom Display & Cash Counter",
        titleTa: "ஜவுளி ஷோரூம் ரேக்குகள் & பில்லிங் கவுண்டர்",
        category: "Commercial",
        categoryTa: "வணிக இன்டீரியர்",
        location: "Tiruchirappalli",
        locationTa: "திருச்சிராப்பள்ளி",
        isPlaceholder: true,
      },
    ],
  },

  painting: {
    slug: "painting",
    title: "Interior & Exterior Architectural Painting",
    titleTa: "உட்புற & வெளிப்புற பெயிண்டிங் சேவைகள்",
    shortName: "Painting Services",
    shortNameTa: "பெயிண்டிங் பணிகள்",
    oneLineBenefit:
      "Flawless surface preparation, smooth wall putty, and durable wash-resistant paints.",
    oneLineBenefitTa: "முறையான சுவர் சீரமைப்பு மற்றும் நீண்ட நாள் உழைக்கும் உயர்தர பெயிண்டிங்.",
    heroDescription:
      "A great interior starts with mirror-smooth walls. Our experienced painting team delivers meticulous surface preparation, 2 coats of premium acrylic wall putty, water-based primers, and top-tier washable emulsion finishes from certified brands for both new homes and repainting projects.",
    heroDescriptionTa:
      "அழகான வீட்டின் அடித்தளமே நேர்த்தியான சுவர்கள் தான். சுவர்களை முழுமையாக சீரமைத்து, 2 அடுக்கு புட்டி பூசி, பிரைமர் அடித்து, உயர்தர வாஷபிள் பெயிண்ட் கொண்டு உங்கள் வீட்டை புத்தம் புதியதாக மாற்றுகிறோம்.",
    scopeTitle: "Painting Scope & Surface Preparation",
    scopeTitleTa: "பெயிண்டிங் பணியில் நாங்கள் வழங்குபவை",
    scopeList: [
      "Complete surface sanding, crack filling, and loose plaster scraping",
      "Two coats of branded polymer acrylic wall putty for smooth leveling",
      "Deep-penetrating acrylic alkali-resistant primer coat application",
      "Two coats of premium interior luxury emulsion (matte, silk, or sheen finishes)",
      "Exterior weather-shield elastomeric coatings for rain and algae protection",
      "Floor and woodwork masking tape protection to ensure zero paint splatters",
    ],
    scopeListTa: [
      "சுவர் வெடிப்புகள் அடைத்தல் மற்றும் பழைய பெயிண்ட் சுரண்டி எடுத்தல்",
      "சுவர் சமமாக 2 அடுக்கு தரமான அக்ரிலிக் வால் புட்டி பூச்சு",
      "சுவர் காரத்தன்மையை தடுக்கும் ஆல்கலி ரெசிஸ்டன்ட் பிரைமர் கோட்டிங்",
      "2 அடுக்கு உயர்தர வாஷபிள் எமல்ஷன் பெயிண்டிங் (மேட் / ஷீன் பினிஷ்)",
      "மழை மற்றும் பாசியை எதிர்க்கும் வெளிப்புற வெதர்-ஷீல்டு பெயிண்ட்",
      "தரை மற்றும் மரவேலைகளில் பெயிண்ட் சிந்தாமல் டேப் ஒட்டி முழு பாதுகாப்பு",
    ],
    variantsTitle: "Painting Solutions",
    variantsTitleTa: "பெயிண்டிங் சேவை வகைகள்",
    variantsSubtitle:
      "From high-luxury interior emulsions to durable exterior weather guards, we tailor the coat system to your walls.",
    variantsSubtitleTa: "உங்கள் சுவர்களின் தன்மைக்கு ஏற்ப சரியான வண்ணங்களை தேர்வு செய்து தருகிறோம்.",
    variants: [
      {
        id: "luxury-interior",
        name: "Luxury Washable Interior Emulsion",
        nameTa: "லக்ஸுரி வாஷபிள் இன்டீரியர் எமல்ஷன்",
        description:
          "Rich, stain-resistant, low-VOC paint with silky sheen. Kids' finger marks and dust wipe off easily with a damp sponge.",
        descriptionTa: "கறைகளை எளிதில் ஈரத்துணியால் துடைக்கக்கூடிய பட்டுப் போன்ற மிருதுவான உட்புற பெயிண்டிங்.",
        idealFor: "Ideal for living rooms, dining halls, and children's bedrooms.",
        idealForTa: "ஹால், டைனிங் மற்றும் குழந்தைகள் படுக்கையறைகளுக்கு சிறந்தது.",
      },
      {
        id: "exterior-weather",
        name: "Exterior Weather-Shield Protection",
        nameTa: "வெளிப்புற வெதர்-ஷீல்டு பாதுகாப்பு பெயிண்ட்",
        description:
          "Heavy-duty elastomeric exterior paint designed to withstand intense Tamil Nadu monsoons and harsh summer sun without peeling.",
        descriptionTa:
          "தமிழ்நாட்டின் கடும் வெயில் மற்றும் மழையை தாங்கி நிறம் மங்காமல் சுவர்களை பாதுகாக்கும் பெயிண்ட்.",
        idealFor: "Ideal for external villa walls, compound walls, and building facades.",
        idealForTa: "வெளிப்புற சுவர்கள் மற்றும் காம்பவுண்ட் சுவர்களுக்கு ஏற்றது.",
      },
    ],
    materialsDraftNotice:
      "DRAFT LIST FOR CLIENT CONFIRMATION: Specific paint brands (e.g. Asian Paints, Berger, Dulux) confirmed on written quote.",
    materialsDraftNoticeTa:
      "வாடிக்கையாளர் உறுதிப்படுத்தலுக்கான வரைவுப் பட்டியல்: குறிப்பிட்ட பிராண்டுகள் விலைப்பட்டியலில் உறுதி செய்யப்படும்.",
    materials: [
      {
        category: "Putty, Primers & Finishes",
        categoryTa: "புட்டி, பிரைமர் & பெயிண்ட்",
        options: [
          "White cement based / Acrylic wall putty (Birla White / Asian Paints)",
          "Water-thinnable interior & exterior wall primers",
          "Royale / Premium washable emulsion coats with stain-guard technology",
        ],
        optionsTa: [
          "பிர்லா ஒயிட் / ஏசியன் பெயிண்ட்ஸ் வால் புட்டி",
          "உயர்தர வாட்டர்-பேஸ்டு பிரைமர்கள்",
          "கறை படியாத ராயல் / பிரீமியம் வாஷபிள் எமல்ஷன் பெயிண்ட்டுகள்",
        ],
      },
    ],
    processTitle: "Systematic Multi-Coat Painting Steps",
    processTitleTa: "முறையான பெயிண்டிங் படிநிலைகள்",
    processSteps: [
      {
        step: 1,
        title: "Area Measurement & Surface Inspection",
        titleTa: "பரப்பளவு அளவீடு & சுவர் ஆய்வு",
        description:
          "We measure wall and ceiling areas in sq.ft, check dampness levels, and provide a clear per-sq-ft rate quote.",
        descriptionTa:
          "சுவர்களின் சதுர அடி பரப்பளவு மற்றும் ஈரப்பதத்தை ஆய்வு செய்து தெளிவான விலைப்பட்டியல் தருகிறோம்.",
      },
      {
        step: 2,
        title: "Floor Masking & 2-Coat Putty",
        titleTa: "தரை பாதுகாப்பு & 2 அடுக்கு புட்டி",
        description:
          "All flooring and furniture is covered with protective sheets before putty application and sanding.",
        descriptionTa: "தரையில் விரிப்புகள் விரிக்கப்பட்டு, சுவர்கள் தேய்க்கப்பட்டு 2 அடுக்கு புட்டி பூசப்படும்.",
      },
      {
        step: 3,
        title: "Primer & 2-Coat Finish",
        titleTa: "பிரைமர் & 2 அடுக்கு பெயிண்ட்",
        description:
          "Primer coat is rolled on followed by 2 smooth, uniform coats of luxury emulsion.",
        descriptionTa: "பிரைமர் பூசப்பட்டு அதன் மேல் 2 அடுக்கு சீரான எமல்ஷன் பெயிண்ட் அடிக்கப்படும்.",
      },
    ],
    whatWeNeedFromYou: [
      "Total carpet area or number of rooms to be painted",
      "New plaster surface vs existing repainting surface",
      "Preferred paint finish (matte vs sheen/gloss)",
    ],
    whatWeNeedFromYouTa: [
      "பெயிண்ட் அடிக்க வேண்டிய அறைகளின் எண்ணிக்கை அல்லது பரப்பளவு",
      "புதிய சுவரா அல்லது பழைய சுவருக்கு மறு பெயிண்டிங்கா என்ற விபரம்",
      "மேட் பினிஷ் அல்லது பளபளப்பான பினிஷ் என்ற விருப்பம்",
    ],
    estimatorSlug: "painting",
    estimatorPreselectKey: "painting",
    estimatorTeaserTitle: "Calculate House Painting Cost",
    estimatorTeaserTitleTa: "வீட்டு பெயிண்டிங் செலவை கணக்கிடுங்கள்",
    faqs: [
      {
        question: "How do you protect my marble or tile flooring from paint drops?",
        questionTa: "பெயிண்ட் தரையில் சிந்தாமல் எவ்வாறு பாதுகாக்கிறீர்கள்?",
        answer:
          "We thoroughly tape and cover all flooring, door frames, switchboards, and furniture with heavy-duty plastic sheets before opening a single paint can.",
        answerTa:
          "பெயிண்ட் டப்பாவை திறப்பதற்கு முன்பே தரை, கதவுகள், சுவிட்ச் போர்டுகள் அனைத்திலும் பாதுகாப்பு தாள்கள் மற்றும் டேப்கள் ஒட்டப்படுகின்றன.",
      },
    ],
    metaTitle: "Interior & Exterior Painting Services in Tamil Nadu | Kavi Interior Designer",
    metaTitleTa: "உட்புற & வெளிப்புற பெயிண்டிங் தமிழ்நாடு | கவி இன்டீரியர்",
    metaDescription:
      "Professional house painting services across Tamil Nadu. Wall putty leveling, washable luxury emulsions, and exterior weather coatings. Free square foot quote.",
    metaDescriptionTa:
      "தமிழ்நாடு முழுவதும் தொழில்முறை வீட்டு பெயிண்டிங் சேவைகள். வால் புட்டி, வாஷபிள் எமல்ஷன் மற்றும் வெதர் கோட்டிங். இலவச நேரடி தள அளவீடு.",
    relatedProjects: [
      {
        title: "Full Villa Interior Putty Skimming & Royale Emulsion",
        titleTa: "வில்லா முழு புட்டி பூச்சு மற்றும் ராயல் பெயிண்டிங்",
        category: "Painting",
        categoryTa: "பெயிண்டிங்",
        location: "Erode",
        locationTa: "ஈரோடு",
        isPlaceholder: true,
      },
    ],
  },
};

/**
 * Returns all service slugs for static params generation.
 */
export function getAllServiceSlugs(): string[] {
  return Object.keys(SERVICES_DATA);
}

/**
 * Retrieves service content by slug, returning undefined if not found.
 */
export function getServiceContent(slug: string): ServiceContent | undefined {
  return SERVICES_DATA[slug];
}
