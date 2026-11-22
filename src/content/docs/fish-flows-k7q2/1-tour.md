---
title: "1. Tour"
description: "Log in to Windmill and find your way around."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/, label: "Start" }
next: { link: /fish-flows-k7q2/2-credentials/, label: "2. Credentials" }
---

1. Open **<https://flow.eggnet.dev>** and sign in.
2. Top left, check that the workspace says **fish**. Everything you build lives there.
3. Look at the left menu:
   - **Home**: your scripts, flows and apps.
   - **Runs**: every run, its inputs, output and logs. This is your undo history for mistakes.
   - **Variables** and **Resources**: where secrets live.
   - **Schedules**: what runs when.
4. On **Home**, open `f/common/rclone`. This is your prebuilt node.

## The rclone node

[rclone](https://rclone.org) copies files between cloud storage services. The node runs one rclone command and gives back the result.

| Input | Meaning |
|---|---|
| `rclone_conf` | your Google login (lesson 2) |
| `command` | `lsjson`, `lsd`, `size` read only. `copy`, `sync`, `move`, `delete` write. |
| `source` | where from, e.g. `gdrive:Receipts` |
| `dest` | where to, e.g. `gdrive:Central/Receipts` |
| `dry_run` | **on by default.** Write commands only *pretend*, until you switch it off. |
| `extra_flags` | extra rclone flags, e.g. `--drive-shared-with-me` |

The output always has `ok` (true/false), and `json` for `lsjson`, `size` and `about`, or `stdout`/`stderr` text for everything else.

:::tip
Use `copy`, not `sync`. `sync` deletes anything in the destination that isn't in the source.
:::
