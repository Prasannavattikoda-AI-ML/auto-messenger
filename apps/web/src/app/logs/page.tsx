"use client";

import { useEffect, useState } from "react";

interface Log {
  id: string;
  recipient: string;
  channel: string;
  status: string;
  error: string | null;
  sentAt: string;
  campaign: { name: string };
}

export default function LogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => r.json())
      .then((data) => setLogs(data.recentLogs || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="animate-pulse text-gray-400">Loading logs...</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8">Message Logs</h1>

      <div className="bg-white rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-5 py-3 font-medium text-gray-500">Campaign</th>
              <th className="text-left px-5 py-3 font-medium text-gray-500">Recipient</th>
              <th className="text-left px-5 py-3 font-medium text-gray-500">Channel</th>
              <th className="text-left px-5 py-3 font-medium text-gray-500">Status</th>
              <th className="text-left px-5 py-3 font-medium text-gray-500">Sent At</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-gray-400">
                  No messages sent yet
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-medium">{log.campaign.name}</td>
                  <td className="px-5 py-3 text-gray-600">{log.recipient}</td>
                  <td className="px-5 py-3">
                    <span className="capitalize">{log.channel}</span>
                  </td>
                  <td className="px-5 py-3">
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
                  </td>
                  <td className="px-5 py-3 text-gray-400">
                    {new Date(log.sentAt).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
