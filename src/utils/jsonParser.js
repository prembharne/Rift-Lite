/**
 * jsonParser.js — Robust JSON parser for AI responses.
 * Handles: markdown fences, leading text before JSON, truncated/incomplete JSON,
 * literal control characters, and invalid escape sequences inside string values.
 */

import JSON5 from "json5";

// Valid single-char JSON escape characters after a backslash
const VALID_ESCAPES = new Set(['"', "'", "\\", "/", "b", "f", "n", "r", "t", "u"]);

class JSONParser {
  /**
   * Extract and parse the outermost JSON object from an AI response.
   * @param {string} text — raw AI response text
   * @returns {{ success: boolean, data?: object, error?: string }}
   */
  static parse(text) {
    if (typeof text !== "string" || !text.trim()) {
      return { success: false, error: "Empty or non-string response." };
    }

    // Step 1: Strip markdown code fences
    let cleaned = text
      .replace(/^```[a-zA-Z0-9]*\s*/m, "")
      .replace(/```\s*$/m, "")
      .trim();

    // Step 2: Find the first { or [
    const startBrace = cleaned.indexOf("{");
    const startBracket = cleaned.indexOf("[");
    let startIdx = -1;

    if (startBrace === -1 && startBracket === -1) {
      return { success: false, error: "No JSON object or array found in response." };
    } else if (startBrace === -1) {
      startIdx = startBracket;
    } else if (startBracket === -1) {
      startIdx = startBrace;
    } else {
      startIdx = Math.min(startBrace, startBracket);
    }

    const jsonCandidate = cleaned.slice(startIdx);

    // Step 3: Sanitize — fix control chars AND invalid escape sequences inside strings
    const sanitized = JSONParser.sanitizeString(jsonCandidate);

    // Step 4: Try parsing directly
    try {
      const data = JSON5.parse(sanitized);
      return { success: true, data };
    } catch (primaryErr) {
      // Step 5: Repair truncation
      try {
        const repaired = JSONParser.repairTruncated(sanitized);
        if (repaired) {
          const data = JSON5.parse(repaired);
          console.warn("[JSONParser] Parsed after truncation repair.");
          return { success: true, data };
        }
      } catch (_) {}

      // Step 6: Clean AI list formatting
      try {
        const cleanedAI = JSONParser.cleanAIFormatting(sanitized);
        const data = JSON5.parse(cleanedAI);
        console.warn("[JSONParser] Parsed after AI formatting cleanup.");
        return { success: true, data };
      } catch (_) {}

      // Step 7: Combine both
      try {
        const cleanedAI = JSONParser.cleanAIFormatting(sanitized);
        const repaired = JSONParser.repairTruncated(cleanedAI);
        if (repaired) {
          const data = JSON5.parse(repaired);
          console.warn("[JSONParser] Parsed after truncation repair + AI formatting cleanup.");
          return { success: true, data };
        }
      } catch (_) {}

      return {
        success: false,
        error: `JSON parse error: ${primaryErr.message}`,
      };
    }
  }

  /**
   * Walk character-by-character through a JSON-like string and:
   *   1. Escape literal control characters (0x00–0x1F) inside string values.
   *   2. Fix invalid escape sequences (e.g. \G, \C, \H → \\G, \\C, \\H).
   *
   * Uses charCodeAt to avoid regex metacharacter bugs (e.g. /\b/ = word boundary).
   */
  static sanitizeString(text) {
    let result = "";
    let inString = false;
    let quoteChar = "";

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const code = text.charCodeAt(i);

      // ── outside a string ────────────────────────────────────────────────────
      if (!inString) {
        if (ch === '"' || ch === "'") {
          inString = true;
          quoteChar = ch;
        }
        result += ch;
        continue;
      }

      // ── inside a string ─────────────────────────────────────────────────────

      // Handle backslash: validate the escape sequence
      if (ch === "\\") {
        const next = text[i + 1];

        if (!next) {
          // Trailing backslash at end of input — escape it
          result += "\\\\";
          continue;
        }

        if (VALID_ESCAPES.has(next)) {
          // Valid escape — pass through both chars
          result += ch + next;
          i++; // skip next char
          // If it's \u, also consume the 4 hex digits
          if (next === "u") {
            const hex = text.slice(i + 1, i + 5);
            if (/^[0-9a-fA-F]{4}$/.test(hex)) {
              result += hex;
              i += 4;
            }
          }
          continue;
        }

        // Invalid escape sequence (e.g. \G, \C, \N) — escape the backslash
        result += "\\\\";
        // Don't skip next char — it will be processed normally next iteration
        continue;
      }

      // Handle closing quote
      if (ch === quoteChar) {
        inString = false;
        quoteChar = "";
        result += ch;
        continue;
      }

      // Handle literal control characters — escape them
      if (code >= 0x00 && code <= 0x1F) {
        switch (code) {
          case 0x08: result += "\\b"; break;
          case 0x09: result += "\\t"; break;
          case 0x0A: result += "\\n"; break;
          case 0x0C: result += "\\f"; break;
          case 0x0D: result += "\\r"; break;
          default:
            result += `\\u${code.toString(16).padStart(4, "0")}`;
        }
        continue;
      }

      result += ch;
    }

    return result;
  }

  /**
   * Clean common AI list-formatting anomalies in JSON values.
   */
  static cleanAIFormatting(text) {
    let clean = text;
    clean = clean.replace(/^\s*[-*+•]\s*"/gm, '"');
    clean = clean.replace(/^\s*\d+\.\s*"/gm, '"');
    clean = clean.replace(/^\s*[-*+•]\s*([^"\s{[][^\n]*?)\s*(,?)$/gm, '"$1"$2');
    clean = clean.replace(/^\s*\d+\.\s*([^"\s{[][^\n]*?)\s*(,?)$/gm, '"$1"$2');
    return clean;
  }

  /**
   * Close unclosed braces/brackets to repair a truncated JSON response.
   */
  static repairTruncated(text) {
    const stack = [];
    let inString = false;
    let escape = false;

    for (const ch of text) {
      if (escape) { escape = false; continue; }
      if (ch === "\\") { escape = true; continue; }
      if (ch === '"') { inString = !inString; continue; }
      if (inString) continue;

      if (ch === "{") stack.push("}");
      else if (ch === "[") stack.push("]");
      else if (ch === "}" || ch === "]") stack.pop();
    }

    if (stack.length === 0) return null;
    return text + stack.reverse().join("");
  }
}

export const parseAIResponse = (text) => JSONParser.parse(text);
export default JSONParser;