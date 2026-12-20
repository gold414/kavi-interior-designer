import { pgTable, uuid, text, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { customers } from "./customers";
import { users } from "./users";

export const enquiries = pgTable(
  "enquiries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "cascade" }),
    source: text("source").notNull().default("website"),
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    landingPage: text("landing_page"),
    servicesRequested: jsonb("services_requested").notNull().default([]),
    propertyType: text("property_type"), // 'house' | 'apartment' | 'office' | 'shop' | 'showroom'
    rooms: text("rooms"),
    approxSize: text("approx_size"),
    budgetBand: text("budget_band"),
    style: text("style"),
    timeline: text("timeline"),
    message: text("message"),
    status: text("status").notNull().default("new"), // 'new' | 'contacted' | 'site_visit_scheduled' | 'measurement_done' | 'quotation_sent' | 'follow_up' | 'approved' | 'project_started' | 'completed' | 'lost'
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    lostReason: text("lost_reason"),
    consentTextVersion: text("consent_text_version"),
    consentedAt: timestamp("consented_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_enquiries_status_assigned_to").on(table.status, table.assignedTo),
    index("idx_enquiries_created_at").on(table.createdAt),
    index("idx_enquiries_customer_id").on(table.customerId),
  ]
);

export const enquiryEvents = pgTable(
  "enquiry_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    enquiryId: uuid("enquiry_id")
      .notNull()
      .references(() => enquiries.id, { onDelete: "cascade" }),
    type: text("type").notNull(), // 'status_change' | 'call' | 'whatsapp' | 'note' | 'followup_done'
    actor: text("actor").notNull(),
    body: text("body"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_enquiry_events_enquiry_id").on(table.enquiryId)]
);

export const followUps = pgTable(
  "follow_ups",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    enquiryId: uuid("enquiry_id")
      .notNull()
      .references(() => enquiries.id, { onDelete: "cascade" }),
    dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
    type: text("type").notNull(), // 'call' | 'whatsapp' | 'site_visit' | 'quote_review'
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    doneAt: timestamp("done_at", { withTimezone: true }),
    outcome: text("outcome"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_follow_ups_enquiry_id").on(table.enquiryId),
    index("idx_follow_ups_due_at").on(table.dueAt),
  ]
);

export type Enquiry = typeof enquiries.$inferSelect;
export type NewEnquiry = typeof enquiries.$inferInsert;
export type EnquiryEvent = typeof enquiryEvents.$inferSelect;
export type NewEnquiryEvent = typeof enquiryEvents.$inferInsert;
export type FollowUp = typeof followUps.$inferSelect;
export type NewFollowUp = typeof followUps.$inferInsert;
