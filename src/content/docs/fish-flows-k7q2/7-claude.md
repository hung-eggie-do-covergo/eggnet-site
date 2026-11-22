---
title: "7. Bonus: Claude"
description: "Connect your Claude Pro to Windmill so it can build and run flows with you."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/6-go-live/, label: "6. Go live" }
next: false
---

Windmill has a built-in **MCP server**. MCP lets Claude use an app's tools directly: it can read your flows, start runs, read their results, and draft new scripts and flows.

## Option A: claude.ai connector (easiest)

1. In Claude, open **Settings → Connectors → Add custom connector**.
2. Name: `Windmill`. URL: `https://flow.eggnet.dev/api/mcp`
3. Click connect. A Windmill sign-in opens. Choose workspace **fish** and an access level:
   - **Read and run** to start with: Claude can look at things and run them, but can't change them.
   - **Build and run** once you're comfortable: Claude can write drafts and deploy them.
4. In a chat, turn the connector on (the tools menu) and ask something, for example:
   - "List my Windmill flows and explain what `f/common/collect` does."
   - "Run `f/common/collect` with dry_run on and tell me what it would copy."
   - "Add a step to `f/common/collect` that emails me a summary. Show me the draft before deploying."

If the sign-in fails, use a token instead. In Windmill, open **Account settings → Build and run from your AI client**, expand **Use a token instead of signing in**, then click **Generate URL with token**. Paste that URL as the connector URL.

## Option B: Claude Code (included with Pro)

Claude Code runs in a terminal on your own computer:

```bash
claude mcp add --transport http windmill https://flow.eggnet.dev/api/mcp
```

Then type `/mcp`, pick `windmill`, and choose **Authenticate**.

## Ground rules

- Claude acts **as you**. Whatever it deploys or runs is yours. Read its draft before you say "deploy".
- Keep `dry_run` on when Claude tests copies.
- Never paste your `rclone_conf` into a chat. Claude uses it through the variable and never needs to see it.
- A token URL works like a password. If one leaks, delete it in Account settings.
