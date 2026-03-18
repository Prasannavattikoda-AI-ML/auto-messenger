import type { ChannelType, SendResult } from "shared";
import { EmailChannel, createEmailChannel } from "./email";
import { InstagramChannel, createInstagramChannel } from "./instagram";
import { prisma } from "../db";

export interface ChannelAdapter {
  send(recipient: string, message: string, subject?: string): Promise<SendResult>;
}

class EmailAdapter implements ChannelAdapter {
  constructor(private channel: EmailChannel) {}

  async send(recipient: string, message: string, subject?: string): Promise<SendResult> {
    return this.channel.send(recipient, subject || "Automated Message", message);
  }
}

class InstagramAdapter implements ChannelAdapter {
  constructor(private channel: InstagramChannel) {}

  async send(recipient: string, message: string): Promise<SendResult> {
    return this.channel.sendDM(recipient, message);
  }
}

export async function getChannelAdapter(
  userId: string,
  channelType: ChannelType
): Promise<ChannelAdapter | null> {
  const channelRecord = await prisma.channel.findFirst({
    where: { userId, type: channelType, enabled: true },
  });

  if (!channelRecord) return null;

  const config = JSON.parse(channelRecord.config) as Record<string, unknown>;

  switch (channelType) {
    case "email":
      return new EmailAdapter(
        createEmailChannel({
          host: config.host as string,
          port: config.port as number,
          user: config.user as string,
          pass: config.pass as string,
          from: config.from as string,
        })
      );
    case "instagram":
      return new InstagramAdapter(
        createInstagramChannel({
          accessToken: config.accessToken as string,
          igUserId: config.igUserId as string,
          pageId: config.pageId as string,
        })
      );
    default:
      return null;
  }
}

export { EmailChannel, InstagramChannel, createEmailChannel, createInstagramChannel };
