import { pgTable, uuid, text, timestamp, index } from "drizzle-orm/pg-core";

export const documents = pgTable(
  "documents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerType: text("owner_type").notNull(), // 'enquiry' | 'project' | 'customer' | 'quotation'
    ownerId: uuid("owner_id").notNull(),
    storageKey: text("storage_key").notNull(),
    title: text("title").notNull(),
    documentType: text("document_type").notNull(), // 'sealed_quotation' | 'site_measurement_sketch' | 'floor_plan' | 'id_proof' | 'invoice' | 'other'
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_documents_owner").on(table.ownerType, table.ownerId)]
);

export type Document = typeof documents.$inferSelect;
export type NewDocument = typeof documents.$inferInsert;
