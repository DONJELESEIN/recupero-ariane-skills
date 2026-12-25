# Recupero Ariane Public Forensics Skills (`skills.sh` — MIT)

[![Recupero MCP connector](https://glama.ai/mcp/connectors/io.recupero/recupero/badges/score.svg)](https://glama.ai/mcp/connectors/io.recupero/recupero)
[![skills.sh](https://skills.sh/b/DONJELESEIN/recupero-ariane-skills)](https://skills.sh/DONJELESEIN/recupero-ariane-skills)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Four open-source **MIT-licensed** agent skills built for [`skills.sh`](https://skills.sh) (`npx skills add`), Claude Code, Cursor, Windsurf, Codex CLI, and Antigravity.

Every skill targets Recupero's **stateless, read-only public Remote MCP endpoint (`https://recupero.io/mcp`)** and **never** accesses private client cases or private analyst databases.

## Install via `skills.sh`

```bash
# Install all 4 Ariane forensic skills
npx skills add DONJELESEIN/recupero-ariane-skills

# Or install an individual skill
npx skills add DONJELESEIN/recupero-ariane-skills --skill ariane-triage
npx skills add DONJELESEIN/recupero-ariane-skills --skill ariane-sanctions
npx skills add DONJELESEIN/recupero-ariane-skills --skill ariane-bridge-trace
npx skills add DONJELESEIN/recupero-ariane-skills --skill ariane-stix-export
```

## Available Skills

| Skill | Primary Ariane MCP Tools | Credit Cost | Purpose |
| :--- | :--- | ---: | :--- |
| [`ariane-triage`](skills/ariane-triage/SKILL.md) | `ariane_triage_artifact`, `ariane_analyze_phishing_ens`, `ariane_inspect_contract_and_trace`, `ariane_escalate_to_human_investigator` | 0–3 cr. | Instant multi-chain address, tx hash, phishing domain, ENS homoglyph, and drainer/proxy contract triage + urgency-ordered Revoke Action Plan. |
| [`ariane-sanctions`](skills/ariane-sanctions/SKILL.md) | `ariane_screen_sanctions`, `ariane_address_intelligence`, `ariane_stablecoin_freeze_matrix`, `ariane_detect_cex_deposits` | 1–2 cr. | Multi-jurisdiction OFAC/EU/UKSL/UN-1718 sanctions screening, seized-venue windows, MISP Galaxy APT enrichment, and stablecoin/VASP freeze eligibility. |
| [`ariane-bridge-trace`](skills/ariane-bridge-trace/SKILL.md) | `ariane_trace_bridge_crossing`, `ariane_parse_thor_maya_memo` | 1–2 cr. | Deterministic cross-chain bridge crossing decoding & correlation across Allbridge Core, Hyperlane, Wormhole VAA/NTT, Circle CCTP v2, and THORChain/Maya. |
| [`ariane-stix-export`](skills/ariane-stix-export/SKILL.md) | `ariane_export_stix_uco` | 2 cr. | Interoperable law-enforcement & SOC export producing OASIS STIX 2.1 bundles, CASE/UCO 1.5.0 JSON-LD with SHA-256 ProvenanceRecord, and CC0-1.0 MISP objects. |

## Remote MCP Configuration (`https://recupero.io/mcp`)

Discovery (`GET https://recupero.io/.well-known/mcp/server.json`, `tools/list`) and 5 demo calls/hour on 1-credit triage tools are unauthenticated. Mint a free `25 credits/month` API key (`rk_ariane_...`) at [recupero.io/terminal.html](https://recupero.io/terminal.html):

```json
{
  "mcpServers": {
    "recupero-ariane": {
      "type": "streamable-http",
      "url": "https://recupero.io/mcp",
      "headers": {
        "Authorization": "Bearer ${ARIANE_API_KEY}"
      }
    }
  }
}
```

## Local Stdio MCP Proxy (`server.mjs` / Docker)

For MCP hosts that require a local stdio server (including Glama server inspection, Claude Desktop, or containerized agents), this repository includes a zero-dependency Node.js 20+ stdio-to-Streamable-HTTP proxy (`server.mjs`) and minimal `Dockerfile` forwarding directly to `https://recupero.io/mcp`:

```bash
# Run directly with Node.js >= 20 (unauthenticated discovery + 5 demo calls/hour)
node server.mjs

# Optional: pass a free self-serve API key for higher limits
RECUPERO_API_KEY=rk_ariane_... node server.mjs

# Or run via Docker
docker build -t recupero-ariane-mcp .
docker run --rm -i recupero-ariane-mcp
```

MCP client stdio configuration:

```json
{
  "mcpServers": {
    "recupero-ariane": {
      "command": "node",
      "args": ["/path/to/recupero-ariane-skills/server.mjs"],
      "env": {
        "RECUPERO_API_KEY": "${RECUPERO_API_KEY}"
      }
    }
  }
}
```

## Security & License

- **Website & Terminal:** [https://recupero.io](https://recupero.io) · [https://recupero.io/terminal.html](https://recupero.io/terminal.html)
- **License:** MIT (`SPDX-License-Identifier: MIT`)
- **Anti-Secret Guard:** Never submit private keys, recovery phrases, WIF, `xprv`, or keystores; all endpoints reject secrets immediately with HTTP `400` (`SECRET_DETECTED`).
- **Stateless Isolation:** Public tools enforce strict `db: null` isolation from private client dossiers.
