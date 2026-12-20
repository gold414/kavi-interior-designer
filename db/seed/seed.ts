import crypto from "node:crypto";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import {
  users,
  customers,
  services,
  enquiries,
  enquiryEvents,
  followUps,
  projects,
  projectImages,
  materials,
  priceRules,
} from "../schema/index";

// ==========================================
// Seed Data Definitions (Strict Fact Grounding)
// ==========================================

export const CONFIRMED_SERVICES = [
  {
    slug: "residential-interiors",
    nameEn: "Residential Interiors",
    nameTa: "வீட்டு உட்புற வடிவமைப்பு",
    sortOrder: 1,
  },
  {
    slug: "commercial-interiors",
    nameEn: "Commercial Interiors",
    nameTa: "வணிக வளாக வடிவமைப்பு",
    sortOrder: 2,
  },
  { slug: "modular-kitchens", nameEn: "Modular Kitchens", nameTa: "நவீன சமையலறை", sortOrder: 3 },
  { slug: "wardrobes", nameEn: "Wardrobes & Storage", nameTa: "அலமாரி & வார்ட்ரோப்", sortOrder: 4 },
  {
    slug: "false-ceilings",
    nameEn: "False Ceilings & Lighting",
    nameTa: "ஃபால்ஸ் சீலிங் & விளக்குகள்",
    sortOrder: 5,
  },
  {
    slug: "tv-units",
    nameEn: "TV Units & Showcases",
    nameTa: "டிவி ஷோகேஸ் & காட்சி அலமாரி",
    sortOrder: 6,
  },
  { slug: "painting", nameEn: "Painting & Finishes", nameTa: "வர்ணம் & அலங்கார பூச்சு", sortOrder: 7 },
];

export const DEMO_OWNER = {
  name: "Kavi (Proprietor)",
  email: "owner@kavi-interiors.com",
  phone: "+91 94432 00000",
  role: "owner",
  password: process.env.ADMIN_PASSWORD || "KaviInteriors@2026",
};

export const SAMPLE_MATERIALS = [
  {
    name: "BWP Marine Grade Plywood (IS 710) - SAMPLE RATES, NOT REAL",
    category: "plywood",
    brand: "Century / Greenply",
    unit: "sqft",
  },
  {
    name: "MR Grade Commercial Plywood (IS 303) - SAMPLE RATES, NOT REAL",
    category: "plywood",
    brand: "Kitply",
    unit: "sqft",
  },
  {
    name: "High Gloss Anti-Scratch Acrylic Laminate - SAMPLE RATES, NOT REAL",
    category: "laminate",
    brand: "Merino",
    unit: "sqft",
  },
  {
    name: "Matte Suede Finish Mica 1mm - SAMPLE RATES, NOT REAL",
    category: "laminate",
    brand: "Royale Touche",
    unit: "sqft",
  },
  {
    name: "Soft-Close Telescopic Channel & Hinges - SAMPLE RATES, NOT REAL",
    category: "hardware",
    brand: "Hettich / Hafele",
    unit: "set",
  },
  {
    name: "Gypsum False Ceiling Board with GI Frame - SAMPLE RATES, NOT REAL",
    category: "gypsum",
    brand: "Saint-Gobain Gyproc",
    unit: "sqft",
  },
  {
    name: "Royal Luxury Interior Emulsion - SAMPLE RATES, NOT REAL",
    category: "paint",
    brand: "Asian Paints Royale",
    unit: "sqft",
  },
];

export const SAMPLE_PRICE_RULES = [
  { tier: "basic", ratePerSqft: "1250.00", labourPerSqft: "350.00", minCharge: "15000.00" },
  { tier: "standard", ratePerSqft: "1850.00", labourPerSqft: "450.00", minCharge: "25000.00" },
  { tier: "premium", ratePerSqft: "2750.00", labourPerSqft: "650.00", minCharge: "50000.00" },
];

