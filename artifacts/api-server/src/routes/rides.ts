import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, ridesTable, bikesTable } from "@workspace/db";
import {
  CreateRideBody,
  GetRideParams,
  GetRideResponse,
  UpdateRideParams,
  UpdateRideBody,
  UpdateRideResponse,
  DeleteRideParams,
  ListRidesQueryParams,
  ListRidesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/rides", async (req, res): Promise<void> => {
  const query = ListRidesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { bikeId, limit, offset } = query.data;

  const ridesQuery = db
    .select({
      id: ridesTable.id,
      bikeId: ridesTable.bikeId,
      bikeName: bikesTable.name,
      title: ridesTable.title,
      status: ridesTable.status,
      startedAt: ridesTable.startedAt,
      finishedAt: ridesTable.finishedAt,
      durationSeconds: ridesTable.durationSeconds,
      distanceKm: ridesTable.distanceKm,
      avgSpeedKmh: ridesTable.avgSpeedKmh,
      maxSpeedKmh: ridesTable.maxSpeedKmh,
      elevationGainM: ridesTable.elevationGainM,
      caloriesBurned: ridesTable.caloriesBurned,
      notes: ridesTable.notes,
      routePoints: ridesTable.routePoints,
      createdAt: ridesTable.createdAt,
    })
    .from(ridesTable)
    .leftJoin(bikesTable, eq(ridesTable.bikeId, bikesTable.id))
    .orderBy(desc(ridesTable.startedAt))
    .limit(limit ?? 20)
    .offset(offset ?? 0);

  if (bikeId) {
    const rides = await ridesQuery.where(eq(ridesTable.bikeId, bikeId));
    res.json(ListRidesResponse.parse(rides));
    return;
  }

  const rides = await ridesQuery;
  res.json(ListRidesResponse.parse(rides));
});

router.post("/rides", async (req, res): Promise<void> => {
  const parsed = CreateRideBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ride] = await db.insert(ridesTable).values({
    bikeId: parsed.data.bikeId ?? null,
    title: parsed.data.title,
    notes: parsed.data.notes ?? null,
    status: "active",
    startedAt: new Date(),
  }).returning();

  const [rideWithBike] = await db
    .select({
      id: ridesTable.id,
      bikeId: ridesTable.bikeId,
      bikeName: bikesTable.name,
      title: ridesTable.title,
      status: ridesTable.status,
      startedAt: ridesTable.startedAt,
      finishedAt: ridesTable.finishedAt,
      durationSeconds: ridesTable.durationSeconds,
      distanceKm: ridesTable.distanceKm,
      avgSpeedKmh: ridesTable.avgSpeedKmh,
      maxSpeedKmh: ridesTable.maxSpeedKmh,
      elevationGainM: ridesTable.elevationGainM,
      caloriesBurned: ridesTable.caloriesBurned,
      notes: ridesTable.notes,
      routePoints: ridesTable.routePoints,
      createdAt: ridesTable.createdAt,
    })
    .from(ridesTable)
    .leftJoin(bikesTable, eq(ridesTable.bikeId, bikesTable.id))
    .where(eq(ridesTable.id, ride.id));

  res.status(201).json(GetRideResponse.parse(rideWithBike));
});

router.get("/rides/:id", async (req, res): Promise<void> => {
  const params = GetRideParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [ride] = await db
    .select({
      id: ridesTable.id,
      bikeId: ridesTable.bikeId,
      bikeName: bikesTable.name,
      title: ridesTable.title,
      status: ridesTable.status,
      startedAt: ridesTable.startedAt,
      finishedAt: ridesTable.finishedAt,
      durationSeconds: ridesTable.durationSeconds,
      distanceKm: ridesTable.distanceKm,
      avgSpeedKmh: ridesTable.avgSpeedKmh,
      maxSpeedKmh: ridesTable.maxSpeedKmh,
      elevationGainM: ridesTable.elevationGainM,
      caloriesBurned: ridesTable.caloriesBurned,
      notes: ridesTable.notes,
      routePoints: ridesTable.routePoints,
      createdAt: ridesTable.createdAt,
    })
    .from(ridesTable)
    .leftJoin(bikesTable, eq(ridesTable.bikeId, bikesTable.id))
    .where(eq(ridesTable.id, params.data.id));

  if (!ride) {
    res.status(404).json({ error: "Ride not found" });
    return;
  }

  res.json(GetRideResponse.parse(ride));
});

router.put("/rides/:id", async (req, res): Promise<void> => {
  const params = UpdateRideParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateRideBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status;
  if (parsed.data.finishedAt !== undefined) updateData.finishedAt = parsed.data.finishedAt ? new Date(parsed.data.finishedAt) : null;
  if (parsed.data.durationSeconds !== undefined) updateData.durationSeconds = parsed.data.durationSeconds;
  if (parsed.data.distanceKm !== undefined) updateData.distanceKm = parsed.data.distanceKm;
  if (parsed.data.avgSpeedKmh !== undefined) updateData.avgSpeedKmh = parsed.data.avgSpeedKmh;
  if (parsed.data.maxSpeedKmh !== undefined) updateData.maxSpeedKmh = parsed.data.maxSpeedKmh;
  if (parsed.data.elevationGainM !== undefined) updateData.elevationGainM = parsed.data.elevationGainM;
  if (parsed.data.caloriesBurned !== undefined) updateData.caloriesBurned = parsed.data.caloriesBurned;
  if (parsed.data.notes !== undefined) updateData.notes = parsed.data.notes;
  if (parsed.data.routePoints !== undefined) updateData.routePoints = parsed.data.routePoints;

  const [updated] = await db
    .update(ridesTable)
    .set(updateData)
    .where(eq(ridesTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Ride not found" });
    return;
  }

  // Update bike total distance if ride is completed
  if (parsed.data.status === "completed" && updated.bikeId && parsed.data.distanceKm) {
    await db.execute(
      sql`UPDATE bikes SET total_distance_km = total_distance_km + ${parsed.data.distanceKm} WHERE id = ${updated.bikeId}`
    );
  }

  const [rideWithBike] = await db
    .select({
      id: ridesTable.id,
      bikeId: ridesTable.bikeId,
      bikeName: bikesTable.name,
      title: ridesTable.title,
      status: ridesTable.status,
      startedAt: ridesTable.startedAt,
      finishedAt: ridesTable.finishedAt,
      durationSeconds: ridesTable.durationSeconds,
      distanceKm: ridesTable.distanceKm,
      avgSpeedKmh: ridesTable.avgSpeedKmh,
      maxSpeedKmh: ridesTable.maxSpeedKmh,
      elevationGainM: ridesTable.elevationGainM,
      caloriesBurned: ridesTable.caloriesBurned,
      notes: ridesTable.notes,
      routePoints: ridesTable.routePoints,
      createdAt: ridesTable.createdAt,
    })
    .from(ridesTable)
    .leftJoin(bikesTable, eq(ridesTable.bikeId, bikesTable.id))
    .where(eq(ridesTable.id, params.data.id));

  res.json(UpdateRideResponse.parse(rideWithBike));
});

router.delete("/rides/:id", async (req, res): Promise<void> => {
  const params = DeleteRideParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [ride] = await db.delete(ridesTable).where(eq(ridesTable.id, params.data.id)).returning();
  if (!ride) {
    res.status(404).json({ error: "Ride not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
