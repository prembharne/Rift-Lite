/**
 * opencodeClient.js — OpenCode (OpenAI) API client.
 * Exports a singleton `opencodeClient` with a `callAI(systemPrompt, userPrompt)` method.
 * Uses fetch() directly from the frontend.
 */

// Using Vite proxy to avoid CORS issues
const API_BASE = "/api/opencode/zen/go/v1/chat/completions";

class OpenCodeClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
  }

  async callAI(systemPrompt, userPrompt, model = "gpt-4o") {
    if (!this.apiKey || this.apiKey === "your_key_here") {
      throw new Error(
        "OpenCode API key not configured. Set VITE_OPENCODE_KEY in your .env file."
      );
    }

    const payload = {
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.2,
    };

    let response;
    const maxRetries = 3;
    let delay = 1000;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        response = await fetch(API_BASE, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (response.ok) break;

        // Retry on 429 rate limit or 5xx server errors
        if (response.status === 429 || response.status >= 500) {
          if (attempt === maxRetries) {
            const body = await response.text().catch(() => "");
            throw new Error(`OpenCode API error ${response.status}: ${body || response.statusText}`);
          }
        } else {
          const body = await response.text().catch(() => "");
          throw new Error(`OpenCode API error ${response.status}: ${body || response.statusText}`);
        }
      } catch (err) {
        if (attempt === maxRetries) {
          throw new Error(`Network error (Failed to fetch after ${maxRetries} attempts): ${err.message}`);
        }
      }

      await new Promise((resolve) => setTimeout(resolve, delay));
      delay *= 2;
    }

    let json;
    try {
      json = await response.json();
    } catch (err) {
      throw new Error(`Failed to parse API response: ${err.message}`);
    }

    const content = json?.choices?.[0]?.message?.content;
    if (typeof content !== "string") {
      throw new Error("Unexpected response shape from OpenCode API.");
    }

    return content;
  }
}

const apiKey = import.meta.env.VITE_OPENCODE_KEY || "";
const opencodeClient = new OpenCodeClient(apiKey);

export { opencodeClient, OpenCodeClient };
export default opencodeClient;