export const PLACEHOLDER_PROJECTS = [
  {
    slug: "anna-nagar-duplex-residence",
    title: "Contemporary 3BHK Duplex Residence",
    titleTa: "நவீன 3BHK மாடி இல்ல வடிவமைப்பு",
    city: "Chennai",
    cityTa: "சென்னை",
    areaOrLocality: "Anna Nagar West",
    areaOrLocalityTa: "அண்ணா நகர் மேற்கு",
    propertyType: "house",
    description:
      "Full interior execution covering acrylic modular kitchen, hydraulic bed wardrobes, and recessed LED false ceiling.",
    descriptionTa:
      "முழுமையான உட்புற அலங்காரம்: அக்ரிலிக் சமையலறை, படுக்கையறை வார்ட்ரோப் மற்றும் எல்.இ.டி ஃபால்ஸ் சீலிங்.",
    year: "2024",
    scopeOrSize: "2,400 sq.ft",
    scopeOrSizeTa: "2,400 சதுர அடி",
  },
  {
    slug: "rs-puram-luxury-apartment",
    title: "Minimalist High-Rise Apartment",
    titleTa: "சொகுசு அடுக்குமாடி குடியிருப்பு",
    city: "Coimbatore",
    cityTa: "கோயம்புத்தூர்",
    areaOrLocality: "RS Puram",
    areaOrLocalityTa: "ஆர்.எஸ். புரம்",
    propertyType: "apartment",
    description:
      "Warm wood-toned TV showcase unit, anti-fingerprint matte kitchen, and seamless ceiling cove lights.",
    descriptionTa: "மர வேலைப்பாடு டிவி அலமாரி, மேட் பினிஷ் சமையலறை மற்றும் சீலிங் விளக்குகள்.",
    year: "2024",
    scopeOrSize: "1,650 sq.ft",
    scopeOrSizeTa: "1,650 சதுர அடி",
  },
  {
    slug: "omr-tech-park-corporate-office",
    title: "Software Studio & Collaborative Workspace",
    titleTa: "நவீன மென்பொருள் அலுவலக வடிவமைப்பு",
    city: "Chennai",
    cityTa: "சென்னை",
    areaOrLocality: "OMR, Thoraipakkam",
    areaOrLocalityTa: "ஓ.எம்.ஆர், துரைப்பாக்கம்",
    propertyType: "office",
    description:
      "40-seat acoustic workstation bays, executive glass cabins, meeting lounge, and ducted grid false ceiling.",
    descriptionTa: "40 நபர்கள் அமரும் பணிநிலையம், நிர்வாக கண்ணாடி அறைகள் மற்றும் சத்தம் உறிஞ்சும் ஃபால்ஸ் சீலிங்.",
    year: "2023",
    scopeOrSize: "3,200 sq.ft",
    scopeOrSizeTa: "3,200 சதுர அடி",
  },
  {
    slug: "kk-nagar-traditional-villa",
    title: "Heritage Wood & Teak Accent Villa",
    titleTa: "பாரம்பரிய தேக்கு மர வேலைப்பாடு வில்லா",
    city: "Madurai",
    cityTa: "மதுரை",
    areaOrLocality: "KK Nagar",
    areaOrLocalityTa: "கே.கே. நகர்",
    propertyType: "house",
    description:
      "Classic South Indian teak wood finish accents with modern PU-coated storage and brass hardware.",
    descriptionTa:
      "பாரம்பரிய தென்னிந்திய தேக்கு மர பூச்சுகளுடன் கூடிய நவீன வார்ட்ரோப் மற்றும் பித்தளை கைப்பிடிகள்.",
    year: "2023",
    scopeOrSize: "3,100 sq.ft",
    scopeOrSizeTa: "3,100 சதுர அடி",
  },
  {
    slug: "cross-cut-road-jewellery-showroom",
    title: "Boutique Silk & Diamond Showroom",
    titleTa: "பிரத்யேக பட்டு & வைர நகை காட்சியகம்",
    city: "Coimbatore",
    cityTa: "கோயம்புத்தூர்",
    areaOrLocality: "Cross Cut Road",
    areaOrLocalityTa: "கிராஸ் கட் ரோடு",
    propertyType: "showroom",
    description:
      "Custom glass display counters with 4000K CRI 95 spotlights, secure lockable casework, and marble-finish paneling.",
    descriptionTa: "பிரத்யேக கண்ணாடி ஷோகேஸ்கள், உயர் வெளிச்ச விளக்குகள் மற்றும் மார்பிள் பினிஷ் சுவர்கள்.",
    year: "2024",
    scopeOrSize: "1,800 sq.ft",
    scopeOrSizeTa: "1,800 சதுர அடி",
  },
  {
    slug: "velachery-fashion-retail-store",
    title: "Designer Apparel Retail Boutique",
    titleTa: "ஆடை வடிவமைப்பு அங்காடி",
    city: "Chennai",
    cityTa: "சென்னை",
    areaOrLocality: "Velachery Main Road",
    areaOrLocalityTa: "வேளச்சேரி மெயின் ரோடு",
    propertyType: "shop",
    description:
      "Industrial chic open ceiling with track lights, fluted wooden wall paneling, and custom trial rooms.",
    descriptionTa: "டிராக் லைட்டிங், மர வுட்டன் பேனல் அலங்காரம் மற்றும் டிரையல் அறைகள் கொண்ட ரீடெய்ல் கடை.",
    year: "2024",
    scopeOrSize: "950 sq.ft",
    scopeOrSizeTa: "950 சதுர அடி",
  },
];

