---
title: Encrypt backups at the source
description: Send a friend ZFS backups they can't read, and keep the one key that makes them worth having.
---

If your backup lives on someone else's disk, encrypt it before it leaves yours. ZFS can send the encrypted
blocks as they are.

## Encrypt at the source, always

The one decision that shapes everything else: **encrypt on your box, send ciphertext.**

```bash
zfs send -w tank/enc/photos@snap | ssh remote zfs recv -s pool/you/enc/photos
```

`-w` (`--raw`) sends the encrypted blocks verbatim. Your friend stores them without ever holding the
key. On their side the dataset shows as **Locked**, `keystatus: unavailable`, and cannot be mounted —
by them or anyone who takes their hardware.

The alternative — sending plaintext and letting them encrypt at rest — means their box can read your
photos. Fine between friends right up until it isn't. Encrypt at the source and the trust question
disappears entirely; you're storing an opaque blob on someone else's disk.

:::caution[Raw send is a one-way door]
Once a target has received a **non-raw** stream, you cannot later send raw increments into it — the
encryption state mismatches and ZFS refuses. Use `-w` from the very first byte, or you'll re-send
everything.
:::

### What raw send does *not* hide

**ZFS encrypts file data, not metadata.** Dataset names, hierarchy, sizes and properties travel in the
clear. Your friend can see you have `enc/photos` at 176 GB and `enc/immich-db` at 192 MB. They cannot
see a single byte inside.

If even the names matter, use opaque ones (`enc/d1`, `enc/d2`). For most people this is a shrug.

## You cannot encrypt a dataset in place

ZFS encryption is set at creation. An existing unencrypted dataset stays unencrypted forever. To
migrate you **create, copy, and swap**:

1. Create the encryption root: `tank/enc`, `generate_key`, AES-256-GCM.
2. Full `zfs send | zfs recv` of each dataset into it — **services stay running**, this is just a copy.
3. Stop the app. Take a final snapshot. Send the incremental (seconds — only the delta).
4. Rename the originals aside (`tank/photos` → `tank/photos-plain`). **Don't delete them yet.**
5. Re-point every consumer at the new path.
6. Start the app, verify, *then* delete the `-plain` copies.

Step 4 is what makes this safe: rollback is a `zfs rename` away, not a restore.

Budget for the copy. On a two-disk mirror with services live, expect **2–3 GB/min** — 300 GB is a
couple of hours, not ten minutes.

### One encryption root, not several

Put your encrypted datasets under a **single parent**:

```
tank/enc              ← encryption root, holds the key
├── photos
├── nas
└── db-dumps
```

One key to escrow, one unlock at boot, one recursive snapshot task, one recursive replication task.
Separate roots mean separate keys and separate everything, forever.

The cost is that mountpoints change — `/mnt/tank/photos` becomes `/mnt/tank/enc/photos` — so every
NFS export, SMB share, container bind-mount and remote fstab entry needs updating. Do that
deliberately rather than overriding `mountpoint=` to fake the old path; the override confuses NAS
middleware that assumes mountpoints follow dataset paths.

### Use a keyfile, not a passphrase

A passphrase means **every unattended reboot leaves your datasets locked** until you type it — shares
down, apps crash-looping. A hex keyfile auto-unlocks at boot. Escrow it properly (below) and the
security difference is negligible.

## The key *is* the backup

This is the one that bites hardest, because everything looks fine until it doesn't.

On appliance NAS distributions the dataset key typically lives **in the middleware's own database**,
encrypted with a machine-local secret — both on the **boot device**. So:

- Boot SSD dies → pool is fine, key is gone → **your encrypted data is unrecoverable.**
- Reinstall without restoring config → same outcome.
- Your offsite copy is raw-encrypted → **also unrecoverable.**

Three copies of the data, zero copies of the key. Do both of these the day you create the dataset:

1. **Export the key** (Datasets → *Export Key*) into your password manager. It's one hex string.
2. **Download a config backup** including the secret seed, stored somewhere off the box.

:::caution[Check the API doesn't hand you asterisks]
Key-export endpoints often mask the value in API responses (`"********"`). If you're automating,
verify you got real hex — otherwise you've escrowed nothing. Export through the UI if in doubt.
:::

Next: [swapping the backups with a friend →](/guides/offsite-replication/)
