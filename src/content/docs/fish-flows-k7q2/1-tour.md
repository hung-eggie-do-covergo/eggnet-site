---
title: "1. Tour"
description: "Find your way around Windmill."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/, label: "Start" }
next: { link: /fish-flows-k7q2/2-credentials/, label: "2. Credentials" }
---

## Do

1. Open **<https://flow.eggnet.dev>** and sign in.
2. Top left, check that the workspace says **fish**. A workspace is your own room: what you build here, only you see.
3. Click through the left menu once:
   - **Home**: everything you've built.
   - **Runs**: the diary of every attempt, with what went in, what came out, and any error.
   - **Variables**: the drawer for passwords.
   - **Schedules**: the oven timers.
4. On **Home**, open `f/common/rclone`. This is the ready-made appliance you'll use all course.

## What the rclone appliance does

[rclone](https://rclone.org) moves files between cloud storage services, like a removal van for Google Drive. This script runs one rclone **command** per step:

| `command` | What it does | Changes anything? |
|---|---|---|
| `lsd` | lists the folders | no |
| `lsjson` | lists everything, in a format the next step can read | no |
| `copy` | copies files from `source` to `dest` | yes, adds files |
| `sync` | makes `dest` an exact mirror of `source` | **yes, deletes files** |

Paths look like `gdrive:Receipts`, meaning *"in the Drive I named `gdrive`, the folder `Receipts`"*.

**Safety catch:** the `dry_run` box is on by default. With it on, `copy` only *tells you* what it would copy and touches nothing. You switch it off in lesson 6, once you trust the flow.

:::note[In n8n]
The same screens exist: **Workflows** (Home), **Executions** (Runs), **Credentials** (Variables). n8n has no rclone node. You'd use its **Google Drive** node, or run rclone with the **Execute Command** node.
:::

## You should now know

Where Home, Runs and Variables are, and that `dry_run` is your safety catch.
