import { z } from "zod";

export const channelTypeSchema = z.enum(["instagram", "email"]);

export const campaignCreateSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  channel: channelTypeSchema,
  message: z.string().min(1, "Message is required").max(5000),
  subject: z.string().max(200).optional(),
  recipients: z.array(z.string().min(1)).min(1, "At least one recipient required"),
  schedule: z
    .object({
      cronExpr: z.string().min(1, "Cron expression is required"),
      timezone: z.string().default("UTC"),
      enabled: z.boolean().default(true),
    })
    .optional(),
});

export const campaignUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  message: z.string().min(1).max(5000).optional(),
  subject: z.string().max(200).optional(),
  recipients: z.array(z.string().min(1)).min(1).optional(),
  enabled: z.boolean().optional(),
});

export const scheduleCreateSchema = z.object({
  cronExpr: z.string().min(1),
  timezone: z.string().default("UTC"),
  enabled: z.boolean().default(true),
});

export const emailConfigSchema = z.object({
  host: z.string().min(1),
  port: z.number().int().positive(),
  user: z.string().min(1),
  pass: z.string().min(1),
  from: z.string().email(),
});

export const instagramConfigSchema = z.object({
  accessToken: z.string().min(1),
  igUserId: z.string().min(1),
  pageId: z.string().min(1),
});
