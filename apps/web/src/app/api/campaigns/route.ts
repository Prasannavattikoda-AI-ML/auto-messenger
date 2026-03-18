import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { registerJob } from "@/lib/scheduler";
import { campaignCreateSchema } from "shared";

// GET /api/campaigns - List all campaigns
export async function GET() {
  const campaigns = await prisma.campaign.findMany({
    include: {
      schedule: true,
      _count: { select: { logs: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // Parse JSON string fields for the response
  const parsed = campaigns.map((c) => ({
    ...c,
    recipients: JSON.parse(c.recipients),
  }));

  return NextResponse.json(parsed);
}

// POST /api/campaigns - Create a new campaign
export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = campaignCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { name, channel, message, subject, recipients, schedule } = parsed.data;

  // Ensure demo user exists
  const userId = "demo-user";
  await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: { id: userId, email: "demo@automessenger.local" },
  });

  const campaign = await prisma.campaign.create({
    data: {
      userId,
      name,
      channel,
      message,
      subject,
      recipients: JSON.stringify(recipients),
      ...(schedule
        ? {
            schedule: {
              create: {
                cronExpr: schedule.cronExpr,
                timezone: schedule.timezone,
                enabled: schedule.enabled,
              },
            },
          }
        : {}),
    },
    include: { schedule: true },
  });

  // Register cron job if schedule exists
  if (campaign.schedule) {
    registerJob(campaign.schedule.id, campaign.schedule.cronExpr, campaign.id);
  }

  return NextResponse.json(campaign, { status: 201 });
}
