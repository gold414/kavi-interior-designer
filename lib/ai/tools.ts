import { ToolDefinition } from "./types";
import { getPublicProjects } from "@/lib/db/projects";
import { getActivePriceRules } from "@/lib/db/admin-pricing";
import { calculateEstimate, ESTIMATE_DISCLAIMER } from "@/lib/pricing/calculate";
import { createPublicLead } from "@/lib/db/leads";
import { siteConfig } from "@/lib/site-config";
import { EstimateRequestItem, MaterialTier, ServiceSlug } from "@/lib/pricing/types";
import { PropertyType } from "@/db/schema/projects";

export const AI_TOOLS: ToolDefinition[] = [
  {
    name: "get_services",
    description:
      "Returns the 7 confirmed interior design services offered by Kavi Interior Designer.",
    parameters: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "search_projects",
    description:
      "Finds verified completed projects in Tamil Nadu by service, city, or property type.",
    parameters: {
      type: "object",
      properties: {
        service: {
          type: "string",
          description:
            "Service slug, e.g. 'modular-kitchen', 'wardrobes', 'tv-unit', 'residential'",
        },
        city: {
          type: "string",
          description: "City in Tamil Nadu, e.g. 'Chennai', 'Coimbatore', 'Madurai'",
        },
        propertyType: {
          type: "string",
          description: "Property type, e.g. 'house', 'apartment', 'office'",
        },
      },
    },
  },
  {
    name: "calculate_estimate",
    description:
      "Calculates an approximate budget RANGE for a room or woodwork scope. NEVER state prices yourself without calling this tool.",
    parameters: {
      type: "object",
      properties: {
        serviceSlug: {
          type: "string",
          description:
            "Service identifier: 'modular-kitchen', 'wardrobes', 'tv-unit', 'false-ceiling', 'painting', or 'residential'",
        },
        tier: {
          type: "string",
          enum: ["basic", "standard", "premium"],
          description: "Material quality tier: 'basic', 'standard' (most popular), or 'premium'",
        },
        dimensions: {
          type: "object",
          description:
            "Dimensional inputs such as kitchen layout, wardrobe width/height, ceiling area, or presets.",
          properties: {
            kitchenPreset: { type: "string", enum: ["compact", "medium", "large"] },
            kitchenLayout: { type: "string", enum: ["straight", "l-shape", "u-shape", "parallel"] },
            wallA: { type: "number" },
            wallB: { type: "number" },
            wardrobePreset: { type: "string", enum: ["2-door", "3-door", "4-door", "slider"] },
            hasLoft: { type: "boolean" },
            tvPreset: { type: "string", enum: ["compact", "standard", "grand"] },
            ceilingPreset: { type: "string", enum: ["bedroom", "living", "full-home"] },
            paintingPreset: { type: "string", enum: ["1bhk", "2bhk", "3bhk"] },
            bhkType: { type: "string", enum: ["1bhk", "2bhk", "3bhk", "villa"] },
            areaSqft: { type: "number" },
          },
        },
      },
      required: ["serviceSlug", "tier"],
    },
  },
  {
    name: "save_enquiry_draft",
    description:
      "Saves a structured customer enquiry with full requirement summary after the customer confirms.",
    parameters: {
      type: "object",
      properties: {
        customerName: { type: "string", description: "Customer's full name" },
        phone: {
          type: "string",
          description: "Customer's mobile phone number (WhatsApp preferred)",
        },
        city: { type: "string", description: "Project city or district in Tamil Nadu" },
        service: { type: "string", description: "Requested service or room" },
        propertyType: {
          type: "string",
          enum: ["house", "apartment", "office", "shop", "showroom"],
        },
        summary: {
          type: "string",
          description: "Summary of user requirements, dimensions, and preferred materials",
        },
        estimatedRange: { type: "string", description: "Approximate range discussed, if any" },
      },
      required: ["customerName", "phone", "city", "service", "summary"],
    },
  },
  {
    name: "request_human_callback",
    description:
      "Escalates to a senior designer callback for structural queries, exact site dates, or direct consultation.",
    parameters: {
      type: "object",
      properties: {
        customerName: { type: "string", description: "Customer's name" },
        phone: { type: "string", description: "Customer's phone number" },
        reason: { type: "string", description: "Reason for escalation" },
        preferredTime: {
          type: "string",
          description: "Preferred callback timing, e.g. 'Morning', 'Evening'",
        },
      },
      required: ["phone", "reason"],
    },
  },
  {
    name: "get_business_info",
    description:
      "Returns confirmed business credentials, 30 years experience, and physical site measurement process.",
    parameters: {
      type: "object",
      properties: {},
    },
  },
];

