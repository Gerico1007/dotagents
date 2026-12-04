# Bridging Automated Factory Runs and Multi-Layer Team Architectures

## Introduction

What happens when an automated AI factory spawns an agent, but leaves behind its persona, team identity, and audit trail? In the G.Music Assembly environment, automated brief executions via Chimera bypassed the foundation layer, spawning "bare" sessions stripped of their team identity. Understanding how to align automated factory execution with team orchestration requires peeling back the system's operational layers and examining empirical incident data from live host environments.

By the end of this lesson, you will be able to:

- Identify the four operational layers of the session architecture, from low-level CLI utilities to automated factory orchestrators.
- Differentiate between empirical host findings (eury incident observations) and static codebase analysis.
- Analyze the architectural discrepancy between manual team launches (asgo) and automated factory runs (factory-runner).
- Evaluate four technical strategies (R5, O1, O2, and O3) for reconciling automated execution with full team context.

## The Four Operational Layers of Session Architecture

To understand why session identities can get lost, we must first map out how terminal sessions, team personas, and factory automation interact. The Miadi environment relies on a stacked architecture comprising four distinct operational layers:

### Layer 1: The Core Utility (mct / @miadi/chronicle-tui)

At the foundation sits mct, developed by William (jgwill/Miadi). Pinned at version 0.28.0, this package manages low-level tmux session spawning, Chronicle timeline browsing, and atomic team tagging. When mct new is called, it performs a crucial task before the AI agent starts: it attaches the @miadi-team variable directly to the tmux session options. It also sets up session naming (-n), Remote Control flags (--remote), custom environment variables (--env), and pre-allocated Claude session IDs (--session-id).

### Layer 2: The Assembly Team Extension Layer (assembly-teams)

Built directly on top of mct by Gerico1007, the assembly-teams layer introduces structured workspace management for five specialized team seats (A1 through A5):

- A1: Atelier / JamAI
- A2: Forest / Salix
- A3: Voice / Aureon
- A4: Nyro
- A5: Archive / Synth

This layer provides unified shell commands (asgo for Claude Code, asco for Codex, ashe for Hermes), dynamic persona rendering from markdown templates in agents/, automated registry logging (~/.miadi/session-registry.jsonl), background watchers (asgo-watch), JSON launch manifests (assembly-manifest), and agent-to-agent email alerts (email-notify).

### Layer 3: Legacy Shell Wrappers (Historical .bashrc Functions)

Before assembly-teams evolved into a modular repository, early session setup relied on hardcoded bash functions written directly into ~/.bashrc. These legacy functions wrapped mct new using standard flags. While modern interactive shells source shell/asgo.sh to overwrite these historical definitions, understanding their existence explains why legacy fallbacks still linger across different host environments.

### Layer 4: Automated Factory Runner & Chimera Connector

At the highest operational tier, external approvals (such as task approvals from ChatGPT cards) flow into the Chimera connector (@miadi/connector), which formats work requests into structured markdown files called briefs. A background systemd timer executes miadi-factory-runner every 5 minutes to read the central factory queue (/srv/assembly/factory/queue/).

### The Architecture Disconnect

Here lies the core problem: when a user manually launches a seat using asgo A4 2, execution flows through Layer 2 into Layer 1, invoking mct new to properly declare @miadi-team A4, set the working directory to ~/.agents/briefs, and inject the nyro persona. However, when Chimera triggers an automated run, factory-runner executes tmux new-session directly—bypassing Layer 1 (mct) entirely. As a result, automated runs spawn bare sessions lacking persona files, team tags, audit registry lines, or completion email hooks.

> Recommended · Infographic: Session Architecture Layers and Execution Flow

## Empirical Proof on Host Eury versus Codebase Analysis

During the A4-2 incident investigation on host eury (mission run_request:481f0f86...), team leads conducted systematic testing to separate empirical facts observed in running processes from theoretical behaviors inferred by reading codebase files.

