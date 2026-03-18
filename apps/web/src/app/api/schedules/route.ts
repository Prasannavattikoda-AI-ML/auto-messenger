import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { registerJob, removeJob } from "@/lib/scheduler";
import { scheduleCreateSchema } from "shared";

// POST /api/schedules - Create or update a schedule for a campaign
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { campaignId, ...scheduleData } = body;

  if (!campaignId) {
    return NextResponse.json({ error: "campaignId is required" }, { status: 400 });
  }

  const parsed = scheduleCreateSchema.safeParse(scheduleData);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // Upsert schedule
  const existing = await prisma.schedule.findUnique({
    where: { campaignId },
  });

  let schedule;
  if (existing) {
    // Remove old job
    removeJob(existing.id);
    schedule = await prisma.schedule.update({
      where: { id: existing.id },
      data: parsed.data,
    });
  } else {
    schedule = await prisma.schedule.create({
      data: {
        campaignId,
        ...parsed.data,
      },
    });
  }

  // Register new job
  if (schedule.enabled) {
    registerJob(schedule.id, schedule.cronExpr, campaignId);
  }

  return NextResponse.json(schedule);
}
