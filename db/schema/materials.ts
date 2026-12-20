import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";

export const materials = pgTable("materials", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  category: text("category").notNull(), // 'plywood' | 'laminate' | 'hardware' | 'paint' | 'gypsum' | 'glass' | 'louvers' | 'other'
  brand: text("brand"),
  unit: text("unit").notNull().default("sqft"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Material = typeof materials.$inferSelect;
export type NewMaterial = typeof materials.$inferInsert;
