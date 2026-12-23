---
name: ariane-stix-export
description: "Convert blockchain forensic triage findings, addresses, transactions, or phishing incidents into interoperable OASIS STIX 2.1 bundles, CASE/UCO 1.5.0 JSON-LD with SHA-256 ProvenanceRecord, and CC0-1.0 MISP Objects via Recupero Ariane Public MCP."
license: MIT
---

# Ariane Law-Enforcement & SOC Export (STIX 2.1 / CASE-UCO 1.5.0 / MISP)

Use this skill when an analyst, SOC team, exchange compliance desk, or law-enforcement partner needs machine-readable forensic intelligence artifacts compatible with **Autopsy, Hansken, OpenCTI, MISP, Maltego, or SIEM platforms**.

## Forensic Integrity & Legal Boundary

- Every export produces deterministic **RFC 4122 UUIDv5** identifiers and a canonical **SHA-256 `evidenceSha256`** digest embedded inside `case-investigation:ProvenanceRecord` (`uco-types:Hash`) and MISP `sha256-provenance`.
- Output supports integrity, provenance, and tool interoperability; final judicial admissibility always remains the prerogative of the court.
- Never submit private keys, seed phrases, or unredacted victim KYC documents to public endpoints.

## Remote MCP Endpoint

- **Streamable HTTP MCP URL:** `https://recupero.io/mcp`
- **Discovery:** `https://recupero.io/.well-known/mcp/server.json`

## Workflow

1. **Run Initial Triage (optional, 1 cr.):**
   - Call `ariane_triage_artifact` on the address, transaction hash, or phishing domain first to gather sanctions, attribution, and MISP Galaxy APT cluster enrichment.
2. **Generate Interoperable Bundles (`ariane_export_stix_uco`, 2 cr.):**
   - Pass either `{ "triageResult": <output from ariane_triage_artifact>, "format": "all" }` OR direct fields `{ "address": "0x...", "txHash": "0x...", "chain": "ethereum", "sender": "...", "recipient": "...", "asset": "USDC", "amount": "50000000000", "threatActors": ["Lazarus Group"], "format": "all" }`.
   - Select `format`: `"all"` (default), `"stix"`, `"case_uco"`, or `"misp"`.
3. **Deliver & Verify:**
   - Save `stixBundle` as `<case>-stix-2.1.json` (OpenCTI / SIEM / TAXII ingestion).
   - Save `caseUcoBundle` as `<case>-case-uco-1.5.jsonld` (Autopsy / Hansken / DOJ / Europol CASE-UCO ingestion).
   - Save `mispObject` as `<case>-misp-object.json` (MISP event attachment, CC0-1.0 template).
   - Record `evidenceSha256` alongside the exported files for chain-of-custody verification.
