#!/usr/bin/env node
/**
 * Recupero Ariane Public Forensics — Zero-dependency MCP stdio-to-Streamable-HTTP proxy.
 * License: MIT (SPDX-License-Identifier: MIT)
 *
 * Forwards newline-delimited JSON-RPC 2.0 MCP messages on stdin/stdout to
 * https://recupero.io/mcp (stateless, read-only public forensics endpoint).
 *
 * Optional environment variables:
 *   RECUPERO_API_KEY (or ARIANE_API_KEY) — Bearer token for higher quota
 *   RECUPERO_MCP_URL                     — Override endpoint URL (default: https://recupero.io/mcp)
 */

import { createInterface } from "node:readline";

const ENDPOINT = (process.env.RECUPERO_MCP_URL || "https://recupero.io/mcp").trim();
const API_KEY = (process.env.RECUPERO_API_KEY || process.env.ARIANE_API_KEY || "").trim();

let sessionId = null;
let protocolVersion = null;

function writeLine(payload) {
  const line = typeof payload === "string" ? payload : JSON.stringify(payload);
  process.stdout.write(line.replace(/\r?\n/g, "") + "\n");
}

function sendError(id, code, message, data) {
  if (id === undefined) return;
  const err = { code, message };
  if (data !== undefined) err.data = data;
  writeLine({ jsonrpc: "2.0", id, error: err });
}

function parseSseMessages(text) {
  const out = [];
  let dataLines = [];
  for (const rawLine of text.split(/\r?\n/)) {
    if (rawLine === "") {
      if (dataLines.length > 0) {
        out.push(dataLines.join("\n"));
        dataLines = [];
      }
      continue;
    }
    if (rawLine.startsWith("data:")) {
      dataLines.push(rawLine.slice(5).trimStart());
    }
  }
  if (dataLines.length > 0) {
    out.push(dataLines.join("\n"));
  }
  return out;
}

async function handleMessage(rawLine) {
  const trimmed = rawLine.trim();
  if (!trimmed) return;

  let msg;
  try {
    msg = JSON.parse(trimmed);
  } catch (err) {
    sendError(null, -32700, "Parse error: invalid JSON");
    return;
  }

  const isNotification =
    msg && typeof msg === "object" && !Array.isArray(msg) && !Object.prototype.hasOwnProperty.call(msg, "id");

  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream",
    "User-Agent": "recupero-ariane-mcp-stdio/1.1.0",
  };
  if (API_KEY) {
    headers["Authorization"] = `Bearer ${API_KEY}`;
  }
  if (sessionId) {
    headers["Mcp-Session-Id"] = sessionId;
  }
  if (protocolVersion) {
    headers["MCP-Protocol-Version"] = protocolVersion;
  }

  let response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers,
      body: JSON.stringify(msg),
    });
  } catch (err) {
    process.stderr.write(`[recupero-ariane-mcp] upstream fetch error: ${err?.message || err}\n`);
    if (!isNotification) {
      sendError(msg?.id, -32603, `Upstream MCP endpoint unreachable: ${err?.message || "network error"}`);
    }
    return;
  }

  const nextSession = response.headers.get("mcp-session-id");
  if (nextSession) sessionId = nextSession;

  const nextProto = response.headers.get("mcp-protocol-version");
  if (nextProto) protocolVersion = nextProto;

  if (response.status === 202 || response.status === 204) {
    return;
  }

  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  const bodyText = await response.text();

  if (!bodyText.trim()) {
    if (!response.ok && !isNotification) {
      sendError(msg?.id, -32603, `Upstream HTTP ${response.status}`);
    }
    return;
  }

  if (contentType.includes("text/event-stream")) {
    for (const chunk of parseSseMessages(bodyText)) {
      const cleaned = chunk.trim();
      if (!cleaned) continue;
      try {
        const parsed = JSON.parse(cleaned);
        if (parsed?.result?.protocolVersion) {
          protocolVersion = parsed.result.protocolVersion;
        }
        writeLine(parsed);
      } catch {
        process.stderr.write(`[recupero-ariane-mcp] skipped non-JSON SSE event\n`);
      }
    }
    return;
  }

  try {
    const parsed = JSON.parse(bodyText);
    if (parsed?.result?.protocolVersion) {
      protocolVersion = parsed.result.protocolVersion;
    }
    if (!isNotification || parsed?.error) {
      writeLine(parsed);
    }
  } catch {
    if (!isNotification) {
      sendError(msg?.id, -32603, `Upstream returned non-JSON HTTP ${response.status}`);
    }
  }
}

let chain = Promise.resolve();
const rl = createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
  terminal: false,
});

rl.on("line", (line) => {
  chain = chain.then(() => handleMessage(line)).catch((err) => {
    process.stderr.write(`[recupero-ariane-mcp] unhandled error: ${err?.message || err}\n`);
  });
});

rl.on("close", () => {
  chain.finally(() => process.exit(0));
});
