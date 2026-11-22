---
title: "2. Credentials"
description: "Connect Google Drive once and store it as a secret."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/1-tour/, label: "1. Tour" }
next: { link: /fish-flows-k7q2/3-first-flow/, label: "3. First flow" }
---

This is n8n's "Credentials" step. You do it once, on your own computer.

## Make the config

1. Install rclone. On a Mac: `brew install rclone`. Other systems: [rclone.org/install](https://rclone.org/install/).
2. Run `rclone config` and answer:

   | Prompt | Answer |
   |---|---|
   | New remote | `n` |
   | name | `gdrive` |
   | Storage | `drive` |
   | client_id, client_secret | press Enter (leave blank) |
   | scope | `1` (full access) |
   | service_account_file | Enter |
   | Edit advanced config | `n` |
   | Use web browser | `y`, then sign in to Google in the browser that opens |
   | Shared Drive | `n` |
   | Keep this remote | `y`, then `q` to quit |

3. Test it: `rclone lsd gdrive:` lists your top-level folders.
4. Optional, **for a Shared Drive**: run `rclone config` again, name it `shared`, and answer `y` at "Shared Drive", then pick the drive.
5. Print the file: `cat "$(rclone config file | tail -1)"`

## Store it in Windmill

1. **Variables** → **+ Variable**.
2. Path: `f/common/rclone_conf`.
3. Turn on **Secret**.
4. Paste the whole file as the value. Save.

:::danger[This file is a key to your whole Google Drive]
Paste it only into this Windmill variable. Never paste it into a chat, a doc, or Claude.
:::
