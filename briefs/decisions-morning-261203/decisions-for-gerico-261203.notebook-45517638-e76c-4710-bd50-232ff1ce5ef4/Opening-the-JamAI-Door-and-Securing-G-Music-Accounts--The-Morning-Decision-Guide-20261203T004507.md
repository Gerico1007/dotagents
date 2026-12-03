# Opening the JamAI Door and Securing G.Music Accounts: The Morning Decision Guide

## Introduction

What if you could ask ChatGPT to transcribe, compose, and render custom music on your home studio computer—without handing over the keys to your entire digital house?

Over the night of December 2–3, 2026, two major software systems moved forward on Eury, Gérico's central host computer. One system acts as the high-security front door lock for all G.Music services, while the other is a specialized remote doorway allowing ChatGPT to call JamAI music tools. This lesson walks through the exact state of both projects, how they connect, and the precise decision sequence awaiting Gérico on the morning of December 3.

By the end of this lesson, you will be able to:

- Differentiate what was actually built overnight from what remains strictly in the planning phase.
- Explain the architectural connection between the JamAI MCP door and G.Music Accounts.
- Evaluate decisions D1 through D7 and AC1 through AC3 with their choices, recommendations, and dependencies.
- Execute the recommended morning sequence to unblock software development without compromising system security.

## The Story of the Night: What Was Built vs. What Is Planned

