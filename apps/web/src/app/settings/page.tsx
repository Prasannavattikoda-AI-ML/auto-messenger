"use client";

import { useState } from "react";

export default function SettingsPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-8">Channel Settings</h1>

      <div className="space-y-6">
        <EmailSettings />
        <InstagramSettings />
      </div>
    </div>
  );
}

function EmailSettings() {
  const [host, setHost] = useState("smtp.gmail.com");
  const [port, setPort] = useState("587");
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [from, setFrom] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function save() {
    setStatus("saving");
    try {
      const res = await fetch("/api/channels/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ host, port: parseInt(port), user, pass, from }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStatus("success");
      setMessage("Email channel configured successfully");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Failed to save");
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="font-semibold text-lg mb-4">Email (SMTP)</h2>

      {status !== "idle" && status !== "saving" && (
        <div
          className={`text-sm px-3 py-2 rounded-lg mb-4 ${
            status === "success"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">SMTP Host</label>
          <input
            value={host}
            onChange={(e) => setHost(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Port</label>
          <input
            value={port}
            onChange={(e) => setPort(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Username</label>
          <input
            value={user}
            onChange={(e) => setUser(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">Password</label>
          <input
            type="password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm text-gray-600 mb-1">From Email</label>
          <input
            type="email"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            placeholder="noreply@yourcompany.com"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>
      </div>

      <button
        onClick={save}
        disabled={status === "saving"}
        className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
      >
        {status === "saving" ? "Saving..." : "Save Email Config"}
      </button>
    </div>
  );
}

function InstagramSettings() {
  const [accessToken, setAccessToken] = useState("");
  const [igUserId, setIgUserId] = useState("");
  const [pageId, setPageId] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function save() {
    setStatus("saving");
    try {
      const res = await fetch("/api/channels/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessToken, igUserId, pageId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStatus("success");
      setMessage("Instagram channel configured successfully");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Failed to save");
    }
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h2 className="font-semibold text-lg mb-4">Instagram DM</h2>
      <p className="text-sm text-gray-500 mb-4">
        Requires an Instagram Business account connected to a Facebook Page.
        Get credentials from{" "}
        <a
          href="https://developers.facebook.com"
          target="_blank"
          className="text-indigo-600 hover:underline"
          rel="noopener noreferrer"
        >
          Meta Developer Portal
        </a>
        .
      </p>

      {status !== "idle" && status !== "saving" && (
        <div
          className={`text-sm px-3 py-2 rounded-lg mb-4 ${
            status === "success"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      <div className="space-y-3">
        <div>
          <label className="block text-sm text-gray-600 mb-1">Access Token</label>
          <input
            type="password"
            value={accessToken}
            onChange={(e) => setAccessToken(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">
            Instagram User ID
          </label>
          <input
            value={igUserId}
            onChange={(e) => setIgUserId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">
            Facebook Page ID
          </label>
          <input
            value={pageId}
            onChange={(e) => setPageId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
          />
        </div>
      </div>

      <button
        onClick={save}
        disabled={status === "saving"}
        className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
      >
        {status === "saving" ? "Saving..." : "Save Instagram Config"}
      </button>
    </div>
  );
}
