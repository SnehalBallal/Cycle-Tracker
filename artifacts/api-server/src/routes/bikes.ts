import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, bikesTable } from "@workspace/db";
import {
  CreateBikeBody,
  GetBikeParams,
  GetBikeResponse,
  UpdateBikeParams,
  UpdateBikeBody,
  UpdateBikeResponse,
  DeleteBikeParams,
  ListBikesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/bikes", async (_req, res): Promise<void> => {
  const bikes = await db.select().from(bikesTable).orderBy(bikesTable.createdAt);
  res.json(ListBikesResponse.parse(bikes));
});

router.post("/bikes", async (req, res): Promise<void> => {
  const parsed = CreateBikeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [bike] = await db.insert(bikesTable).values(parsed.data).returning();
  res.status(201).json(GetBikeResponse.parse(bike));
});

router.get("/bikes/:id", async (req, res): Promise<void> => {
  const params = GetBikeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [bike] = await db.select().from(bikesTable).where(eq(bikesTable.id, params.data.id));
  if (!bike) {
    res.status(404).json({ error: "Bike not found" });
    return;
  }
  res.json(GetBikeResponse.parse(bike));
});

router.put("/bikes/:id", async (req, res): Promise<void> => {
  const params = UpdateBikeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateBikeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [bike] = await db.update(bikesTable).set(parsed.data).where(eq(bikesTable.id, params.data.id)).returning();
  if (!bike) {
    res.status(404).json({ error: "Bike not found" });
    return;
  }
  res.json(UpdateBikeResponse.parse(bike));
});

router.delete("/bikes/:id", async (req, res): Promise<void> => {
  const params = DeleteBikeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [bike] = await db.delete(bikesTable).where(eq(bikesTable.id, params.data.id)).returning();
  if (!bike) {
    res.status(404).json({ error: "Bike not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
