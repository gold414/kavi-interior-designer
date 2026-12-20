import { pgTable, uuid, text, timestamp, index } from "drizzle-orm/pg-core";

export const consents = pgTable(
  "consents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    subjectType: text("subject_type").notNull(), // 'customer' | 'enquiry' | 'user'
    subjectId: uuid("subject_id").notNull(),
    purpose: text("purpose").notNull(), // 'contact' | 'chat_storage' | 'voice' | 'photo_upload'
    textVersion: text("text_version").notNull(),
    grantedAt: timestamp("granted_at", { withTimezone: true }).notNull().defaultNow(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
  },
  (table) => [index("idx_consents_subject").on(table.subjectType, table.subjectId)]
);

export type Consent = typeof consents.$inferSelect;
export type NewConsent = typeof consents.$inferInsert;
