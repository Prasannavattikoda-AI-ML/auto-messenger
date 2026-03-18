import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createEmailChannel } from "@/lib/channels";
import { emailConfigSchema } from "shared";

// POST /api/channels/email - Save email channel config
export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = emailConfigSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid email config", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const userId = "demo-user";
  await prisma.user.upsert({
    where: { id: userId },
    update: {},
    create: { id: userId, email: "demo@automessenger.local" },
  });

  // Test connection first
  const channel = createEmailChannel(parsed.data);
  const isValid = await channel.verify();

  if (!isValid) {
    return NextResponse.json(
      { error: "Could not connect to SMTP server. Check your credentials." },
      { status: 400 }
    );
  }

  // Upsert channel config
  const existing = await prisma.channel.findFirst({
    where: { userId, type: "email" },
  });

  let result;
  if (existing) {
    result = await prisma.channel.update({
      where: { id: existing.id },
      data: { config: JSON.stringify(parsed.data), name: `Email (${parsed.data.from})` },
    });
  } else {
    result = await prisma.channel.create({
      data: {
        userId,
        type: "email",
        name: `Email (${parsed.data.from})`,
        config: JSON.stringify(parsed.data),
      },
    });
  }

  return NextResponse.json({ success: true, channelId: result.id });
}

// POST /api/channels/email/test - Send a test email
export async function PUT(request: NextRequest) {
  const body = await request.json();
  const { to } = body;

  if (!to) {
    return NextResponse.json({ error: "Recipient email required" }, { status: 400 });
  }

  const userId = "demo-user";
  const channelRecord = await prisma.channel.findFirst({
    where: { userId, type: "email", enabled: true },
  });

  if (!channelRecord) {
    return NextResponse.json({ error: "No email channel configured" }, { status: 400 });
  }

  const config = JSON.parse(channelRecord.config) as Record<string, unknown>;
  const channel = createEmailChannel({
    host: config.host as string,
    port: config.port as number,
    user: config.user as string,
    pass: config.pass as string,
    from: config.from as string,
  });

  const result = await channel.send(to, "Test Email", "This is a test email from Auto Messenger.");

  return NextResponse.json(result);
}
