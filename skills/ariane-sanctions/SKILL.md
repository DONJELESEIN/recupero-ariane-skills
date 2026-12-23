---
name: ariane-sanctions
description: "Screen EVM, Bitcoin, TRON, and Solana addresses against OFAC SDN, EU, UKSL (FCDO), and UN-1718 sanctions lists, seized-venue windows (eXch/TradeOgre), MISP Galaxy APT clusters, and stablecoin/VASP freeze eligibility via Recupero Ariane Public MCP."
license: MIT
---

# Ariane Multi-Jurisdiction Sanctions & Freeze Eligibility Screening

Use this skill for compliance screening, counterparty due diligence, incident escalation, and stablecoin freeze-window assessment.

## Strict Honesty & Compliance Rules

1. **Dated list reporting:** Always report the exact `listDate` and `sourceProvenance` (MIT/Apache-2.0/CC0 feeds) returned by Ariane.
2. **No "clean" clearance:** Never certify an unlisted address as compliant or risk-free; state explicitly that it was not matched on the dated local snapshot.
3. **Contract-level stablecoin accuracy:** Never assume every dollar-pegged token is freezable — distinguish native issuer-freezable contracts (`USDT`, `USDC`, `PYUSD`, `RLUSD`, `EURC`) from non-freezable decentralized or bridged traps (`DAI`, `USDS`, `BSC-USD`).

## Remote MCP Endpoint

- **Streamable HTTP MCP URL:** `https://recupero.io/mcp`
- **Discovery:** `https://recupero.io/.well-known/mcp/server.json`

## Workflow

1. **Sanctions & Seized-Venue Screen (`ariane_screen_sanctions`, 1 cr.):**
   - Supply `{ "chain": "ethereum", "address": "0x...", "timestampSec": <optional> }`, or supply caller-side graph `{ "nodes": [...], "edges": [...] }` for multi-hop exposure.
   - Check `addressScreening.listedByAnyAuthority`, `canonicalAuthorities` (`OFAC`, `EU`, `UKSL`, `UN-1718`), `sanctionedIssuerExposure` (e.g., A7A5), `seizedVenue` (`eXch` / `TradeOgre`), and `mispAptClusters`.
2. **Glass-Box Public Attribution (`ariane_address_intelligence`, 2 cr.):**
   - Resolves stateless public layers only (`privateDbConsulted: false`), including verified exchanges, protocol registries, and bytecode fingerprinting.
3. **Stablecoin & VASP Freeze Matrix (`ariane_stablecoin_freeze_matrix`, 2 cr. & `ariane_detect_cex_deposits`, 2 cr.):**
   - Call `ariane_stablecoin_freeze_matrix` with `{ "chain": "<chain>", "asset": "<symbol or contract>" }` to confirm whether an issuer freeze is technically possible and retrieve official law-enforcement portal routes.
   - If tracing deposits into exchanges, pass caller-supplied `{ "nodes": [...], "edges": [...] }` to `ariane_detect_cex_deposits`.
