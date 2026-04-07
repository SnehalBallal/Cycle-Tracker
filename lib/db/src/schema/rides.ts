import { pgTable, serial, text, integer, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { bikesTable } from "./bikes";

export const ridesTable = pgTable("rides", {
  id: serial("id").primaryKey(),
  bikeId: integer("bike_id").references(() => bikesTable.id),
  title: text("title").notNull(),
  status: text("status").notNull().default("active"),
  startedAt: timestamp("started_at").notNull().defaultNow(),
  finishedAt: timestamp("finished_at"),
  durationSeconds: integer("duration_seconds"),
  distanceKm: real("distance_km"),
  avgSpeedKmh: real("avg_speed_kmh"),
  maxSpeedKmh: real("max_speed_kmh"),
  elevationGainM: real("elevation_gain_m"),
  caloriesBurned: integer("calories_burned"),
  notes: text("notes"),
  routePoints: jsonb("route_points"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertRideSchema = createInsertSchema(ridesTable).omit({ id: true, createdAt: true });
export type InsertRide = z.infer<typeof insertRideSchema>;
export type Ride = typeof ridesTable.$inferSelect;
