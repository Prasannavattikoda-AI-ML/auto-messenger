export type ChannelType = "instagram" | "email";

export type MessageStatus = "sent" | "failed" | "pending";

export interface CampaignCreate {
  name: string;
  channel: ChannelType;
  message: string;
  subject?: string;
  recipients: string[];
  schedule?: ScheduleCreate;
}

export interface CampaignUpdate {
  name?: string;
  message?: string;
  subject?: string;
  recipients?: string[];
  enabled?: boolean;
}

export interface ScheduleCreate {
  cronExpr: string;
  timezone?: string;
  enabled?: boolean;
}

export interface ChannelConfig {
  type: ChannelType;
  name: string;
  config: InstagramConfig | EmailConfig;
}

export interface InstagramConfig {
  accessToken: string;
  igUserId: string;
  pageId: string;
}

export interface EmailConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

export interface SendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface CampaignStats {
  totalSent: number;
  totalFailed: number;
  totalPending: number;
  lastSentAt?: string;
}
