import {
  pgTable,
  uuid,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { services } from "./services";
import { materials } from "./materials";
import { enquiries } from "./enquiries";

/**
 * Versioned Price Rules.
 * Old rules are never overwritten in-place, enabling complete historical auditing of estimates.
 */
export const priceRules = pgTable(
  "price_rules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    version: integer("version").notNull().default(1),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "cascade" }),
    materialId: uuid("material_id").references(() => materials.id, { onDelete: "set null" }),
    tier: text("tier").notNull().default("standard"), // 'basic' | 'standard' | 'premium'
    ratePerSqft: numeric("rate_per_sqft", { precision: 10, scale: 2 }).notNull(),
    labourPerSqft: numeric("labour_per_sqft", { precision: 10, scale: 2 })
      .notNull()
      .default("0.00"),
    minCharge: numeric("min_charge", { precision: 10, scale: 2 }).notNull().default("0.00"),
    effectiveFrom: timestamp("effective_from", { withTimezone: true }).notNull().defaultNow(),
    effectiveTo: timestamp("effective_to", { withTimezone: true }),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_price_rules_service_tier").on(table.serviceId, table.tier),
    index("idx_price_rules_active").on(table.active),
  ]
);

export const estimates = pgTable(
  "estimates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    enquiryId: uuid("enquiry_id").references(() => enquiries.id, { onDelete: "set null" }),
    inputs: jsonb("inputs").notNull().default({}),
    ruleVersions: jsonb("rule_versions").notNull().default([]), // Snapshot of exact price_rules IDs & versions
    lowEstimate: numeric("low_estimate", { precision: 12, scale: 2 }).notNull(),
    highEstimate: numeric("high_estimate", { precision: 12, scale: 2 }).notNull(),
    disclaimer: text("disclaimer").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_estimates_enquiry_id").on(table.enquiryId)]
);

export type PriceRule = typeof priceRules.$inferSelect;
export type NewPriceRule = typeof priceRules.$inferInsert;
export type Estimate = typeof estimates.$inferSelect;
export type NewEstimate = typeof estimates.$inferInsert;
