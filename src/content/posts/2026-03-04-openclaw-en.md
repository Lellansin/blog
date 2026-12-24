---
title: "OpenClaw Getting Started: Deployment, Architecture, and CLI Cheatsheet"
description: "A practical guide to deploying OpenClaw from scratch, understanding its Session/Workspace/Pi Agent architecture and context compaction strategy, and mastering essential CLI commands."
date: 2026-03-04T10:55:38+08:00
permalink: "/en/2026/03/04/openclaw-getting-started-guide/"
lang: "en"
translationKey: "openclaw-getting-started"
categories: ["AI"]
tags: ["OpenClaw", "AI", "Agent"]
---

OpenClaw is a powerful AI assistant framework that can not only operate your computer directly, but also be controlled remotely through everyday messaging apps. This guide synthesizes practical notes on deploying OpenClaw from scratch, understanding its core architecture, and keeping the most useful CLI commands at your fingertips.

## 1. What Is OpenClaw?

OpenClaw's core strengths include:

1. **General-purpose Agent capability** — Operates your machine much like a coding agent, going beyond plain chat.
2. **Multi-channel access** — Remote control via Telegram, Discord, WhatsApp, and other messaging platforms.
3. **Rich tool & skill ecosystem** — Ships with 40+ built-in skills covering file management, notes, smart home, and daily workflows.
4. **Cross-session memory** — Supports persistent long-term memory with smarter context management.

## 2. Cloud Deployment Walkthrough

### 2.1 Server Preparation

A lightweight cloud VPS (e.g., Tencent Cloud Lighthouse or any Linux VPS) works great. Recommended setup:

- **OS**: Ubuntu 22.04
- **Region**: Tokyo (fast connectivity to GitHub and model APIs)
- **Image**: Pre-installed Docker image (optional, helpful for sandboxing/tools)

### 2.2 Install Node.js

Install an LTS version of Node.js via NVM:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install --lts
```

### 2.3 Install OpenClaw

```bash
npm install -g openclaw-cn@latest
```

### 2.4 Configure Your Model Provider

Run the interactive onboarding wizard:

```bash
openclaw-cn onboard --install-daemon
```

Using DeepSeek as an example:

1. Register an account on the DeepSeek Open Platform.
2. Create an API key.
3. Top up your balance (a small starter amount is enough to test).
4. Paste the API key when prompted by the onboarding wizard.

### 2.5 Connect a Telegram Bot

1. Message `@BotFather` in Telegram.
2. Send `/newbot` to create a bot.
3. Follow the prompts to set a display name and username.
4. Copy the generated bot token into OpenClaw's configuration.

**Important setting**: Set `groupPolicy` to `"open"` if you want all group members in a chat to interact with the bot.

## 3. Core Architecture & Internals

### 3.1 Architecture Overview

OpenClaw is built around three core building blocks:

- **Session** — Manages conversations with strict context isolation across different chat windows/channels.
- **Workspace** — Markdown workspace files (`SOUL.md`, `USER.md`, etc.) that shape the Agent's persona, instructions, and user preferences.
- **Pi Agent** — The core agent runtime that executes loops and exposes foundational tools.

### 3.2 Context Management

The Pi Agent context consists of:

- **Messages** — User prompts, model responses, and tool execution outputs.
- **Tool Definitions** — Schema definitions adapted to each model's function-calling interface.

OpenClaw's context compaction strategy:

1. Automatically compacts and retries if context overflows.
2. Proactively triggers compaction once token usage crosses a threshold.
3. Flushes important facts into persistent memory files before compacting.

### 3.3 Built-in Tools & Popular Skills

**Built-in tool categories:**

- File operations: `read`, `write`, `edit`, `exec`
- Session orchestration: `sessions_list`, `sessions_spawn`
- Web automation: `web_search`, `browser`
- Memory system: `memory_search`, `memory_get`

**Popular skills:**

- Productivity: `tmux`, `coding-agent`, `healthcheck`
- Note-taking: `obsidian`, `notion`, `apple-notes`
- Daily life: `weather`, `food-order`

## 4. Essential CLI Cheatsheet

### 4.1 Basic Commands

```bash
openclaw --version          # Check version
openclaw --help             # Show help
openclaw onboard            # Initial setup wizard
```

### 4.2 Gateway Management

```bash
openclaw gateway start      # Start the gateway service
openclaw gateway stop       # Stop the gateway service
openclaw gateway restart    # Restart the gateway service
openclaw gateway status     # Inspect service status
openclaw gateway install    # Install as a system daemon (auto-start on boot)
```

### 4.3 Configuration

```bash
openclaw config list        # List all config values
openclaw config get models  # Inspect model configuration
openclaw config set         # Set a configuration key
```

### 4.4 Models

```bash
openclaw models list        # List configured models
openclaw models status      # Show model status
openclaw models probe       # Probe model reachability/health
```

### 4.5 Channels

```bash
openclaw channels list      # List channels
openclaw channels status    # Inspect channel status
openclaw channels login     # Authenticate a channel
```

### 4.6 Skills

```bash
openclaw skills list        # List installed skills
openclaw skills install     # Install a skill
openclaw skills update      # Update skills
```

### 4.7 Troubleshooting

```bash
openclaw doctor             # Run diagnostics / health check
openclaw logs -f            # Tail live logs
openclaw logs --error       # View error logs only
```

## 5. Best Practices

### 5.1 Security Hygiene

```bash
# Store sensitive credentials in environment variables
export OPENAI_API_KEY="sk-xxx"
export TELEGRAM_BOT_TOKEN="xxx"

# Lock down config file permissions
chmod 600 ~/.openclaw/config.json
```

### 5.2 Handy Shell Aliases

```bash
alias oc='openclaw'
alias ocg='openclaw gateway'
alias ocm='openclaw message send'
```

### 5.3 Full Launch Checklist

```bash
openclaw config get all     # Verify configuration
openclaw models probe       # Verify model connectivity
openclaw gateway install    # Register background service
openclaw gateway start      # Start service
openclaw logs -f            # Watch logs
```

## References

- [Deploying OpenClaw on Tencent Cloud with Telegram Bot (CN)](https://www.cnblogs.com/zhaoweiwei/p/19634197/OpenClaw)
- [Inside OpenClaw's AgentLoop (CN)](https://zhuanlan.zhihu.com/p/2003914477209413004)
- [OpenClaw CLI Reference (CN)](https://zhuanlan.zhihu.com/p/2011017776756701009)
- Official Documentation: https://docs.openclaw.ai
- Community Discord: https://discord.com/invite/clawd
