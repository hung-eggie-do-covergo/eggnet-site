---
title: "7. Bonus: Claude"
description: "Connect your Claude Pro so it can build and run flows with you."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/6-go-live/, label: "6. Go live" }
next: false
---

**Why:** Claude can't see your Windmill on its own. **MCP** is a plug that lets Claude use an app's buttons for you. Through it, Claude can read your flows, start runs, read the results, and draft new steps. It's like giving a helper a guest pass to your kitchen.

## Plug it in (claude.ai)

1. In Claude: **Settings → Connectors → Add custom connector**.
2. Name: `Windmill`. URL:
   ```
   https://flow.eggnet.dev/api/mcp
   ```
3. Click **Connect**. A Windmill page opens. Sign in, pick workspace **fish**, and pick how much Claude may do:
   - **Read and run**: Claude can look at things and press "run", but can't change anything. **Start here.**
   - **Build and run**: Claude can also write and save changes. Switch to this once you trust it.
4. In a new chat, open the tools menu and make sure **Windmill** is on.

**Sign-in page fails?** Use a key instead. In Windmill, open **Account settings → Build and run from your AI client**, expand **Use a token instead of signing in**, and click **Generate URL with token**. Paste that whole URL as the connector URL in step 2.

## Things to ask

- *"List my Windmill flows and explain `f/common/collect` in plain words."*
- *"Run `f/common/collect` as a rehearsal and tell me what it would copy."*
- *"Last night's run failed. Read it and tell me why."*
- *"Add a step that emails me a summary. Show me what you'll change before saving."*

Claude is also a good n8n tutor: *"How would I build this same flow in n8n?"*

## House rules

- Claude acts **as you**. Whatever it saves or runs, you did. Read what it proposes before saying yes.
- Ask it to keep **dry_run on** while testing.
- Never paste your Drive key into the chat. Claude uses it through the variable and never needs to see it.
- A token URL is a password. If it leaks, delete it in Windmill **Account settings**.

:::note[In n8n]
n8n has an MCP plug too: the **MCP Server Trigger** node turns a workflow into a tool Claude can call. The guest-pass idea is the same.
:::