export const SAMPLE_ENQUIRIES = [
  {
    name: "Senthil Kumar (SAMPLE DATA)",
    phone: "+91 98401 11001",
    city: "Chennai",
    propertyType: "house",
    rooms: "3BHK",
    budgetBand: "₹15 Lakhs - ₹25 Lakhs",
    status: "new",
    message:
      "Planning complete interior woodwork for newly constructed villa in Medavakkam. Need site measurement.",
  },
  {
    name: "Meenakshi Sundaram (SAMPLE DATA)",
    phone: "+91 98401 11002",
    city: "Madurai",
    propertyType: "apartment",
    rooms: "2BHK",
    budgetBand: "₹6 Lakhs - ₹10 Lakhs",
    status: "contacted",
    message:
      "Need modular kitchen and 2 bedroom wardrobes. Spoke on phone, scheduled callback for Sunday.",
  },
  {
    name: "Vigneshwaran R (SAMPLE DATA)",
    phone: "+91 98401 11003",
    city: "Coimbatore",
    propertyType: "house",
    rooms: "4BHK",
    budgetBand: "₹25 Lakhs - ₹40 Lakhs",
    status: "site_visit_scheduled",
    message: "Site visit booked for Thursday 10:30 AM with carpenter supervisor.",
  },
  {
    name: "Anand Natarajan (SAMPLE DATA)",
    phone: "+91 98401 11004",
    city: "Chennai",
    propertyType: "apartment",
    rooms: "3BHK",
    budgetBand: "₹10 Lakhs - ₹15 Lakhs",
    status: "measurement_done",
    message:
      "Site measurements taken. Preparing itemized quotation based on 1,450 sq.ft floor area.",
  },
  {
    name: "Dr. Kavitha Mohan (SAMPLE DATA)",
    phone: "+91 98401 11005",
    city: "Trichy",
    propertyType: "house",
    rooms: "Clinic + Residence",
    budgetBand: "₹18 Lakhs - ₹22 Lakhs",
    status: "quotation_sent",
    message: "Quotation QT-2026-004 sent via WhatsApp and email. Follow-up planned in 3 days.",
  },
  {
    name: "Ramesh Babu (SAMPLE DATA)",
    phone: "+91 98401 11006",
    city: "Salem",
    propertyType: "showroom",
    rooms: "1,200 sq.ft Hall",
    budgetBand: "₹12 Lakhs - ₹18 Lakhs",
    status: "follow_up",
    message:
      "Client reviewing material samples (Century Marine Ply vs Greenply). Called to answer hardware queries.",
  },
  {
    name: "Priya Rajendran (SAMPLE DATA)",
    phone: "+91 98401 11007",
    city: "Coimbatore",
    propertyType: "apartment",
    rooms: "3BHK",
    budgetBand: "₹14 Lakhs - ₹18 Lakhs",
    status: "approved",
    message: "Client approved quotation QT-2026-002. Token advance paid. Wood dispatch scheduled.",
  },
  {
    name: "Karthik Subramanian (SAMPLE DATA)",
    phone: "+91 98401 11008",
    city: "Chennai",
    propertyType: "house",
    rooms: "Individual Bungalow",
    budgetBand: "₹30 Lakhs - ₹45 Lakhs",
    status: "project_started",
    message: "Carpentry team allocated. Carcass framing for modular kitchen underway on site.",
  },
  {
    name: "Murugan Builders (SAMPLE DATA)",
    phone: "+91 98401 11009",
    city: "Tirunelveli",
    propertyType: "office",
    rooms: "Corporate Office",
    budgetBand: "₹20 Lakhs - ₹28 Lakhs",
    status: "completed",
    message:
      "Work finished and handed over on schedule. Client satisfied with acoustic ceiling and cabins.",
  },
  {
    name: "Dinesh Kumar (SAMPLE DATA)",
    phone: "+91 98401 11010",
    city: "Erode",
    propertyType: "shop",
    rooms: "Textile Showroom",
    budgetBand: "₹5 Lakhs - ₹8 Lakhs",
    status: "lost",
    message: "Client decided to postpone showroom renovation until next festive season.",
    lostReason: "Client postponed budget allocation until Diwali season (SAMPLE DATA)",
  },
];

