import { requireAuth } from "@/lib/auth/permissions";
import { QuotationBuilder } from "@/components/admin/quotation-builder";
import { getAdminLeadById } from "@/lib/db/leads";
import { AdminQuotationItem } from "@/lib/db/admin-quotations";

interface NewQuotationPageProps {
  searchParams?: Promise<{
    leadId?: string;
  }>;
}

let quoteCounter = 1000;
function getNextQuoteSuffix(): string {
  quoteCounter = (quoteCounter + 1) % 9000;
  return (1000 + quoteCounter).toString();
}

export default async function NewQuotationPage({ searchParams }: NewQuotationPageProps) {
  await requireAuth(["owner", "manager"]);
  const params = (await searchParams) ?? {};

  const quoteSuffix = params.leadId
    ? params.leadId.replace(/[^0-9]/g, "").slice(-4) || "0101"
    : getNextQuoteSuffix();
  const quoteNumber = `QT-2026-${quoteSuffix}`;

  let initialCustomerName = "";
  let initialPhone = "";
  let initialCity = "";
  let initialPropertyType = "Apartment (3BHK)";
  let initialItems: AdminQuotationItem[] | undefined;

  if (params.leadId) {
    const lead = getAdminLeadById(params.leadId);
    if (lead) {
      initialCustomerName = lead.customerName;
      initialPhone = lead.phone;
      initialCity = lead.city;
      initialPropertyType = `${lead.propertyType.charAt(0).toUpperCase() + lead.propertyType.slice(1)}`;

      // Pre-fill lines from estimate if available!
      const estDetails = lead.estimatorDetails as
        | {
            items?: Array<{
              serviceName: string;
              tier: string;
              breakdownNotes?: string[];
              calculatedAreaSqft?: number;
              baseCost: number;
            }>;
          }
        | undefined;

      if (estDetails?.items && Array.isArray(estDetails.items)) {
        initialItems = estDetails.items.map((it, idx: number) => ({
          id: `item-est-${idx + 1}`,
          description: `${it.serviceName} (${it.tier.toUpperCase()} Tier Specification)`,
          size: it.breakdownNotes?.[0] || "Standard Room Scope",
          quantity: 1,
          areaSqft: it.calculatedAreaSqft || 100,
          ratePerSqft: Math.round(it.baseCost / (it.calculatedAreaSqft || 1)),
          materialSpec: `Client Selected: ${it.tier.toUpperCase()} Tier Materials`,
          amount: it.baseCost,
        }));
      }
    }
  }

  return (
    <QuotationBuilder
      quoteNumber={quoteNumber}
      initialLeadId={params.leadId}
      initialCustomerName={initialCustomerName}
      initialPhone={initialPhone}
      initialCity={initialCity}
      initialPropertyType={initialPropertyType}
      initialItems={initialItems}
    />
  );
}
