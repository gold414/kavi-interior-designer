import { pgTable, uuid, text, timestamp, index } from "drizzle-orm/pg-core";
import { enquiries } from "./enquiries";
import { conversations } from "./conversations";

export const uploads = pgTable(
  "uploads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    enquiryId: uuid("enquiry_id").references(() => enquiries.id, { onDelete: "set null" }),
    conversationId: uuid("conversation_id").references(() => conversations.id, {
      onDelete: "set null",
    }),
    storageKey: text("storage_key").notNull(),
    kind: text("kind").notNull(), // 'room_photo' | 'floor_plan' | 'reference_image'
    retentionUntil: timestamp("retention_until", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_uploads_enquiry_id").on(table.enquiryId),
    index("idx_uploads_conversation_id").on(table.conversationId),
  ]
);

export type Upload = typeof uploads.$inferSelect;
export type NewUpload = typeof uploads.$inferInsert;
