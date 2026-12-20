import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  index,
  primaryKey,
} from "drizzle-orm/pg-core";
import { users } from "./users";

// ==========================================
// Existing Application Interfaces & Types
// Maintained for backward compatibility
// ==========================================

export type PropertyType = "house" | "apartment" | "office" | "shop" | "showroom";

export const PROPERTY_TYPES: PropertyType[] = ["house", "apartment", "office", "shop", "showroom"];

export type ProjectImage = {
  id: string;
  projectId: string;
  url: string;
  /** Alt text is strictly REQUIRED for accessibility and SEO */
  altText: string;
  caption: string;
  captionTa: string;
  orderIndex: number;
  isCover: boolean;
  isBeforeAfter: boolean;
  beforeOrAfterType?: "before" | "after" | null;
  width?: number;
  height?: number;
};

export type ClientQuote = {
  quote: string;
  quoteTa: string;
  author: string;
  /** Quote must be verified & approved by client before rendering */
  isApproved: boolean;
};

export type Project = {
  id: string;
  slug: string;
  title: string;
  titleTa: string;
  description: string;
  descriptionTa: string;
  city: string;
  cityTa: string;
  areaOrLocality: string;
  areaOrLocalityTa: string;
  propertyType: PropertyType;
  /** Services completed on this project (many-to-many relationship) */
  serviceIds: string[];
  year?: string;
  scopeOrSize?: string;
  scopeOrSizeTa?: string;
  workDoneList: string[];
  workDoneListTa: string[];
  materialsUsed?: string[];
  materialsUsedTa?: string[];
  clientQuote?: ClientQuote | null;
  /** Strict publication flag */
  isPublished: boolean;
  /** Strict client permission flag */
  hasClientPermission: boolean;
  isPlaceholder: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ProjectWithDetails = Project & {
  images: ProjectImage[];
  coverImage: ProjectImage;
};

export type ProjectFilterOptions = {
  service?: string;
  propertyType?: string;
  city?: string;
  page?: number;
  limit?: number;
};

// ==========================================
// Drizzle ORM Relational Schema Definitions
// ==========================================

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    titleTa: text("title_ta").notNull(),
    description: text("description").notNull(),
    descriptionTa: text("description_ta").notNull(),
    city: text("city").notNull(),
    cityTa: text("city_ta").notNull(),
    areaOrLocality: text("area_or_locality").notNull(),
    areaOrLocalityTa: text("area_or_locality_ta").notNull(),
    propertyType: text("property_type").notNull(),
    year: text("year"),
    scopeOrSize: text("scope_or_size"),
    scopeOrSizeTa: text("scope_or_size_ta"),
    workDoneList: jsonb("work_done_list").notNull().default([]),
    workDoneListTa: jsonb("work_done_list_ta").notNull().default([]),
    materialsUsed: jsonb("materials_used").default([]),
    materialsUsedTa: jsonb("materials_used_ta").default([]),
    clientQuote: jsonb("client_quote"),
    isPublished: boolean("is_published").notNull().default(false),
    hasClientPermission: boolean("has_client_permission").notNull().default(false),
    isPlaceholder: boolean("is_placeholder").notNull().default(true),
    sourceEnquiryId: uuid("source_enquiry_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_projects_pub_perm").on(table.isPublished, table.hasClientPermission),
    index("idx_projects_city").on(table.city),
    index("idx_projects_property_type").on(table.propertyType),
  ]
);

export const projectImages = pgTable(
  "project_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    storageKey: text("storage_key"),
    altText: text("alt_text").notNull(), // Strictly required
    caption: text("caption").notNull().default(""),
    captionTa: text("caption_ta").notNull().default(""),
    orderIndex: integer("order_index").notNull().default(0),
    isCover: boolean("is_cover").notNull().default(false),
    isBeforeAfter: boolean("is_before_after").notNull().default(false),
    beforeOrAfterType: text("before_or_after_type"), // 'before' | 'after'
    width: integer("width"),
    height: integer("height"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_project_images_project_id").on(table.projectId)]
);

export const projectServices = pgTable(
  "project_services",
  {
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    serviceId: text("service_id").notNull(),
  },
  (table) => [primaryKey({ columns: [table.projectId, table.serviceId] })]
);

export const projectProgressUpdates = pgTable(
  "project_progress_updates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    postedBy: uuid("posted_by").references(() => users.id, { onDelete: "set null" }),
    body: text("body").notNull(),
    visibleToCustomer: boolean("visible_to_customer").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_project_progress_updates_project_id").on(table.projectId)]
);

export const projectMedia = pgTable(
  "project_media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    progressUpdateId: uuid("progress_update_id")
      .notNull()
      .references(() => projectProgressUpdates.id, { onDelete: "cascade" }),
    storageKey: text("storage_key").notNull(),
    mediaType: text("media_type").notNull(), // 'photo' | 'video' | 'document'
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("idx_project_media_update_id").on(table.progressUpdateId)]
);

export const teamAssignments = pgTable(
  "team_assignments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role").notNull(), // 'lead_carpenter' | 'designer' | 'supervisor' | 'electrician' | 'painter'
    assignedFrom: timestamp("assigned_from", { withTimezone: true }).notNull().defaultNow(),
    assignedTo: timestamp("assigned_to", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("idx_team_assignments_project_id").on(table.projectId),
    index("idx_team_assignments_user_id").on(table.userId),
  ]
);

export type ProjectRecord = typeof projects.$inferSelect;
export type NewProjectRecord = typeof projects.$inferInsert;
export type ProjectImageRecord = typeof projectImages.$inferSelect;
export type NewProjectImageRecord = typeof projectImages.$inferInsert;
export type ProjectProgressUpdate = typeof projectProgressUpdates.$inferSelect;
export type NewProjectProgressUpdate = typeof projectProgressUpdates.$inferInsert;
export type ProjectMediaRecord = typeof projectMedia.$inferSelect;
export type NewProjectMediaRecord = typeof projectMedia.$inferInsert;
export type TeamAssignment = typeof teamAssignments.$inferSelect;
export type NewTeamAssignment = typeof teamAssignments.$inferInsert;

export const projectsTableDDL = `
-- See db/migrations/0001_initial_schema_up.sql for comprehensive DDL.
`;