/**
 * Tool Execution Handlers
 */
export async function executeTool(
  toolName: string,
  args: Record<string, unknown>
): Promise<Record<string, unknown>> {
  switch (toolName) {
    case "get_services": {
      return {
        services: siteConfig.services.map((s) => ({
          slug: s.id,
          nameEn: s.name,
          nameTa: s.nameTa,
        })),
      };
    }

    case "search_projects": {
      const service = args.service ? String(args.service).toLowerCase() : undefined;
      const city = args.city ? String(args.city).toLowerCase() : undefined;
      const propertyType = args.propertyType
        ? (String(args.propertyType).toLowerCase() as PropertyType)
        : undefined;

      const result = getPublicProjects({
        service,
        city,
        propertyType,
        limit: 10,
      });

      return {
        matchedCount: result.total,
        projects: result.projects.slice(0, 3).map((p) => ({
          title: p.title,
          city: p.city,
          propertyType: p.propertyType,
          scopeOrSize: p.scopeOrSize,
          primaryImageUrl: p.coverImage?.url,
          services: p.serviceIds,
        })),
      };
    }

    case "calculate_estimate": {
      const serviceSlug = (args.serviceSlug as ServiceSlug) || "modular-kitchen";
      const tier = (args.tier as MaterialTier) || "standard";
      const dimensions = (args.dimensions as EstimateRequestItem["dimensions"]) || {
        kitchenPreset: "medium",
      };

      const item: EstimateRequestItem = {
        serviceSlug,
        tier,
        dimensions,
      };

      const activeRules = getActivePriceRules();
      const result = calculateEstimate([item], activeRules);

      if (!result.success) {
        return {
          success: false,
          fallbackRequired: true,
          message: result.fallbackMessage || "Please contact our team for a custom quote.",
        };
      }

      return {
        success: true,
        service: result.items[0]?.serviceName,
        tier: result.items[0]?.tier,
        calculatedAreaSqft: result.items[0]?.calculatedAreaSqft,
        lowEstimate: result.totalLow,
        highEstimate: result.totalHigh,
        rangeText: `₹${result.totalLow.toLocaleString("en-IN")} — ₹${result.totalHigh.toLocaleString("en-IN")}`,
        disclaimer: ESTIMATE_DISCLAIMER,
      };
    }

    case "save_enquiry_draft": {
      const lead = createPublicLead({
        customerName: String(args.customerName || "Customer"),
        phone: String(args.phone || ""),
        city: String(args.city || "Tamil Nadu"),
        service: String(args.service || "Interior Consultation"),
        propertyType: (args.propertyType as PropertyType) || "house",
        message: String(args.summary || ""),
        aiChatSummary: String(args.summary || ""),
        source: "ai_chat",
      });

      return {
        success: true,
        leadId: lead.id,
        message:
          "Your enquiry has been registered directly with Kavi's design team. Our supervisor will contact you to coordinate a free physical site visit.",
      };
    }

    case "request_human_callback": {
      const lead = createPublicLead({
        customerName: String(args.customerName || "Direct Callback Request"),
        phone: String(args.phone || ""),
        city: "Tamil Nadu",
        service: "Direct Designer Consultation",
        message: `Callback requested: ${args.reason || "Urgent enquiry"}. Preferred time: ${args.preferredTime || "ASAP"}`,
        source: "ai_chat_escalation",
      });

      return {
        success: true,
        leadId: lead.id,
        message: "A senior team member will call you directly at your preferred time.",
      };
    }

    case "get_business_info": {
      return {
        businessName: siteConfig.name,
        experienceYears: siteConfig.experienceYears,
        coverage: "All Tamil Nadu districts and neighboring states",
        contactPhone: siteConfig.contact.phoneDisplay,
        contactWhatsApp: siteConfig.contact.whatsappDisplay,
        workflow: [
          "1. Physical site visit & measurement by senior designer",
          "2. Transparent quotation with dimensions, materials, and labour",
          "3. Client approval & work order sign-off",
          "4. Progress updates by call and WhatsApp photos",
          "5. Milestone handover and sign-off",
        ],
      };
    }

    default:
      return { error: `Tool ${toolName} not found` };
  }
}
