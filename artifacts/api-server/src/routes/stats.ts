import { Router, type IRouter } from "express";
import { sql, and, gte } from "drizzle-orm";
import { db, ridesTable } from "@workspace/db";
import {
  GetDashboardStatsResponse,
  GetWeeklyStatsResponse,
  GetPersonalRecordsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats/dashboard", async (_req, res): Promise<void> => {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const [totals] = await db
    .select({
      totalRides: sql<number>`count(*)::int`,
      totalDistanceKm: sql<number>`coalesce(sum(distance_km), 0)::float`,
      totalDurationSeconds: sql<number>`coalesce(sum(duration_seconds), 0)::int`,
      totalCaloriesBurned: sql<number>`coalesce(sum(calories_burned), 0)::int`,
      avgSpeedKmh: sql<number>`coalesce(avg(avg_speed_kmh), 0)::float`,
      activeBikes: sql<number>`count(distinct bike_id)::int`,
    })
    .from(ridesTable)
    .where(sql`status = 'completed'`);

  const [weekTotals] = await db
    .select({
      thisWeekDistanceKm: sql<number>`coalesce(sum(distance_km), 0)::float`,
      thisWeekRides: sql<number>`count(*)::int`,
    })
    .from(ridesTable)
    .where(and(sql`status = 'completed'`, gte(ridesTable.startedAt, startOfWeek)));

  const stats = {
    totalRides: totals?.totalRides ?? 0,
    totalDistanceKm: totals?.totalDistanceKm ?? 0,
    totalDurationSeconds: totals?.totalDurationSeconds ?? 0,
    totalCaloriesBurned: totals?.totalCaloriesBurned ?? 0,
    avgSpeedKmh: totals?.avgSpeedKmh ?? 0,
    thisWeekDistanceKm: weekTotals?.thisWeekDistanceKm ?? 0,
    thisWeekRides: weekTotals?.thisWeekRides ?? 0,
    activeBikes: totals?.activeBikes ?? 0,
  };

  res.json(GetDashboardStatsResponse.parse(stats));
});

router.get("/stats/weekly", async (_req, res): Promise<void> => {
  const days: { date: string; distanceKm: number; rides: number; durationSeconds: number }[] = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split("T")[0];

    const [dayResult] = await db
      .select({
        distanceKm: sql<number>`coalesce(sum(distance_km), 0)::float`,
        rides: sql<number>`count(*)::int`,
        durationSeconds: sql<number>`coalesce(sum(duration_seconds), 0)::int`,
      })
      .from(ridesTable)
      .where(
        and(
          sql`status = 'completed'`,
          sql`date(started_at) = ${dateStr}::date`
        )
      );

    days.push({
      date: dateStr,
      distanceKm: dayResult?.distanceKm ?? 0,
      rides: dayResult?.rides ?? 0,
      durationSeconds: dayResult?.durationSeconds ?? 0,
    });
  }

  res.json(GetWeeklyStatsResponse.parse(days));
});

router.get("/stats/personal-records", async (_req, res): Promise<void> => {
  const [records] = await db
    .select({
      longestRideKm: sql<number>`max(distance_km)`,
      fastestSpeedKmh: sql<number>`max(max_speed_kmh)`,
      longestDurationSeconds: sql<number>`max(duration_seconds)`,
      mostCaloriesInRide: sql<number>`max(calories_burned)`,
    })
    .from(ridesTable)
    .where(sql`status = 'completed'`);

  // Best week via raw SQL
  const weeklyResult = await db.execute(
    sql`SELECT coalesce(max(weekly_total), 0) as best_week_distance_km FROM (SELECT sum(distance_km) as weekly_total FROM rides WHERE status = 'completed' GROUP BY date_trunc('week', started_at)) w`
  );
  const bestWeekRow = weeklyResult.rows?.[0] as { best_week_distance_km: string | null } | undefined;

  res.json(
    GetPersonalRecordsResponse.parse({
      longestRideKm: records?.longestRideKm ?? null,
      fastestSpeedKmh: records?.fastestSpeedKmh ?? null,
      longestDurationSeconds: records?.longestDurationSeconds ?? null,
      mostCaloriesInRide: records?.mostCaloriesInRide ?? null,
      bestWeekDistanceKm: bestWeekRow?.best_week_distance_km ? parseFloat(bestWeekRow.best_week_distance_km) : null,
    })
  );
});

export default router;
