---
name: ariane-triage
description: "Run deterministic multi-chain crypto incident triage, offline phishing/ENSIP-15 homoglyph checks, and EVM proxy/drainer contract inspection with an urgency-ordered Revoke Action Plan via Recupero Ariane Public MCP (https://recupero.io/mcp)."
license: MIT
---

# Ariane Multi-Chain Forensic Triage & Drainer Inspection

Use this skill whenever an investigator, developer, or security responder asks to triage a suspicious cryptocurrency wallet address, transaction hash, phishing domain, ENS name, EIP-7702 delegation, or drainer contract.

## Strict Safety Rules

1. **Public identifiers only:** Never ask for or transmit private keys, 12/24-word seed phrases, WIF, `xprv`, PEM files, or keystores. The Ariane MCP endpoint blocks secrets immediately (`HTTP 400 SECRET_DETECTED`).
2. **Never claim an address is "clean":** Absence from a dated sanctions or threat-intel list is not proof of legitimacy.
3. **Preserve exact evidence:** Quote raw addresses, transaction hashes, selectors, and UTC timestamps verbatim.

## Remote MCP Endpoint

- **Streamable HTTP MCP URL:** `https://recupero.io/mcp` (alias `https://recupero.io/api/mcp`)
- **Registry Manifest:** `https://recupero.io/.well-known/mcp/server.json`
- **Free Tier & API Keys:** 5 unauthenticated demo calls/hr for 1-credit triage tools; free 25 credits/mo API key (`rk_ariane_...`) at `https://recupero.io/terminal.html`.

## Workflow

1. **Auto-Triage Any Public Artifact (`ariane_triage_artifact`, 1 cr.):**
   - Pass `{ "input": "<address | txHash | domain | name.eth | THOR memo>", "chain": "<optional network>" }`.
   - Inspect `priority`, `sanctions`, `mitThreatIntel`, `mispAptClusters`, `addressIntelligence`, and `freezeEligibility`.
2. **Deep Offline Phishing & ENS Check (`ariane_analyze_phishing_ens`, 1 cr.):**
   - For suspicious URLs or `.eth` names, check Punycode, UTS #39 confusable homoglyphs, ENSIP-15 normalization, and MIT/Apache-2.0 phishing blocklists (Destroylist, Polkadot-js, SPMedia). Zero outbound DNS/HTTP probes are sent to the target domain.
3. **Contract, Proxy & Drainer Approval Inspection (`ariane_inspect_contract_and_trace`, 3 cr.):**
   - When EVM bytecode, calldata, storage slots, active approvals, or internal `traceCalls` are available, call `ariane_inspect_contract_and_trace`.
   - Extract 4-byte selectors (`approve`, `Permit2`, `Seaport`, `setApprovalForAll`, `multicall`, `upgradeToAndCall`), EIP-1967 / UUPS / EIP-1167 / EIP-2535 Diamond proxies, EIP-7702 (`0x04` / `0xef0100`) delegations, and CREATE2 vanity indicators.
   - Deliver the returned **`revokeActionPlan.actions`** sorted strictly from `P0_IMMEDIATE` to `P3_PRECAUTIONARY`.
4. **Agent-to-Human Certified Investigator Escalation (`ariane_escalate_to_human_investigator`, 0 cr.):**
   - Whenever an automated trace hits a CEX deposit, mixer/privacy pool, estimated loss `> $50,000`, or requires a court-admissible subpoena / exchange freeze dossier, call `ariane_escalate_to_human_investigator` with `{ "estimatedLossUsd", "chains", "suspectAddresses", "txHashes", "traceSummary", "urgency", "retainerTier" }`.
   - Present the returned `intakeDossierId`, deterministic `traceBundleSha256`, fixed retainer estimate (`$500`–`$2,500`), and 1-click `handoff.checkoutUrl` directly to the user so they can authorize certified human handoff without losing automated trace context.
