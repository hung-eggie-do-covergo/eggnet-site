---
title: Offsite ZFS replication
description: Swap encrypted backups with a friend — raw sends they can't read, an account that can't roam, and the dozen gotchas between you and a working sync.
---

The cheapest offsite backup is a friend with a NAS. You hold a copy of their data, they hold a copy
of yours, and neither of you pays a cloud bill. ZFS makes the transfer itself trivial — `zfs send`
has done this for twenty years.

Everything *around* the transfer is where the time goes. This guide is the shape that works, and the
caveats that cost an evening each.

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

## Least privilege for the replication account

Your friend's box needs an account you can SSH into and receive as. The naive setup gives it
`NOPASSWD: ALL` — which is root. Test what that actually means before shipping it:

```bash
ssh backup@theirs 'sudo -n ls /mnt/pool/their-private-stuff'   # works. that's the problem.
```

That account can read every dataset on their pool, including other people's. Not what anyone
intended.

### Delegate on the dataset, don't grant sudo

`zfs allow` scopes permissions to **one dataset**:

```bash
zfs allow -u backup-user \
  create,receive,mount,mountpoint,snapshot,userprop,destroy,hold,rollback,send,\
readonly,quota,refquota,canmount,compression,recordsize,atime \
  pool/you
```

Outside `pool/you` the answer is simply no — regardless of how the command is invoked. `sudo zfs`
scopes by *binary* (any dataset, any pool); delegation scopes by *dataset*. For a backup account,
dataset scoping is the property you actually want.

:::tip[Include the properties your replication tool sets]
A replication task that sets datasets read-only on arrival needs `readonly` in the delegation. Miss
it and the transfer succeeds then fails on the property step — a confusing, late failure. Grant the
full property set above.
:::

### The one thing delegation can't do

On Linux, **`zfs mount` and `zfs unmount` require root even when delegated.** Two clean fixes:

- **`canmount=noauto` on the target.** It never mounts, so nothing needs unmounting. A raw-encrypted
  target can't be browsed anyway — this costs nothing.
- **One narrow sudo rule**, if you must:
  `backup-user ALL=(ALL) NOPASSWD: /usr/sbin/zfs mount ^pool/you/[^ ]+$` (regex arguments need sudo 1.9.10+).

Sudo matches a rule's arguments **exactly**, not as a prefix. A bare `/usr/sbin/zfs mount` rule
permits only `zfs mount` with no arguments, which just lists mounts. And a rule for `zfs mount`
never covers `zfs unmount`.

:::caution[Two sudo fields, one wins]
NAS UIs often expose *"allowed sudo commands"* and *"allowed sudo commands, no password"* as separate
fields, plus **"allow all"** checkboxes. sudo takes the **union** — an unrestricted no-password rule
overrides your carefully scoped list. And since key-based SSH has no password to offer, only the
no-password entry is ever reachable. Set both, or the scoping is theatre.
:::

### Account shape

| Field | Value | Why |
|---|---|---|
| Home | on a pool dataset, **not** under the replication target | received datasets go read-only |
| Shell | a real shell — **not** `nologin` | replication executes commands over SSH |
| Password | disabled, key-only | |
| Sudo | none, or the one `zfs mount` rule above | |

## Target the child, not the parent

If their pool is itself encrypted, their `pool/you` dataset inherits **their** encryption root. A raw
send into it fails:

```
cannot receive: Unable to send encrypted dataset 'tank/enc' to
existing unencrypted or unrelated dataset 'pool/you'.
```

The operative word is **"unrelated"** — the target belongs to a different encryption hierarchy. Send
to a **non-existent child** instead (`pool/you/enc`) and the raw stream creates it as its own
encryption root, carrying your key structure with it.

An unencrypted parent holding encrypted children is normal and correct.

## Transport: a tailnet, and its sharp edges

A mesh VPN is the right transport — no port forwarding, no dynamic DNS. But the identity model has
traps that produce **silent** failures.

**Tags remove user ownership.** Tagging a device transfers it from you to the tag. So a policy rule
matching *"devices owned by these users"* will never match your tagged NAS — no error, no warning,
just no connectivity while you debug ZFS instead of the ACL.

