import { pgTable, uuid, text, timestamp, index } from "drizzle-orm/pg-core";
import { enquiries } from "./enquiries";

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    language: text("language").notNull().default("en"), // 'en' | 'ta'
    channel: text("channel").notNull().default("text"), // 'text' | 'voice' | 'whatsapp'
    enquiryId: uuid("enquiry_id").references(() => enquiries.id, { onDelete: "set null" }),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    summary: text("summary"),
  },
  (table) => [index("idx_conversations_enquiry_id").on(table.enquiryId)]
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    role: text("role").notNull(), // 'user' | 'assistant' | 'agent'
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_messages_conversation_id").on(table.conversationId)]
);

export type Conversation = typeof conversations.$inferSelect;
export type NewConversation = typeof conversations.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;
