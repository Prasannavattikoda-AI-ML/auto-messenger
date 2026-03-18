import cron, { ScheduledTask } from "node-cron";
import { prisma } from "./db";
import { getChannelAdapter } from "./channels";
import type { ChannelType } from "shared";

const activeTasks = new Map<string, ScheduledTask>();

export async function initScheduler() {
  try {
    const schedules = await prisma.schedule.findMany({
      where: { enabled: true },
      include: { campaign: true },
    });

    for (const schedule of schedules) {
      if (schedule.campaign.enabled) {
        registerJob(schedule.id, schedule.cronExpr, schedule.campaignId);
      }
    }

    console.log(`[Scheduler] Initialized ${schedules.length} scheduled jobs`);
  } catch (err) {
    console.warn("[Scheduler] Could not load schedules from DB (is the database running?):", (err as Error).message);
  }
}

export function registerJob(scheduleId: string, cronExpr: string, campaignId: string) {
  // Remove existing task if re-registering
  const existing = activeTasks.get(scheduleId);
  if (existing) {
    existing.stop();
    activeTasks.delete(scheduleId);
  }

  if (!cron.validate(cronExpr)) {
    console.error(`[Scheduler] Invalid cron expression: ${cronExpr}`);
    return;
  }

  const task = cron.schedule(cronExpr, () => {
    executeCampaign(campaignId, scheduleId).catch((err) =>
      console.error(`[Scheduler] Campaign ${campaignId} failed:`, err)
    );
  });

  activeTasks.set(scheduleId, task);
  console.log(`[Scheduler] Registered job ${scheduleId} with cron: ${cronExpr}`);
}

export function removeJob(scheduleId: string) {
  const task = activeTasks.get(scheduleId);
  if (task) {
    task.stop();
    activeTasks.delete(scheduleId);
    console.log(`[Scheduler] Removed job ${scheduleId}`);
  }
}

async function executeCampaign(campaignId: string, scheduleId: string) {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
  });

  if (!campaign || !campaign.enabled) {
    console.log(`[Scheduler] Campaign ${campaignId} is disabled, skipping`);
    return;
  }

  const adapter = await getChannelAdapter(
    campaign.userId,
    campaign.channel as ChannelType
  );

  if (!adapter) {
    console.error(`[Scheduler] No adapter for channel ${campaign.channel}`);
    await prisma.messageLog.create({
      data: {
        campaignId,
        recipient: "all",
        channel: campaign.channel,
        status: "failed",
        error: `No configured ${campaign.channel} channel found`,
      },
    });
    return;
  }

  const recipients = JSON.parse(campaign.recipients) as string[];

  for (const recipient of recipients) {
    const result = await adapter.send(
      recipient,
      campaign.message,
      campaign.subject || undefined
    );

    await prisma.messageLog.create({
      data: {
        campaignId,
        recipient,
        channel: campaign.channel,
        status: result.success ? "sent" : "failed",
        error: result.error || null,
      },
    });

    // Brief delay between sends to avoid rate limits
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  // Update schedule lastRunAt
  await prisma.schedule.update({
    where: { id: scheduleId },
    data: { lastRunAt: new Date() },
  });

  console.log(
    `[Scheduler] Campaign "${campaign.name}" sent to ${recipients.length} recipients`
  );
}

export function getActiveJobCount(): number {
  return activeTasks.size;
}
