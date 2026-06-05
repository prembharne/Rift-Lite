/**
 * exportUtils.js — Shared export-to-markdown utility.
 * Converts a JSON object into formatted markdown and triggers a file download.
 */

/**
 * Convert a result object to a formatted markdown string.
 * @param {string} title - Document title
 * @param {Record<string, any>} data - Flat object with serializable values
 * @returns {string} formatted markdown
 */
function buildMarkdown(title, data) {
  const lines = [`# ${title}\n`];
  const entries = Object.entries(data);

  for (const [key, value] of entries) {
    const label = key.replace(/([A-Z])/g, " $1").replace(/^./, (s) =>
      s.toUpperCase()
    );

    lines.push(`## ${label}\n`);

    if (Array.isArray(value)) {
      if (value.length === 0) {
        lines.push("_None._\n");
      } else {
        value.forEach((item) => {
          if (typeof item === "object" && item !== null) {
            const pairs = Object.entries(item)
              .map(([k, v]) => `**${k}:** ${v}`)
              .join(" · ");
            lines.push(`- ${pairs}`);
          } else {
            lines.push(`- ${item}`);
          }
        });
      }
    } else if (typeof value === "object" && value !== null) {
      lines.push("```json");
      lines.push(JSON.stringify(value, null, 2));
      lines.push("```\n");
    } else if (typeof value === "number") {
      lines.push(`**${value}**\n`);
    } else {
      lines.push(`${value}\n`);
    }

    lines.push("\n");
  }

  lines.push(`---\n_Exported from Rift Lite at ${new Date().toISOString()}_`);
  return lines.join("\n");
}

/**
 * Trigger a markdown file download in the browser.
 * @param {string} title - Document title used as filename header and default name
 * @param {Record<string, any>} data - Result object to export
 * @param {string} [filename] - Optional custom filename (without extension)
 */
export function exportToMarkdown(title, data, filename) {
  const md = buildMarkdown(title, data);
  const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = (filename || title.replace(/\s+/g, "_")) + ".md";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}