To understand the morning decisions, we must first split the story into two distinct software efforts running on **Eury** (Gérico's host machine):

### 1. G.Music Accounts (The Master House Keys)

Think of G.Music Accounts as an independent identity issuer—like having your own private "Sign in with Google" server hosted right at home using an open-source security tool called **Authentik**.

Here is what was actually **built and executed overnight** by the automated Salix lane:

- **Loopback Execution**: Authentik is running in a Docker Compose setup, listening strictly on loopback port `127.0.0.1:9440`. It has zero public internet access.
- **Off-Host Encrypted Backups**: Two complete backup snapshots were created and verified using `restic` pointing to a private Backblaze B2 bucket. A systemd timer is active, scheduled for nightly runs at 03:34.
- **First Administrator**: Created directly by Gérico on Eury's local screen at 00:21.
- **First Client Registered**: The **Miadi** application provider was registered at 00:24 ( awaiting further client integration from Mia and William's team).
- **Restore Rehearsal & Pull Request**: Step 10 (restore rehearsal into an isolated project) and Step 12 (opening a Pull Request on branch `1-phase-1-approval-record`) were prepared overnight. Agents never merge this PR—that remains Gérico's decision (**AC1**).

### 2. The JamAI Door (JamAI Remote MCP)

JamAI is the Assembly's music toolbox on Eury. It handles ABC notation rendering, audio stem separation, chord listening, and publishing. The goal is to let Gérico open ChatGPT, use a custom « JamAI » plugin, and run these tools remotely.

Here is the critical distinction: **Nothing has been built for the JamAI door yet.**

- The architecture plan (`PLAN.md`) was written by ♠️ Nyro and thoroughly cross-checked and validated by Sugi ("PASS WITH NOTES").
- Zero code has been written, pushed, or exposed because Gérico explicitly commanded: *"Do not start building until decisions D1 and D2 are made."*

### The Settled Decision: D8

One decision was already finalized on 2026-12-02. **D8 (Token Lifetimes)** is decided and locked: JamAI connector tokens will match the exact lifetime policies of Chimera (access tokens last 8 hours, refresh tokens are single-use, and a hard re-authentication cap is set at 90 days).

> Recommended · Infographic: Built vs. Planned Blueprint

## Connecting the Door and House Keys

How do the JamAI door and G.Music Accounts connect?

When a remote client like ChatGPT knocks on the JamAI door (`jamai-mcp.gmusicassembly.com/mcp`), the JamAI connector needs to check **who** is knocking before running tools on Eury.

### The Identity Bridge (Decision D1)

On 2026-11-28, Gérico established a foundational rule: *Miadi identity belongs to Miadi and cannot become G.Music's central identity authority.* That eliminated using Miadi tokens for JamAI.

This leaves two primary ways for JamAI to verify identity:

1. **A dedicated JamAI API Key**: A secret key held by Gérico, typed once when connecting the plugin. This allows the JamAI door to be built immediately without waiting for anything else.
2. **G.Music Accounts (OIDC)**: ChatGPT redirects Gérico to sign in at `accounts.gmusicassembly.com` using Authentik.

Because G.Music Accounts Phase 1 is currently locked to loopback ( port 9440) and has not been approved for public internet routing, using Accounts for JamAI requires three prerequisite steps: completing Phase 1, opening the public route (**AC2**), and approving JamAI as Accounts' second official OIDC client.

Choosing a **JamAI key first, with** **migration to G.Music Accounts later** allows building (Phase P1) to begin immediately. Moving to Accounts later only changes the sign-in page (`/authorize`), leaving all token, ledger, and tool code completely untouched.

> Recommended · Audio: French Audio Discussion: L'Histoire de la Nuit

## Walking Through the JamAI Door Decisions: D1 to D7

To unblock the construction of the JamAI door, Gérico needs to review decisions **D1 through D7**. Here is the breakdown of each decision, its choices, the recommended answer, and what it unblocks:

- **D1: Identity Mechanism**
  - **Choices**: (a) JamAI key now; (b) Sign-in with G.Music Accounts later; (c) JamAI key now, Accounts sign-in later.
  - **Recommendation**: **(c) Key now, Accounts later.**
  - **Unblocks**: Immediate start of Phase P1 construction.
- **D2: Door Address**
  - **Choices**: `jamai-mcp.gmusicassembly.com` vs another subdomain. (`jamai.gmusicassembly.com` is already occupied by public documentation).
  - **Recommendation**: **jamai-mcp.gmusicassembly.com**.
  - **Unblocks**: Route configuration and OAuth metadata endpoints.
- **D3: Plugin Display Name**
  - **Recommendation**: Display name **« JamAI »**, developer name **gmusic** (matching Chimera).
  - **Unblocks**: ChatGPT manifest registration.
- **D4: Version 1 Tool Families**
  - **Choices**: Serve tool families T1–T6 (reading, ABC rendering, listening/separation, publishing) vs a smaller subset. Leave out T7 (MuseScore).
  - **Recommendation**: **T1 to T6 in v1, T7 out.** (T7 controls active desktop windows on Eury and requires separate screen-sharing safeguards).
  - **Unblocks**: Connector tool allowlist definition.
- **D5: Code Repository Location**
  - **Recommendation**: Create a new standalone repository `jamai-connector` under owner `gmusic1007` (reusing clean OAuth framework code from William's team).
  - **Unblocks**: Git repository creation and CI setup.
- **D6: Render Link Delivery**
  - **Choices**: Expiring unguessable direct HTTPS links vs MCP resource links (which ChatGPT cannot play natively).
  - **Recommendation**: **Unguessable 128-bit random links expiring after 7 days** or upon workspace deletion.
  - **Unblocks**: Audio playback capability inside ChatGPT conversations.
- **D7: Allowed Users for Version 1**
  - **Recommendation**: **Gérico alone.**
  - **Unblocks**: Access control and scope policy enforcement.

> Recommended · Audio: English Audio Discussion: Walkthrough of JamAI Decisions

## The Morning Checklist: G.Music Accounts Decisions AC1 to AC3

In addition to the JamAI decisions, three specific governance actions pertain to G.Music Accounts:

- **AC1: Merge the Phase 1 Pull Request**
  - **Action**: The automated lane completed steps 1–11 of Phase 1 and opened a Pull Request on GitHub (`gmusic1007/gmusic-accounts`). Gérico reads the summary, verifies evidence, and merges the PR into `main`.
  - **Unblocks**: Formal repository completion of Phase 1.
- **AC2: Open Accounts to the Public Internet**
  - **Action**: Create the Cloudflare DNS record and Gateway TLS ingress rule for `accounts.gmusicassembly.com`, then update Authentik's internal Base URL setting from localhost (`127.0.0.1:9440`) to the public URL.
  - **Unblocks**: Public SSO availability and prerequisites for JamAI OIDC integration.
- **AC3: Confirm Backblaze B2 Two-Factor Authentication**
  - **Action**: Gérico logs into the Backblaze B2 administrative console and confirms 2FA is active on the account holding the off-host backups.
  - **Unblocks**: Security baseline compliance.

### Recommended Morning Sequence for Gérico

1. **Listen & Review**: Review the story of the night.
2. **Unblock JamAI (D1 & D2)**: Decide D1 (Key now, Accounts later) and D2 (`jamai-mcp.gmusicassembly.com`). This single step unblocks all development work for Phase P1.
3. **Confirm D3–D7**: Accept the recommended operational defaults for D3 through D7.
4. **Merge Accounts Phase 1 (AC1)**: Review the PR summary and merge the codebase.
5. **Schedule AC2 & AC3**: Execute public exposure and 2FA confirmation whenever ready.

> Recommended · Infographic: Guide Visuel des Décisions du Matin

## Summary

Overnight, G.Music Accounts Phase 1 reached a fully operational, backed-up local state on Eury (port 9440), while the JamAI remote MCP door was completely planned and validated. By approving decision D1 (JamAI key now, Accounts later) and D2 (domain address), software development for the JamAI door can begin immediately without compromising host security or waiting for public domain rollouts.

### Key Takeaways

- **Accounts Status**: Authentik is running locally on port 9440 with verified off-host Backblaze B2 backups (03:34 timer) and an admin account created; PR is ready for merge (**AC1**).
- **JamAI Status**: Plan `PLAN.md` is validated, but zero code is built yet, adhering to the build hold until D1/D2 are decided.
- **Decided Token Lifetimes (D8)**: Access token 8 hours, refresh token single-use, 90-day absolute re-auth limit.
- **Bridge Strategy (D1)**: Using a JamAI key now unblocks Phase P1 immediately, allowing smooth migration to G.Music Accounts OIDC once `accounts.gmusicassembly.com` goes public (**AC2**).
- **Tool Scope (D4)**: Version 1 serves tool families T1–T6 (reading, ABC, audio listening, publishing) while leaving T7 (desktop MuseScore) isolated.
