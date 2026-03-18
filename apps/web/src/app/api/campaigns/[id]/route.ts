import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { removeJob } from "@/lib/scheduler";
import { campaignUpdateSchema } from "shared";

// GET /api/campaigns/[id]
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const campaign = await prisma.campaign.findUnique({
    where: { id: params.id },
    include: {
      schedule: true,
      logs: { orderBy: { sentAt: "desc" }, take: 50 },
    },
  });

  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  }

  return NextResponse.json({
    ...campaign,
    recipients: JSON.parse(campaign.recipients),
  });
}

// PUT /api/campaigns/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await request.json();
  const parsed = campaignUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const campaign = await prisma.campaign.update({
    where: { id: params.id },
    data: parsed.data,
    include: { schedule: true },
  });

  return NextResponse.json(campaign);
}

// DELETE /api/campaigns/[id]
export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const campaign = await prisma.campaign.findUnique({
    where: { id: params.id },
    include: { schedule: true },
  });

  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  }

  // Remove scheduled job if exists
  if (campaign.schedule) {
    removeJob(campaign.schedule.id);
  }

  await prisma.campaign.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
