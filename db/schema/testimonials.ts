import { pgTable, uuid, text, boolean, timestamp, index } from "drizzle-orm/pg-core";
import { customers } from "./customers";
import { projects } from "./projects";

export const testimonials = pgTable(
  "testimonials",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
    customerName: text("customer_name").notNull(),
    customerCity: text("customer_city"),
    testimonialText: text("testimonial_text").notNull(),
    testimonialTextTa: text("testimonial_text_ta"),
    isApproved: boolean("is_approved").notNull().default(false), // Strictly required before public display
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    permissionProof: text("permission_proof"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_testimonials_approved").on(table.isApproved)]
);

export type Testimonial = typeof testimonials.$inferSelect;
export type NewTestimonial = typeof testimonials.$inferInsert;
