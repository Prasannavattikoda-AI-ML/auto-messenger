"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Campaign {
  id: string;
  name: string;
  channel: string;
  enabled: boolean;
  recipients: string[];
  createdAt: string;
  schedule: { cronExpr: string; enabled: boolean; lastRunAt: string | null } | null;
  _count: { logs: number };
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/campaigns")
      .then((r) => r.json())
      .then(setCampaigns)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function toggleCampaign(id: string, enabled: boolean) {
    await fetch(`/api/campaigns/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: !enabled }),
    });
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !enabled } : c))
    );
  }

  async function deleteCampaign(id: string) {
    if (!confirm("Delete this campaign?")) return;
    await fetch(`/api/campaigns/${id}`, { method: "DELETE" });
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
  }

  if (loading) {
    return <div className="animate-pulse text-gray-400">Loading campaigns...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Campaigns</h1>
        <Link
          href="/campaigns/new"
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          + New Campaign
        </Link>
      </div>

      {campaigns.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <p className="text-gray-500 mb-4">No campaigns yet</p>
          <Link
            href="/campaigns/new"
            className="text-indigo-600 font-medium hover:underline"
          >
            Create your first campaign
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {campaigns.map((campaign) => (
            <div
              key={campaign.id}
              className="bg-white rounded-xl border border-gray-200 p-5 flex items-center justify-between"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <Link
                    href={`/campaigns/${campaign.id}`}
                    className="font-semibold hover:text-indigo-600"
                  >
                    {campaign.name}
                  </Link>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 capitalize">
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
                <p className="text-sm text-gray-500">
                  {campaign.recipients.length} recipients
                  {campaign.schedule
                    ? ` | Cron: ${campaign.schedule.cronExpr}`
                    : " | No schedule"}
                  {" | "}
                  {campaign._count.logs} messages sent
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleCampaign(campaign.id, campaign.enabled)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                    campaign.enabled
                      ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                      : "bg-green-100 text-green-700 hover:bg-green-200"
                  }`}
                >
                  {campaign.enabled ? "Pause" : "Resume"}
                </button>
                <button
                  onClick={() => deleteCampaign(campaign.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-red-100 text-red-700 hover:bg-red-200"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
