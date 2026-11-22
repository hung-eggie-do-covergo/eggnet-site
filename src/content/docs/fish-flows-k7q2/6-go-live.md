---
title: "6. Go live"
description: "Run it for real, then every night by itself."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/5-loop/, label: "5. Loop and branch" }
next: { link: /fish-flows-k7q2/7-claude/, label: "7. Bonus: Claude" }
---

**Goal:** first a rehearsal, then the real thing, then a timer so it runs while you sleep.

## 1. Rehearse

Run the flow as it is, with `dry_run` on. Open each copy step's output and look in `stderr` for lines like:

```
NOTICE: invoice-03.pdf: Skipped copy as --dry-run is set
```

That's the list of what *would* be copied. Does it look right? If not, fix the list and rehearse again. Rehearsals are free.

## 2. Turn dry run into a switch

Add a flow input `dry_run`, type **boolean** (on/off), default **on**. In the copy step, set **dry_run** to the expression `flow_input.dry_run`.

Now a run you start by hand is a rehearsal unless you switch it off. Only the timer does it for real.

## 3. First real run

1. Raise the copy step's **timeout_s** to `3600` (one hour). The first copy can be big.
2. Run by hand with **dry_run off**.
3. Open Google Drive and check that `Central` has your folders.
4. Run it again. `copy` skips files that are already there, so it's quick. That's how the nightly runs stay fast.

## 4. Set the timer

On the flow page, add a **Schedule**:

- **Cron:** `0 0 1 * * *`. Cron is a timer code. Read it as *second 0, minute 0, hour 1, every day*, so **01:00 daily**. Windmill shows the next few run times underneath, so check those.
- **Timezone:** `Asia/Ho_Chi_Minh`
- **Inputs:** your `sources` list, **dry_run off**
- Switch it **on** and save.

:::caution
Don't pick 03:00–05:00. The house backups use the same machines then, and your flow would have to wait.
:::

## 5. Know when it breaks

- Check **Runs** the next morning. Green means fine. Red: click it to see which step failed and the error.
- Optional: in the flow's **Settings**, add an **Error handler**, a step that runs only when something fails, e.g. one that emails you.

:::note[In n8n]
The timer is the **Schedule Trigger** node, which replaces the Manual Trigger, and the workflow must be switched to **Active**. The error handler is a separate workflow that starts with an **Error Trigger** node, chosen in **Workflow settings → Error workflow**.
:::

## Done

You built a complete automation: a trigger, inputs, steps that pass results along, a loop, a decision, a safety switch and a timer. That's everything n8n does, too.