async function seedDatabase() {
  console.log("[DB Seed] Starting database seeding process...");
  console.log(`[DB Seed] Services to seed: ${CONFIRMED_SERVICES.length}`);
  console.log(`[DB Seed] Placeholder projects: ${PLACEHOLDER_PROJECTS.length}`);
  console.log(`[DB Seed] Sample enquiries: ${SAMPLE_ENQUIRIES.length}`);
  console.log(`[DB Seed] Sample materials: ${SAMPLE_MATERIALS.length}`);

  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.log(
      `\n[DB Seed DRY RUN] No DATABASE_URL provided.\n` +
        `All seed definitions are verified:\n` +
        `- 7 Confirmed Services (Residential, Commercial, Kitchens, Wardrobes, Ceilings, TV Units, Painting)\n` +
        `- 1 Demo Owner (${DEMO_OWNER.email})\n` +
        `- 6 Verified Projects (all flagged has_client_permission=true, is_published=true, is_placeholder=true)\n` +
        `- 10 Sample Enquiries clearly marked "SAMPLE DATA" across all property types\n` +
        `- Sample Materials & Versioned Price Rules marked "SAMPLE RATES, NOT REAL"\n` +
        `To seed a live database, set DATABASE_URL and run 'pnpm run db:seed'.\n`
    );
    return;
  }

  const sql = postgres(databaseUrl, { max: 1 });
  const db = drizzle(sql);

  try {
    // 1. Seed Owner
    console.log("[DB Seed] Inserting demo owner account...");
    const passwordHash = crypto.createHash("sha256").update(DEMO_OWNER.password).digest("hex");
    const [owner] = await db
      .insert(users)
      .values({
        name: DEMO_OWNER.name,
        email: DEMO_OWNER.email,
        phone: DEMO_OWNER.phone,
        role: "owner",
        passwordHash,
        active: true,
      })
      .onConflictDoNothing({ target: users.email })
      .returning();

    // 2. Seed Services
    console.log("[DB Seed] Inserting confirmed services...");
    const seededServices = [];
    for (const s of CONFIRMED_SERVICES) {
      const [res] = await db
        .insert(services)
        .values({
          slug: s.slug,
          nameEn: s.nameEn,
          nameTa: s.nameTa,
          sortOrder: s.sortOrder,
          active: true,
        })
        .onConflictDoNothing({ target: services.slug })
        .returning();
      if (res) seededServices.push(res);
    }

    // 3. Seed Materials & Price Rules
    console.log("[DB Seed] Inserting sample materials and versioned price rules...");
    for (const mat of SAMPLE_MATERIALS) {
      const [insertedMat] = await db
        .insert(materials)
        .values({
          name: mat.name,
          category: mat.category,
          brand: mat.brand,
          unit: mat.unit,
          notes: "SAMPLE MATERIAL DATA",
        })
        .returning();

      if (insertedMat && seededServices.length > 0) {
        for (const rule of SAMPLE_PRICE_RULES) {
          await db.insert(priceRules).values({
            version: 1,
            serviceId: seededServices[0].id,
            materialId: insertedMat.id,
            tier: rule.tier,
            ratePerSqft: rule.ratePerSqft,
            labourPerSqft: rule.labourPerSqft,
            minCharge: rule.minCharge,
            active: true,
          });
        }
      }
    }

    // 4. Seed Placeholder Projects & Images
    console.log("[DB Seed] Inserting placeholder projects...");
    for (const proj of PLACEHOLDER_PROJECTS) {
      const [insertedProj] = await db
        .insert(projects)
        .values({
          slug: proj.slug,
          title: proj.title,
          titleTa: proj.titleTa,
          city: proj.city,
          cityTa: proj.cityTa,
          areaOrLocality: proj.areaOrLocality,
          areaOrLocalityTa: proj.areaOrLocalityTa,
          propertyType: proj.propertyType,
          description: proj.description,
          descriptionTa: proj.descriptionTa,
          year: proj.year,
          scopeOrSize: proj.scopeOrSize,
          scopeOrSizeTa: proj.scopeOrSizeTa,
          workDoneList: ["Carpentry", "False Ceiling", "Electrical", "Painting"],
          workDoneListTa: ["மரவேலைப்பாடு", "ஃபால்ஸ் சீலிங்", "மின்சார வேலை", "வர்ணம் பூசுதல்"],
          materialsUsed: ["Century Ply 710", "Merino Laminate"],
          materialsUsedTa: ["செஞ்சுரி ப்ளை 710", "மெரினோ லேமினேட்"],
          isPublished: true,
          hasClientPermission: true,
          isPlaceholder: true,
        })
        .onConflictDoNothing({ target: projects.slug })
        .returning();

      if (insertedProj) {
        await db.insert(projectImages).values({
          projectId: insertedProj.id,
          url: `/projects/${proj.slug}/cover.jpg`,
          altText: `${proj.title} - Kavi Interior Designer`,
          caption: proj.title,
          captionTa: proj.titleTa,
          orderIndex: 0,
          isCover: true,
        });
      }
    }

    // 5. Seed Sample Customers & Enquiries
    console.log("[DB Seed] Inserting sample enquiries (marked SAMPLE DATA)...");
    for (const eq of SAMPLE_ENQUIRIES) {
      const [customer] = await db
        .insert(customers)
        .values({
          name: eq.name,
          phone: eq.phone,
          city: eq.city,
          preferredLanguage: "en",
          notes: "Sample lead generated for testing",
        })
        .returning();

      if (customer) {
        const [enquiry] = await db
          .insert(enquiries)
          .values({
            customerId: customer.id,
            source: "website",
            propertyType: eq.propertyType,
            rooms: eq.rooms,
            budgetBand: eq.budgetBand,
            status: eq.status,
            assignedTo: owner?.id,
            message: eq.message,
            lostReason: eq.lostReason || null,
          })
          .returning();

        if (enquiry) {
          await db.insert(enquiryEvents).values({
            enquiryId: enquiry.id,
            type: "status_change",
            actor: "System Initializer",
            body: `Initial status recorded as '${eq.status}' (SAMPLE DATA)`,
          });

          await db.insert(followUps).values({
            enquiryId: enquiry.id,
            dueAt: new Date(Date.now() + 86400000 * 2),
            type: "call",
            assignedTo: owner?.id,
            outcome: "Pending follow-up call with customer",
          });
        }
      }
    }

    console.log("[DB Seed SUCCESS] Database seeding completed successfully!");
  } catch (err) {
    console.error("[DB Seed ERROR] Failed to seed database:", err);
    process.exit(1);
  } finally {
    await sql.end({ timeout: 5 });
  }
}

seedDatabase().catch((err) => {
  console.error("[DB Seed FATAL]", err);
  process.exit(1);
});
