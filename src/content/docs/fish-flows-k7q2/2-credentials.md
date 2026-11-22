---
title: "2. Credentials"
description: "Give Windmill your Google Drive key, once."
pagefind: false
head:
  - tag: meta
    attrs: { name: robots, content: "noindex, nofollow" }
prev: { link: /fish-flows-k7q2/1-tour/, label: "1. Tour" }
next: { link: /fish-flows-k7q2/3-first-flow/, label: "3. First flow" }
---

**Why:** Windmill needs permission to open your Drive. You'll make a small "key file" on your own computer, then lock it in Windmill's drawer. You do this once.

## A. Make the key (on your computer)

1. Open **Terminal**. On a Mac: press ⌘ Space, type `Terminal`, press Enter.
2. Install rclone. Paste this and press Enter:
   ```bash
   brew install rclone
   ```
   If it says `brew: command not found`, ask Hung to install Homebrew first.
3. Start the setup:
   ```bash
   rclone config
   ```
   It asks questions one by one. Type the answer and press Enter:

   | It asks | You type |
   |---|---|
   | `n) New remote` … | `n` |
   | `name>` | `gdrive` |
   | `Storage>` | `drive` |
   | `client_id>` | *(nothing, just Enter)* |
   | `client_secret>` | *(Enter)* |
   | `scope>` | `1` |
   | `service_account_file>` | *(Enter)* |
   | `Edit advanced config?` | `n` |
   | `Use web browser to automatically authenticate?` | `y` |

   A browser opens. Sign in to Google and click **Allow**. Back in Terminal:

   | It asks | You type |
   |---|---|
   | `Configure this as a Shared Drive?` | `n` |
   | `Keep this "gdrive" remote?` | `y` |
   | (menu) | `q` |

4. Check it works:
   ```bash
   rclone lsd gdrive:
   ```
   **You should see** your Drive's folder names. If you do, the key works.
5. Show the key file so you can copy it:
   ```bash
   cat "$(rclone config file | tail -1)"
   ```
   It starts with `[gdrive]`. Select all of it, from `[gdrive]` to the last line, and copy.

**Use a Shared Drive too?** Run `rclone config` again, name it `shared`, and answer `y` at the Shared Drive question. Then pick the drive from the list. Print the file again afterwards: it now holds both.

## B. Lock it in Windmill

1. **Variables** → **+ Variable**.
2. Path: `f/common/rclone_conf`
3. Switch on **Secret**, so nobody can read it back, not even you.
4. Paste the file into the value box and click **Save**.

:::danger[This file opens your whole Google Drive]
Paste it only into that Windmill variable. Never into a chat, an email, a doc, or Claude.
:::

:::note[In n8n]
This is **Credentials → Add credential → Google Drive OAuth2**. n8n shows a **Sign in with Google** button instead of a terminal, but the idea is the same: you log in once, n8n stores the key, and nodes pick it from a list.
:::

## You should now have

`f/common/rclone_conf` in **Variables**, marked secret.
