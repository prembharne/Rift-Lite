/**
 * aiClient.js — OOP-flavored OpenRouter API client.
 * Exports a singleton `aiClient` with a `callAI(systemPrompt, userPrompt)` method.
 * Uses fetch() directly from the frontend. All responses expected as strict JSON.
 */

const API_BASE = "https://openrouter.ai/api/v1/chat/completions";

class AIClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
  }

  /**
   * Call the OpenRouter chat completions endpoint.
   * @param {string} systemPrompt
   * @param {string} userPrompt
   * @returns {Promise<string>} raw text from response.choices[0].message.content
   * @throws {Error} on network failure or non-OK response
   */
  async callAI(systemPrompt, userPrompt, model = "meta-llama/llama-3.1-8b-instant") {
    if (!this.apiKey || this.apiKey === "your_key_here") {
      throw new Error(
        "OpenRouter API key not configured. Set VITE_OPENROUTER_KEY in your .env file."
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

        // Retry on 429 or 5xx server errors
        if (response.status === 429 || response.status >= 500) {
          if (attempt === maxRetries) {
            const body = await response.text().catch(() => "");
            throw new Error(`OpenRouter API error ${response.status}: ${body || response.statusText}`);
          }
        } else {
          const body = await response.text().catch(() => "");
          throw new Error(`OpenRouter API error ${response.status}: ${body || response.statusText}`);
        }
      } catch (err) {
        if (err.message.startsWith("OpenRouter API error")) throw err;
        if (attempt === maxRetries) {
          throw new Error(`Network error (failed after ${maxRetries} attempts): ${err.message}`);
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
      throw new Error("Unexpected response shape from OpenRouter API.");
    }

    return content;
  }
}

// Singleton — reads key from Vite env at import time
const apiKey = import.meta.env.VITE_OPENROUTER_KEY || "";
const aiClient = new AIClient(apiKey);

export { aiClient, AIClient };
export default aiClient;