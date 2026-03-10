import { pgTable, uuid, text, timestamp, real, pgEnum } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  phone: text('phone').notNull().unique(),
  firebaseUid: text('firebase_uid').notNull().unique(),
  name: text('name'),
  preferredLanguage: text('preferred_language').default('en'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const complaintStatusEnum = pgEnum('complaint_status', [
  'pending',
  'assigned',
  'in_progress',
  'resolved',
  'rejected'
]);

export const complaints = pgTable('complaints', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id),
  title: text('title').notNull(),
  description: text('description').notNull(),
  audioUrl: text('audio_url'), // kept for backwards compat
  audioUrls: text('audio_urls'), // JSON array of all segments.  
  imageUrl: text('image_url'),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  address: text('address'),
  department: text('department'),
  assignedOfficer: text('assigned_officer'),
  status: complaintStatusEnum('status').default('pending').notNull(),
  formalComplaint: text('formal_complaint'),
  portalTicketId: text('portal_ticket_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});