### Empirical Findings Proven Live on Host Eury

Empirical findings represent direct observations from live process tables, tmux options, and system log files:

- R1 (Factory Run Discrepancy): Chimera's approval door launched session A4-2 as a bare Claude Code process (claude --model claude-opus-5-5 --remote-control A4-2). Live inspection verified that the session carried no A4 persona (--agent nyro was absent), worked in the wrong folder (/srv/assembly/factory instead of ~/.agents/briefs), had no @miadi-team tag, left no registry entry, and triggered no completion email.
- R2 (Standard asgo Verification): Running asgo A4 x confirmed that standard launches successfully execute mct new, declaring @miadi-team A4, binding the nyro agent, setting the correct working directory, logging to session-registry.jsonl, and queueing email notifications.
- R3 (ashe Hermes Verification): Executing ashe A4 nyro-probe confirmed that Hermes seats also pass through mct new, correctly inheriting @miadi-team A4 and injecting system prompts via ephemeral environment variables.
- R4 (Test Suite Pass Rate): All 7 test suites in assembly-teams (comprising 122 automated assertions) passed successfully on host eury.

### Static Code Analysis Insights (Unexecuted Hypotheses)

Code analysis revealed specific defects that remained unexecuted during live host testing:

- R5 (Pre-Opened Seat Intake): Code inspection confirmed that if a human lead manually opens seat A4-2 via asgo before Chimera processes the request, the connector detects the existing tmux session and delivers the brief directly into the pre-configured, team-aware session.
- R6 (Four Strategies to Bridge the Gap): Analysis of factory-runner, connector, and mct source code identified four potential solutions to harmonize automated and manual launches:
- Option R5 (Pre-opening Seats): Workflow fix requiring no code changes. Leads pre-open named team seats (asgo A4 2). Chimera delivers incoming briefs into existing seats, preserving team context. (Trade-off: Refuses requests that specify explicit fallback models).
- Option O1 (Factory Launcher Configuration): Configuration-only fix within /srv/assembly/factory/factory.json. Defines custom launchers (for example, configuring nyro to run with MIADI_TEAM=A4) and relies on Chimera requests passing explicit provider and working directory attributes.
- Option O2 (Upstream Factory Runner Integration): Upstream package fix in @miadi/factory-runner. Modifies the runner to spawn new sessions via mct new <team> <name> --json --expect, utilizing program-oriented launch manifests.
- Option O3 (Assembly Launch Manifest Integration): Local assembly layer fix. Configures the factory runner to invoke assembly-launch with structured JSON manifests specifying seats, models, and whitelist-filtered MCP toolsets.

> Recommended · Video: Bridging Factory Runs and Team Personas

## Summary

The session architecture of the Miadi environment balances foundational utility tools (mct), rich team personas (assembly-teams), and automated brief intake (factory-runner & Chimera). The A4-2 incident on host eury demonstrated that automated factory runs bypass mct, resulting in bare sessions without team tags, personas, or audit logging. Reconciling this gap can be achieved immediately through operational workflows (pre-opening seats via R5) or permanently through technical realignments in launcher configuration (O1), upstream runner logic (O2), or declarative launch manifests (O3).

### Key Takeaways

- Four Architecture Layers: System operations span low-level utilities (mct), team extensions (assembly-teams), legacy shell functions, and automated intake (factory-runner/Chimera).
- The Core Integration Gap: Automated factory runs bypass mct new, spawning bare Claude Code instances lacking team tags (@miadi-team), custom personas (--agent nyro), and audit logging.
- Empirical Host Proof (R1-R4): Live testing on eury proved that standard asgo/ashe launches maintain full context, whereas automated A4-2 runs failed persona, folder, tagging, and registry checks.
- Resolution Pathways: Operational pre-opening (R5) provides an immediate zero-code workaround, while configuration updates (O1), upstream runner integration (O2), and launch manifests (O3) offer robust code fixes.
