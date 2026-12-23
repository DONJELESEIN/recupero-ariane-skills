---
name: ariane-bridge-trace
description: "Decode and correlate cross-chain bridge crossings across Allbridge Core (USDT TRON/EVM/Solana/Sui), Hyperlane Mailbox, Wormhole VAA/NTT, Circle CCTP v2 (domains 0-10 incl. Solana domain 5 & hooks), and THORChain/Maya memos via Recupero Ariane Public MCP."
license: MIT
---

# Ariane Cross-Chain Bridge Crossing & Memo Tracer

Use this skill when stolen or disputed funds cross chains via Allbridge Core, Hyperlane, Wormhole TokenBridge/NTT, Circle CCTP v1/v2, or THORChain/Maya Protocol.

## Forensic Rigor Rules

1. **Require protocol-level linkage:** Never join a source deposit and destination withdrawal solely by approximate timestamp and amount. Always verify deterministic protocol identifiers (`correlationKey`, Hyperlane `messageId`, Wormhole `vaaId`/`vaaDigest`, CCTP `nonce + sourceDomain + destinationDomain`, or Allbridge `sourceChainId + destChainId + nonce`).
2. **Respect non-EVM `bytes32` domains:** Never truncate Solana (`domain 5` / `1399811149`), Sui, Aptos, or TRON `bytes32` recipients into fake `0x` EVM addresses.
3. **Inspect CCTP v2 `hookData`:** When `hook.present === true`, follow the unwrapped beneficiary or downstream swap/forwarder execution before attributing the terminal recipient.

## Remote MCP Endpoint

- **Streamable HTTP MCP URL:** `https://recupero.io/mcp`
- **Discovery:** `https://recupero.io/.well-known/mcp/server.json`

## Workflow

1. **Extended Bridge Crossing Decode & Correlation (`ariane_trace_bridge_crossing`, 2 cr.):**
   - Pass any combination of `contractAddress`, `calldata`, `logs`, `messageHex`, `vaaHex`, or paired `{ "sourceLeg": {...}, "destinationLeg": {...} }`.
   - Supported rails:
     - **Allbridge Core (`MIT` spec):** `swapAndBridge` / `receiveTokens`, `TokensSent`/`TokensReceived`, 32B/extended messages, TRON USDT corridor flagging.
     - **Hyperlane (`Apache-2.0` spec):** Canonical EVM/Solana domains (incl. Solana `1399811149`), binary `Message.sol` header/body, deterministic `messageId = keccak256(message)`, Warp Route transfers.
     - **Wormhole VAA & NTT (`Apache-2.0` spec):** Binary VAA header/Guardian indices/body/double-keccak digest, TokenBridge payload 1/3, NTT transceiver (`0x9945ff10`) & NativeTokenTransfer (`0x994e5454`) payloads.
     - **Circle CCTP v2 (`Apache-2.0` spec):** `TokenMessengerV2`/`MessageTransmitterV2`, domains `0..10` (incl. Solana domain `5`), `depositForBurn`/`depositForBurnWithHook`/`receiveMessage`, `hookData` unwrapping, fast-transfer threshold detection, and `nonce + sourceDomain + destinationDomain` correlation.
   - Review `correlation.status` (`correlated_crossing`, `source_only`, `destination_only`, `mismatch`) and `destinationSanctions`.
2. **THORChain & Maya Swap Memos (`ariane_parse_thor_maya_memo`, 1 cr.):**
   - Pass `{ "memo": "=:BTC.BTC:bc1q...:0/1/0:thor:50" }` to extract target asset, destination address, streaming-swap interval/quantity, affiliate fee bps, and local destination sanctions check.
