---
title: "3. First flow"
description: "Build a one-step flow and run it."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/2-credentials/, label: "2. Credentials" }
next: { link: /fish-flows-k7q2/4-chain/, label: "4. Chain steps" }
---

**Goal:** a flow with one step that lists your Drive folders. It's tiny, but it's a complete automation.

## Do

1. **Home** → **+ Flow**. Set the path to `f/common/collect` (path = name and folder together).
2. Below the top box, click **+** and choose a script from your **workspace**. Search `rclone` and pick it. The new step is called **`a`**. Windmill names steps a, b, c… in order.
3. On the right you see the step's inputs, like a form. Fill in:
   - **rclone_conf**: don't paste the key. Open the variable picker and choose `f/common/rclone_conf`. The box then shows `$var:f/common/rclone_conf`, which means *"take it from the drawer at run time"*.
   - **command**: `lsd`
   - **source**: `gdrive:`
4. Click **Test this step**.
5. Click **Save**.

## You should see

The step's output, with `"ok": true` and your folder names under `stdout`. Open **Runs** in the left menu: your test is there too.

## If it goes wrong

| You see | It means |
|---|---|
| `"ok": false` and something in `stderr` about config or token | the variable's value is incomplete. Paste the whole file again. |
| `didn't find section in config file` | `source` doesn't start with `gdrive:`, or you named the remote something else in lesson 2 |

:::note[In n8n]
Same moves: **Add first step**, pick the **Google Drive** node, choose your credential from a list, then click **Execute step**. n8n also needs a **Manual Trigger** node first. Windmill has that built in: every flow can be run by hand.
:::
