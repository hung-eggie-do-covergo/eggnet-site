---
title: "6. Go live"
description: "Run for real, then put the flow on a schedule."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/5-loop/, label: "5. Loop and branch" }
next: { link: /fish-flows-k7q2/7-claude/, label: "7. Bonus: Claude" }
---

## 1. Dry run first

Run the flow with `dry_run` still on. In each copy step's `stderr`, look for lines like `Skipped copy as --dry-run is set`. That is the list of what *would* be copied. Check that it's what you expect.

## 2. Make dry run a switch

Add a flow input `dry_run` (boolean, default **true**). In step `b`, set `dry_run` as an expression: `flow_input.dry_run`. Every manual run is then safe, and only the schedule runs for real.

## 3. Real run

Run once by hand with `dry_run` off. The first run can be slow, so raise `timeout_s` on step `b` to `3600`. Open `Central` in Drive and check the files. Run it again: `copy` skips files that are already there, so the second run is fast.

## 4. Schedule it

On the flow page, add a **Schedule**:

- Cron: `0 0 1 * * *` (every day at 01:00)
- Timezone: `Asia/Ho_Chi_Minh`
- Inputs: your `sources` list, `dry_run` = **false**

:::caution
Don't schedule between 03:00 and 05:00. The lab's backups use the shared workers then, and your run would wait for them.
:::

## 5. Know when it breaks

- **Runs** shows every scheduled run. A red run is a failure, and clicking it shows which step failed and why.
- Optional: in flow **Settings**, add an **Error handler** step, e.g. one that emails you.

**Done.** You built an n8n-style flow from start to finish.
