const API_BASE = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `HTTP ${res.status}`);
  }

  return res.json();
}

export const api = {
  getStats: () => request<{
    totalCampaigns: number;
    activeCampaigns: number;
    activeJobs: number;
    totalSent: number;
    totalFailed: number;
    successRate: number;
  }>("/api/stats"),

  getCampaigns: () => request<Array<{
    id: string;
    name: string;
    channel: string;
    enabled: boolean;
    recipients: string[];
    schedule: { cronExpr: string } | null;
    _count: { logs: number };
  }>>("/api/campaigns"),

  getCampaign: (id: string) => request<{
    id: string;
    name: string;
    channel: string;
    message: string;
    recipients: string[];
    enabled: boolean;
    schedule: { cronExpr: string; lastRunAt: string | null } | null;
    logs: Array<{ id: string; recipient: string; status: string; sentAt: string }>;
  }>(`/api/campaigns/${id}`),

  toggleCampaign: (id: string, enabled: boolean) =>
    request(`/api/campaigns/${id}`, {
      method: "PUT",
      body: JSON.stringify({ enabled }),
    }),

  deleteCampaign: (id: string) =>
    request(`/api/campaigns/${id}`, { method: "DELETE" }),
};
