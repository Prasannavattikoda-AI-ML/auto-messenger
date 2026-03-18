"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Stats {
  totalCampaigns: number;
  activeCampaigns: number;
  activeJobs: number;
  totalSent: number;
  totalFailed: number;
  successRate: number;
  recentLogs: Array<{
    id: string;
    recipient: string;
    channel: string;
    status: string;
    sentAt: string;
    campaign: { name: string };
  }>;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="animate-pulse text-gray-400">Loading dashboard...</div>;
  }

  if (!stats) {
    return <div className="text-red-500">Failed to load stats</div>;
  }

  const cards = [
    { label: "Total Campaigns", value: stats.totalCampaigns, color: "bg-blue-500" },
    { label: "Active Campaigns", value: stats.activeCampaigns, color: "bg-green-500" },
    { label: "Messages Sent", value: stats.totalSent, color: "bg-indigo-500" },
    { label: "Success Rate", value: `${stats.successRate}%`, color: "bg-emerald-500" },
    { label: "Failed", value: stats.totalFailed, color: "bg-red-500" },
    { label: "Active Jobs", value: stats.activeJobs, color: "bg-purple-500" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Link
          href="/campaigns/new"
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          + New Campaign
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className={`w-2 h-2 rounded-full ${card.color} mb-3`} />
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-sm text-gray-500">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-5 border-b border-gray-200">
          <h2 className="font-semibold">Recent Messages</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {stats.recentLogs.length === 0 ? (
            <p className="p-5 text-sm text-gray-400">No messages sent yet</p>
          ) : (
            stats.recentLogs.map((log) => (
              <div key={log.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{log.campaign.name}</p>
                  <p className="text-xs text-gray-500">
                    To: {log.recipient} via {log.channel}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      log.status === "sent"
                        ? "bg-green-100 text-green-700"
                        : log.status === "failed"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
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
