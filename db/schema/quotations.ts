import { pgTable, uuid, text, integer, numeric, timestamp, index } from "drizzle-orm/pg-core";
import { enquiries } from "./enquiries";

export const quotations = pgTable(
  "quotations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    enquiryId: uuid("enquiry_id").references(() => enquiries.id, { onDelete: "set null" }),
    quotationNumber: text("quotation_number").notNull().unique(),
    status: text("status").notNull().default("draft"), // 'draft' | 'sent' | 'approved' | 'rejected' | 'revised'
    version: integer("version").notNull().default(1),
    validUntil: timestamp("valid_until", { withTimezone: true }),
    subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull().default("0.00"),
    labour: numeric("labour", { precision: 12, scale: 2 }).notNull().default("0.00"),
    taxes: numeric("taxes", { precision: 12, scale: 2 }).notNull().default("0.00"),
    total: numeric("total", { precision: 12, scale: 2 }).notNull().default("0.00"),
    notes: text("notes"),
    pdfStorageKey: text("pdf_storage_key"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_quotations_enquiry_id").on(table.enquiryId),
    index("idx_quotations_status").on(table.status),
  ]
);

export const quotationItems = pgTable(
  "quotation_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quotationId: uuid("quotation_id")
      .notNull()
      .references(() => quotations.id, { onDelete: "cascade" }),
    description: text("description").notNull(),
    qty: numeric("qty", { precision: 10, scale: 2 }).notNull().default("1.00"),
    size: text("size"),
    areaSqft: numeric("area_sqft", { precision: 10, scale: 2 }),
    ratePerSqft: numeric("rate_per_sqft", { precision: 10, scale: 2 }).notNull().default("0.00"),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull().default("0.00"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_quotation_items_quotation_id").on(table.quotationId)]
);

export type Quotation = typeof quotations.$inferSelect;
export type NewQuotation = typeof quotations.$inferInsert;
export type QuotationItem = typeof quotationItems.$inferSelect;
export type NewQuotationItem = typeof quotationItems.$inferInsert;
