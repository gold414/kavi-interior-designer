import { relations } from "drizzle-orm";
import { users } from "./users";
import { customers } from "./customers";
import { services } from "./services";
import { enquiries, enquiryEvents, followUps } from "./enquiries";
import {
  projects,
  projectImages,
  projectServices,
  projectProgressUpdates,
  projectMedia,
  teamAssignments,
} from "./projects";
import { materials } from "./materials";
import { priceRules, estimates } from "./pricing";
import { quotations, quotationItems } from "./quotations";
import { testimonials } from "./testimonials";
import { conversations, messages } from "./conversations";
import { uploads } from "./uploads";

export const usersRelations = relations(users, ({ many }) => ({
  assignedEnquiries: many(enquiries, { relationName: "assignedEnquiries" }),
  assignedFollowUps: many(followUps, { relationName: "assignedFollowUps" }),
  teamAssignments: many(teamAssignments),
  progressUpdates: many(projectProgressUpdates),
}));

export const customersRelations = relations(customers, ({ many }) => ({
  enquiries: many(enquiries),
  testimonials: many(testimonials),
}));

export const servicesRelations = relations(services, ({ many }) => ({
  projectServices: many(projectServices),
  priceRules: many(priceRules),
}));

export const enquiriesRelations = relations(enquiries, ({ one, many }) => ({
  customer: one(customers, {
    fields: [enquiries.customerId],
    references: [customers.id],
  }),
  assignee: one(users, {
    fields: [enquiries.assignedTo],
    references: [users.id],
    relationName: "assignedEnquiries",
  }),
  events: many(enquiryEvents),
  followUps: many(followUps),
  estimates: many(estimates),
  quotations: many(quotations),
  conversations: many(conversations),
  uploads: many(uploads),
}));

export const enquiryEventsRelations = relations(enquiryEvents, ({ one }) => ({
  enquiry: one(enquiries, {
    fields: [enquiryEvents.enquiryId],
    references: [enquiries.id],
  }),
}));

export const followUpsRelations = relations(followUps, ({ one }) => ({
  enquiry: one(enquiries, {
    fields: [followUps.enquiryId],
    references: [enquiries.id],
  }),
  assignee: one(users, {
    fields: [followUps.assignedTo],
    references: [users.id],
    relationName: "assignedFollowUps",
  }),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  images: many(projectImages),
  projectServices: many(projectServices),
  progressUpdates: many(projectProgressUpdates),
  teamAssignments: many(teamAssignments),
  testimonials: many(testimonials),
  sourceEnquiry: one(enquiries, {
    fields: [projects.sourceEnquiryId],
    references: [enquiries.id],
  }),
}));

export const projectImagesRelations = relations(projectImages, ({ one }) => ({
  project: one(projects, {
    fields: [projectImages.projectId],
    references: [projects.id],
  }),
}));

export const projectServicesRelations = relations(projectServices, ({ one }) => ({
  project: one(projects, {
    fields: [projectServices.projectId],
    references: [projects.id],
  }),
}));

export const projectProgressUpdatesRelations = relations(
  projectProgressUpdates,
  ({ one, many }) => ({
    project: one(projects, {
      fields: [projectProgressUpdates.projectId],
      references: [projects.id],
    }),
    postedByUser: one(users, {
      fields: [projectProgressUpdates.postedBy],
      references: [users.id],
    }),
    media: many(projectMedia),
  })
);

export const projectMediaRelations = relations(projectMedia, ({ one }) => ({
  progressUpdate: one(projectProgressUpdates, {
    fields: [projectMedia.progressUpdateId],
    references: [projectProgressUpdates.id],
  }),
}));

export const teamAssignmentsRelations = relations(teamAssignments, ({ one }) => ({
  project: one(projects, {
    fields: [teamAssignments.projectId],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [teamAssignments.userId],
    references: [users.id],
  }),
}));

export const materialsRelations = relations(materials, ({ many }) => ({
  priceRules: many(priceRules),
}));

export const priceRulesRelations = relations(priceRules, ({ one }) => ({
  service: one(services, {
    fields: [priceRules.serviceId],
    references: [services.id],
  }),
  material: one(materials, {
    fields: [priceRules.materialId],
    references: [materials.id],
  }),
}));

export const estimatesRelations = relations(estimates, ({ one }) => ({
  enquiry: one(enquiries, {
    fields: [estimates.enquiryId],
    references: [enquiries.id],
  }),
}));

export const quotationsRelations = relations(quotations, ({ one, many }) => ({
  enquiry: one(enquiries, {
    fields: [quotations.enquiryId],
    references: [enquiries.id],
  }),
  items: many(quotationItems),
}));

export const quotationItemsRelations = relations(quotationItems, ({ one }) => ({
  quotation: one(quotations, {
    fields: [quotationItems.quotationId],
    references: [quotations.id],
  }),
}));

export const testimonialsRelations = relations(testimonials, ({ one }) => ({
  customer: one(customers, {
    fields: [testimonials.customerId],
    references: [customers.id],
  }),
  project: one(projects, {
    fields: [testimonials.projectId],
    references: [projects.id],
  }),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  enquiry: one(enquiries, {
    fields: [conversations.enquiryId],
    references: [enquiries.id],
  }),
  messages: many(messages),
  uploads: many(uploads),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}));

export const uploadsRelations = relations(uploads, ({ one }) => ({
  enquiry: one(enquiries, {
    fields: [uploads.enquiryId],
    references: [enquiries.id],
  }),
  conversation: one(conversations, {
    fields: [uploads.conversationId],
    references: [conversations.id],
  }),
}));
