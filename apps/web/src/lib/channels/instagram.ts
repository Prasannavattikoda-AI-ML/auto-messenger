import type { SendResult, InstagramConfig } from "shared";

const GRAPH_API_BASE = "https://graph.instagram.com/v21.0";

export class InstagramChannel {
  private accessToken: string;
  private igUserId: string;

  constructor(config: InstagramConfig) {
    this.accessToken = config.accessToken;
    this.igUserId = config.igUserId;
  }

  async sendDM(recipientId: string, message: string): Promise<SendResult> {
    try {
      const response = await fetch(`${GRAPH_API_BASE}/${this.igUserId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.accessToken}`,
        },
        body: JSON.stringify({
          recipient: { id: recipientId },
          message: { text: message },
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        return {
          success: false,
          error: err.error?.message || `Instagram API error: ${response.status}`,
        };
      }

      const data = await response.json();
      return {
        success: true,
        messageId: data.message_id,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown Instagram error",
      };
    }
  }

  async verifyToken(): Promise<boolean> {
    try {
      const response = await fetch(
        `${GRAPH_API_BASE}/me?fields=id,username&access_token=${this.accessToken}`
      );
      return response.ok;
    } catch {
      return false;
    }
  }
}

export function createInstagramChannel(config: InstagramConfig): InstagramChannel {
  return new InstagramChannel(config);
}
