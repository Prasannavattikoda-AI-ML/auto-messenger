import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createInstagramChannel } from "@/lib/channels";
import { instagramConfigSchema } from "shared";

// POST /api/channels/instagram - Save Instagram channel config
export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = instagramConfigSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid Instagram config", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const userId = "demo-user";

  // Verify token
  const channel = createInstagramChannel(parsed.data);
  const isValid = await channel.verifyToken();

  if (!isValid) {
    return NextResponse.json(
      { error: "Invalid Instagram access token" },
      { status: 400 }
    );
  }

  // Upsert channel config
  const existing = await prisma.channel.findFirst({
    where: { userId, type: "instagram" },
  });

  let result;
  if (existing) {
    result = await prisma.channel.update({
      where: { id: existing.id },
      data: { config: JSON.stringify(parsed.data), name: "Instagram Business" },
    });
  } else {
    result = await prisma.channel.create({
      data: {
        userId,
        type: "instagram",
        name: "Instagram Business",
        config: JSON.stringify(parsed.data),
      },
    });
  }

  return NextResponse.json({ success: true, channelId: result.id });
}
