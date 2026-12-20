import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth/permissions";
import { getAdminQuotationById } from "@/lib/db/admin-quotations";
import { QuotationBuilder } from "@/components/admin/quotation-builder";

interface QuotationDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function QuotationDetailPage({ params }: QuotationDetailPageProps) {
  await requireAuth(["owner", "manager"]);
  const { id } = await params;
  const quotation = getAdminQuotationById(id);

  if (!quotation) {
    notFound();
  }

  return (
    <QuotationBuilder
      initialQuotation={quotation}
      quoteNumber={quotation.quotationNumber}
      initialCustomerName={quotation.customerName}
      initialPhone={quotation.phone}
      initialCity={quotation.city}
      initialPropertyType={quotation.propertyType}
      initialItems={quotation.items}
    />
  );
}
