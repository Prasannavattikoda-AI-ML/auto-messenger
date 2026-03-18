import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getActiveJobCount } from "@/lib/scheduler";

export const dynamic = "force-dynamic";

export async function GET() {
  const [
    totalCampaigns,
    activeCampaigns,
    totalSent,
    totalFailed,
    recentLogs,
    channelBreakdown,
  ] = await Promise.all([
    prisma.campaign.count(),
    prisma.campaign.count({ where: { enabled: true } }),
    prisma.messageLog.count({ where: { status: "sent" } }),
    prisma.messageLog.count({ where: { status: "failed" } }),
    prisma.messageLog.findMany({
      orderBy: { sentAt: "desc" },
      take: 10,
      include: { campaign: { select: { name: true } } },
    }),
    prisma.messageLog.groupBy({
      by: ["channel"],
      _count: { id: true },
      where: { status: "sent" },
    }),
  ]);

  return NextResponse.json({
    totalCampaigns,
    activeCampaigns,
    activeJobs: getActiveJobCount(),
    totalSent,
    totalFailed,
    successRate:
      totalSent + totalFailed > 0
        ? Math.round((totalSent / (totalSent + totalFailed)) * 100)
        : 0,
    recentLogs,
    channelBreakdown,
  });
}
