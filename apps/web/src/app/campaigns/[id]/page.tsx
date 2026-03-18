"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface Campaign {
  id: string;
  name: string;
  channel: string;
  message: string;
  subject: string | null;
  recipients: string[];
  enabled: boolean;
  createdAt: string;
  schedule: {
    cronExpr: string;
    timezone: string;
    enabled: boolean;
    lastRunAt: string | null;
    nextRunAt: string | null;
  } | null;
  logs: Array<{
    id: string;
    recipient: string;
    status: string;
    error: string | null;
    sentAt: string;
  }>;
}

export default function CampaignDetailPage() {
  const { id } = useParams();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/campaigns/${id}`)
      .then((r) => r.json())
      .then(setCampaign)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="animate-pulse text-gray-400">Loading...</div>;
  if (!campaign) return <div className="text-red-500">Campaign not found</div>;

  return (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <h1 className="text-2xl font-bold">{campaign.name}</h1>
        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 capitalize">
          {campaign.channel}
        </span>
        <span
          className={`text-xs px-2 py-0.5 rounded-full ${
            campaign.enabled
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-500"
          }`}
        >
          {campaign.enabled ? "Active" : "Paused"}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Message Preview */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold mb-3">Message</h3>
          {campaign.subject && (
            <p className="text-sm text-gray-500 mb-2">
              Subject: {campaign.subject}
            </p>
          )}
          <div className="bg-gray-50 rounded-lg p-4 text-sm whitespace-pre-wrap">
            {campaign.message}
          </div>
        </div>

        {/* Schedule & Recipients */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold mb-3">Schedule</h3>
            {campaign.schedule ? (
              <div className="text-sm space-y-1">
                <p>
                  <span className="text-gray-500">Cron:</span>{" "}
                  <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs">
                    {campaign.schedule.cronExpr}
                  </code>
                </p>
                <p>
                  <span className="text-gray-500">Timezone:</span>{" "}
                  {campaign.schedule.timezone}
                </p>
                <p>
                  <span className="text-gray-500">Last run:</span>{" "}
                  {campaign.schedule.lastRunAt
                    ? new Date(campaign.schedule.lastRunAt).toLocaleString()
                    : "Never"}
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-400">No schedule configured</p>
            )}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold mb-3">
              Recipients ({campaign.recipients.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {campaign.recipients.map((r, i) => (
                <span
                  key={i}
                  className="text-xs bg-gray-100 px-2 py-1 rounded"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Message Logs */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-5 border-b border-gray-200">
          <h3 className="font-semibold">Message Logs (last 50)</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {campaign.logs.length === 0 ? (
            <p className="p-5 text-sm text-gray-400">No messages sent yet</p>
          ) : (
            campaign.logs.map((log) => (
              <div
                key={log.id}
                className="px-5 py-3 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm">{log.recipient}</p>
                  {log.error && (
                    <p className="text-xs text-red-500">{log.error}</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      log.status === "sent"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {log.status}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(log.sentAt).toLocaleString()}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