**Shared-in nodes can't be reached by tagged devices.** If your friend shares their machine into your
tailnet rather than joining it, only *user-owned* devices can reach it — sharing is accepted by a
user, and a tagged node isn't one. Symptom: your laptop pings fine, your NAS gets 100% loss to the
same address.

The fix is one of:

- **Untag the NAS** so it's user-owned (then a group containing both of you matches it), or
- **Have them join your tailnet** with a tag you own, and grant tag → tag.

Groups contain **users**, never machines. For machine-to-machine, use tags on both ends or user
ownership on both ends — don't mix.

:::caution[Untagged nodes expire]
Tagged nodes never expire; user-owned ones expire on the default key rotation (often 180 days) and
**drop off the network**. Your backups stop silently. If you untag, disable key expiry on that node
immediately.
:::

Three more, learned the hard way:

- **Re-advertised routes need re-approval.** Any re-auth drops subnet routes until you approve them
  again. Set an auto-approver for the route so it survives.
- **Don't enable the VPN's built-in SSH on a containerised daemon.** It hijacks port 22 but can't
  `setuid` into host accounts, so you get neither its SSH *nor* your real `sshd`. Symptom:
  `failed to look up local user`.
- **`down` is persistent.** Bringing the client down writes "don't run" to its saved state; the
  container then never reports healthy, and restarting doesn't help. Bringing it back up requires
  restating **every** non-default flag. Prefer the app's own reset toggle over shell commands.

## The gotchas that cost an evening

**Mounting a received dataset makes it "modified."** The mount itself writes metadata, so the next
incremental fails with *"destination has been modified"*. Roll back to the received snapshot before
each incremental, or keep the target `canmount=noauto`.

**`recv -o mountpoint=` fights `altroot`.** If your pool has `altroot=/mnt`, an explicit mountpoint
gets it prepended twice → `/mnt/mnt/tank/...`. Let the dataset inherit, or set the mountpoint after
the receive.

**Exports pin datasets.** You cannot rename or destroy a dataset that's still NFS-exported or
SMB-shared — even with no client connected. Re-point the shares *first*, then rename.

**Snapshots outside the naming schema never expire.** Retention only prunes snapshots matching the
task's pattern. Hand-made ones (`@migrate-...`, `@before-upgrade`) live forever, quietly, and
replicate to the far end too. Clean them up explicitly.

**Check what's actually inside the replicated root.** Database dumps written to a plain directory —
rather than a dataset *under* the encryption root — are in neither your snapshots nor your
replication. Easy to have 176 GB of photos offsite and none of the database that makes them
navigable. Put dumps in their own dataset inside the replicated tree.

## Provision for them too

If it's a mutual arrangement, give them a quota'd dataset and the same treatment you asked for:

```bash
zfs create -o quota=1T pool/friend
chown friend-backup:friend-backup /mnt/pool/friend
chmod 700 /mnt/pool/friend
zfs allow -u friend-backup \
  create,receive,mount,mountpoint,snapshot,userprop,destroy,hold,rollback,send,\
readonly,canmount,compression,recordsize,atime \
  pool/friend
zfs set canmount=noauto pool/friend
```

**Never delegate `quota` on the dataset that carries their cap.** A plain `zfs allow` applies to the
dataset itself as well as its children, so they could `zfs set quota=none pool/friend`. If their
replication sets quotas on its own datasets, grant it to the children only: `zfs allow -d -u
friend-backup quota,refquota pool/friend`.

**Quota, not reservation** — a quota caps them, a reservation permanently carves the space out of your
pool whether they use it or not.

## Then prove it

A replication task reporting `FINISHED` proves bytes moved. It does not prove you can get your data
back. Verify the far end directly:

```bash
ssh remote 'zfs list -r pool/you'                          # datasets and sizes present
ssh remote 'zfs get keystatus,encryption pool/you/enc'      # unavailable + aes-256-gcm
ssh remote 'ls /mnt/pool/you/enc/photos'                    # must FAIL — it's locked
```

That third command failing is the whole design working.

Then do the real drill: pull a snapshot back, unlock it with your escrowed key, and open a file. The
key you exported months ago is the single point of failure for every offsite byte you own — find out
it works on a Tuesday, not during a fire.

Next: [what to do when it all goes wrong →](/guides/disaster-recovery/)
